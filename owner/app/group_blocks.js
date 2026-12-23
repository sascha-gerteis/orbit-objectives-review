/* ORBIT group bookings: a local draft, explicit inventory confirmation and retained release trail.
 * Load after frontoffice.js and before app.js. All money remains in the existing stay folio.
 */
(function () {
  'use strict';
  const A = window.Orbit, F = A?.frontOffice;
  if (!F || A.groupBlocks) return;
  const G = A.groupBlocks = {};
  const e = A.e, t = A.t;
  const openStatuses = new Set(['confirmed', 'arrival_due', 'in_house']);
  const unstartedStatuses = new Set(['confirmed', 'arrival_due']);
  const money = number => Math.round((Number(number) + Number.EPSILON) * 100) / 100;
  const cash = number => '฿' + A.n(money(number || 0), 2);
  const actor = () => A.saved.preferences.actorId || 'owner-preview';
  const actorName = id => id === 'owner-preview' ? t('Owner preview', 'มุมมองเจ้าของ') : A.personName(id);
  const names = () => ({ draft: t('Draft · no rooms held', 'ฉบับร่าง · ยังไม่กันห้อง'), confirmed: t('Confirmed', 'ยืนยันแล้ว'), partially_released: t('Partly released', 'คืนห้องบางส่วนแล้ว'), released: t('Released', 'คืนห้องแล้ว') });
  const statusBadge = status => A.badge(names()[status] || A.statusLabel(status), ({ draft: 'neutral', confirmed: 'blue', partially_released: 'amber', released: 'neutral' })[status] || 'neutral');
  const roomNumber = stay => A.row('rooms', stay.roomId)?.number || stay.roomNumber || '—';
  const guestName = stay => stay.guestAlias || stay.guestName || stay.name || t('Guest name pending', 'รอชื่อผู้เข้าพัก');
  const stayLabel = status => ({ confirmed: t('Confirmed', 'ยืนยันแล้ว'), arrival_due: t('Arrival due', 'รอเช็กอิน'), in_house: t('In house', 'เข้าพักอยู่'), checked_out: t('Checked out', 'เช็กเอาต์แล้ว'), cancelled: t('Cancelled', 'ยกเลิกแล้ว') })[status] || A.statusLabel(status);
  const fail = (code, error) => ({ ok: false, code, error, errors: [error] });
  const revision = row => Number(row?.revision) || 0;
  const staysFor = id => A.get('reservations').filter(stay => stay.bookingGroupId === id);
  const history = (group, type, text, details = {}) => [...(group?.history || []), { id: A.uid('GROUP-HISTORY'), type, text, at: A.now(), operatingDate: A.today(), actorId: actor(), actorName: actorName(actor()), ...details }];
  const reasonError = reason => String(reason || '').trim().length < 10 ? t('Add a clear reason with at least ten characters.', 'เพิ่มเหตุผลที่ชัดเจนอย่างน้อยสิบตัวอักษร') : null;
  const rowValues = group => ({ propertyId: group.propertyId, name: group.name, groupReference: group.groupReference, arrivalDate: group.arrivalDate, departureDate: group.departureDate, count: group.requestedRooms, roomType: group.requestedRoomType ?? (group.roomType === 'Mixed available' ? '' : group.roomType || ''), nightlyRate: group.nightlyRate, guestCount: group.guestCount || 2, notes: group.notes || '' });
  const normalize = values => ({ propertyId: String(values.propertyId || ''), name: String(values.name || '').trim(), groupReference: String(values.groupReference || '').trim(), arrivalDate: String(values.arrivalDate || ''), departureDate: String(values.departureDate || ''), count: Number(values.count), roomType: String(values.roomType || ''), nightlyRate: Number(values.nightlyRate), guestCount: Number(values.guestCount), notes: String(values.notes || '').trim() });
  // The front-office transaction suppresses intermediate writes and rolls back a failed commit.
  // Guard its persistence callback as well, so a throwing storage adapter cannot leave partial memory.
  const transaction = work => {
    const before = A.clone(A.saved);
    try { return F.transaction(work); }
    catch (error) { A.saved = before; A.toast(t('The group change could not be saved. ', 'บันทึกการเปลี่ยนแปลงกรุ๊ปไม่สำเร็จ ') + error.message, 'error'); return false; }
  };
  G.values = rowValues;
  G.stays = staysFor;

  G.validate = function (input, excludeId = null) {
    const values = normalize(input), property = A.prop(values.propertyId), errors = [];
    if (!property || values.propertyId === 'group') errors.push(t('Choose an existing hotel.', 'เลือกโรงแรมที่มีอยู่'));
    if (values.name.length < 3 || values.groupReference.length < 3) errors.push(t('Enter a group name and reference of at least three characters.', 'ระบุชื่อกรุ๊ปและเลขอ้างอิงอย่างน้อยสามตัวอักษร'));
    if (!Number.isInteger(values.count) || values.count < 1 || values.count > (property?.roomCount || 0)) errors.push(t('Enter a whole number of rooms within this hotel’s capacity.', 'ระบุจำนวนห้องเต็มจำนวนไม่เกินความจุโรงแรม'));
    if (!F.validDate(values.arrivalDate) || !F.validDate(values.departureDate) || values.arrivalDate < A.today() || values.departureDate <= values.arrivalDate) errors.push(t('Choose valid arrival and departure dates, starting today or later.', 'เลือกวันเข้าพักและออกที่ถูกต้อง เริ่มตั้งแต่วันนี้เป็นต้นไป'));
    if (!Number.isInteger(values.guestCount) || values.guestCount < 1 || values.guestCount > 6) errors.push(t('Enter one to six guests per room.', 'ระบุผู้เข้าพักหนึ่งถึงหกคนต่อห้อง'));
    if (!Number.isFinite(values.nightlyRate) || values.nightlyRate <= 0 || !Number.isSafeInteger(Math.round(values.nightlyRate * 100)) || Math.abs(values.nightlyRate * 100 - Math.round(values.nightlyRate * 100)) > 0.0001) errors.push(t('Enter a positive nightly rate with at most two decimal places.', 'ระบุราคาต่อคืนมากกว่าศูนย์ ไม่เกินสองตำแหน่งทศนิยม'));
    if (values.roomType && !A.get('rooms').some(room => room.propertyId === values.propertyId && room.type === values.roomType)) errors.push(t('Choose a room type offered by this hotel.', 'เลือกประเภทห้องของโรงแรมนี้'));
    if (A.get('groupBookings').some(group => group.id !== excludeId && group.propertyId === values.propertyId && String(group.groupReference || '').toLowerCase() === values.groupReference.toLowerCase())) errors.push(t('That group reference is already used in this hotel.', 'เลขอ้างอิงกรุ๊ปนี้ใช้แล้วในโรงแรมนี้'));
    const nights = F.validDate(values.arrivalDate) && F.validDate(values.departureDate) ? F.nightsBetween(values.arrivalDate, values.departureDate) : 0;
    const quoteCents = Math.round(values.nightlyRate * 100) * nights * values.count;
    if (!Number.isFinite(quoteCents) || !Number.isSafeInteger(quoteCents)) errors.push(t('The quoted amount is too large to calculate safely. Review the rate, room count and dates.', 'ยอดเสนอราคาสูงเกินกว่าจะคำนวณได้อย่างแม่นยำ โปรดตรวจราคา จำนวนห้อง และวันที่'));
    const rooms = !errors.length ? F.availableRooms(values.propertyId, values.arrivalDate, values.departureDate, { type: values.roomType }).filter(room => !room.maxOccupancy || room.maxOccupancy >= values.guestCount) : [];
    return { ok: !errors.length, errors, error: errors.join(' '), values, property, nights, quotedRoomValue: Number.isSafeInteger(quoteCents) ? quoteCents / 100 : 0, availableRooms: rooms, proposedRooms: rooms.slice(0, Math.max(0, Number.isFinite(values.count) ? values.count : 0)) };
  };

  G.saveDraft = function (input, options = {}) {
    const id = options.id || A.uid(String(input.propertyId || 'HOTEL').toUpperCase() + '-GROUP');
    const old = A.row('groupBookings', id);
    if (old && old.status !== 'draft') return fail('not_draft', t('This group is no longer a draft. Its confirmed stays must be managed individually.', 'กรุ๊ปนี้ไม่ใช่ฉบับร่างแล้ว โปรดจัดการรายการเข้าพักที่ยืนยันแยกกัน'));
    if (old && options.expectedRevision !== undefined && revision(old) !== Number(options.expectedRevision)) return fail('stale_draft', t('This draft changed after the form opened. Reopen it before saving.', 'ฉบับร่างเปลี่ยนหลังเปิดแบบฟอร์ม โปรดเปิดใหม่ก่อนบันทึก'));
    if (staysFor(id).length) return fail('draft_has_stays', t('This draft already has linked stays and needs review before editing.', 'ฉบับร่างนี้มีการเข้าพักเชื่อมอยู่แล้ว ต้องตรวจสอบก่อนแก้ไข'));
    const validation = G.validate(input, id); if (!validation.ok) return { ...validation, code: 'invalid_draft' };
    const v = validation.values;
    const patch = { ...v, requestedRooms: v.count, requestedRoomType: v.roomType, roomType: v.roomType || 'Mixed available', quotedRoomValue: validation.quotedRoomValue, nights: validation.nights, currency: 'THB', status: 'draft', reservationIds: [], roomIds: [], inventoryHeld: false, revision: revision(old) + 1, updatedAt: A.now(), updatedById: actor(), financialPosting: 'not_posted_to_operating_ledger', history: history(old, old ? 'draft_amended' : 'draft_created', old ? 'Group planning request amended; no rooms held.' : 'Group draft created; no rooms held.', { requestedRooms: v.count, quotedRoomValue: validation.quotedRoomValue }) };
    delete patch.count;
    const ok = transaction(() => {
      if (old) A.patch('groupBookings', id, patch);
      else A.add('groupBookings', { id, ...patch, createdAt: A.now(), ownerId: actor(), isDemo: true, sourceId: 'LOCAL-GROUP-' + id, provenanceId: 'local-demonstration-change' });
      A.log((old ? 'Amended group draft: ' : 'Created group draft: ') + v.name + ' · inventory not held', id, v.propertyId);
    });
    return ok ? { ok: true, id, group: A.row('groupBookings', id), available: validation.availableRooms.length } : fail('storage_failed', t('The draft was not saved. Existing bookings are unchanged.', 'ยังไม่ได้บันทึกฉบับร่าง การจองเดิมคงเดิม'));
  };

  G.planConfirmation = function (id) {
    const group = A.row('groupBookings', id);
    if (!group || group.status !== 'draft') return fail('not_draft', t('Only an existing draft can be confirmed.', 'ยืนยันได้เฉพาะฉบับร่างที่ยังมีอยู่'));
    if (staysFor(id).length) return fail('draft_has_stays', t('This draft already has linked stays. Review them before confirming.', 'ฉบับร่างนี้มีรายการเข้าพักเชื่อมแล้ว โปรดตรวจสอบก่อนยืนยัน'));
    const validation = G.validate(rowValues(group), id); if (!validation.ok) return { ...validation, code: 'invalid_draft' };
    if (validation.proposedRooms.length !== validation.values.count) return fail('capacity_shortage', validation.availableRooms.length + ' / ' + validation.values.count + ' ' + t('suitable rooms are available. No rooms have been reserved; amend the request or try other dates.', 'ห้องที่เหมาะสมว่างอยู่ ยังไม่ได้จองห้อง โปรดแก้คำขอหรือเปลี่ยนวันที่'));
    const staged = validation.proposedRooms.map((room, index) => ({ id: id + '-STAY-' + (index + 1), propertyId: group.propertyId, guestAlias: group.name + ' · Room ' + room.number, guestCount: validation.values.guestCount, arrivalDate: group.arrivalDate, departureDate: group.departureDate, roomId: room.id, roomNumber: room.number, nightlyRate: group.nightlyRate, channel: 'Group', channelReference: group.groupReference, ratePlan: 'Group', bookingGroupId: id, notes: group.notes || '' }));
    const errors = [];
    for (const stay of staged) {
      if (A.row('reservations', stay.id)) errors.push(t('A linked stay identifier is already used. Review this group before confirming.', 'รหัสการเข้าพักที่เชื่อมถูกใช้แล้ว โปรดตรวจสอบกรุ๊ปก่อนยืนยัน'));
      const result = F.validateReservation(stay); errors.push(...result.errors);
      stay.nights = result.nights; stay.totalRoomValue = result.totalRoomValue;
      if (!Number.isFinite(stay.totalRoomValue)) errors.push(t('A room charge could not be calculated safely.', 'ไม่สามารถคำนวณค่าห้องได้อย่างแม่นยำ'));
    }
    if (errors.length) return { ok: false, code: 'invalid_stays', errors: [...new Set(errors)], error: [...new Set(errors)].join(' ') };
    return { ok: true, group, revision: revision(group), rooms: validation.proposedRooms, staged, quotedRoomValue: validation.quotedRoomValue };
  };

  G.confirm = function (id, options = {}) {
    const plan = G.planConfirmation(id); if (!plan.ok) return plan;
    if (options.expectedRevision !== undefined && plan.revision !== Number(options.expectedRevision)) return fail('stale_draft', t('The draft changed after this review opened. Reopen the allocation review.', 'ฉบับร่างเปลี่ยนหลังเปิดการตรวจสอบ โปรดเปิดตรวจการจัดห้องใหม่'));
    if (options.expectedRoomIds && JSON.stringify(plan.rooms.map(room => room.id)) !== JSON.stringify(options.expectedRoomIds)) return fail('availability_changed', t('Availability changed after this review opened. Return to the draft and review the new room allocation.', 'ห้องว่างเปลี่ยนหลังเปิดการตรวจสอบ กลับฉบับร่างแล้วตรวจการจัดห้องใหม่'));
    const group = plan.group;
    const ok = transaction(() => {
      for (const stay of plan.staged) {
        A.add('reservations', { ...stay, bookingReference: stay.id, roomingStatus: 'name_pending', guestNameConfirmed: false, status: stay.arrivalDate === A.today() ? 'arrival_due' : 'confirmed', arrivalTime: '15:00', departureTime: '12:00', depositAmount: 0, balanceStatus: 'unpaid', specialRequests: stay.notes ? [stay.notes] : [], createdAt: A.now(), createdById: actor(), history: F.history({}, 'Room allocated when group ' + group.name + ' was explicitly confirmed; guest name remains pending.', 'group_confirmed', { groupId: id }), isDemo: true, sourceId: 'LOCAL-RESERVATION-' + stay.id, sourceRecordId: stay.id, provenanceId: 'local-demonstration-change' });
        F.refreshBalance(stay.id); F.syncRoomArrival(stay.roomId);
      }
      A.patch('groupBookings', id, { status: 'confirmed', inventoryHeld: true, reservationIds: plan.staged.map(stay => stay.id), roomIds: plan.rooms.map(room => room.id), quotedRoomValue: plan.quotedRoomValue, confirmedAt: A.now(), confirmedById: actor(), revision: revision(group) + 1, updatedAt: A.now(), history: history(group, 'group_confirmed', 'Group confirmed; ' + plan.staged.length + ' room allocations created together.', { reservationIds: plan.staged.map(stay => stay.id), roomIds: plan.rooms.map(room => room.id), quotedRoomValue: plan.quotedRoomValue }) });
      F.syncProperty(group.propertyId); A.log('Confirmed group: ' + group.name + ' · ' + plan.staged.length + ' rooms', id, group.propertyId);
    });
    return ok ? { ok: true, id, reservationIds: plan.staged.map(stay => stay.id), group: A.row('groupBookings', id) } : fail('storage_failed', t('No room allocations were saved. The group remains a draft.', 'ไม่ได้บันทึกการจัดห้อง กรุ๊ปยังเป็นฉบับร่าง'));
  };

  G.releaseProblem = function (stay) {
    if (!unstartedStatuses.has(stay.status)) return stayLabel(stay.status);
    if (!F.validDate(stay.arrivalDate) || stay.arrivalDate < A.today()) return t('Past arrival · review the stay individually', 'วันเข้าพักผ่านแล้ว · ตรวจรายการแยก');
    if (stay.actualArrivalDate || stay.checkedInAt) return t('Arrival already recorded', 'มีการบันทึกเช็กอินแล้ว');
    const room = A.row('rooms', stay.roomId);
    if (!room || room.propertyId !== stay.propertyId) return t('Room assignment needs review', 'ต้องตรวจการจัดห้อง');
    if (room.reservationId === stay.id && (room.occupancyStatus === 'occupied' || room.status === 'occupied')) return t('This stay occupies the room', 'การเข้าพักนี้ใช้ห้องอยู่');
    return null;
  };
  const releaseFingerprint = plan => JSON.stringify({ revision: revision(plan.group), status: plan.group.status, stays: plan.stays.map(stay => { const room = A.row('rooms', stay.roomId), balance = F.balance(stay); return [stay.id, stay.status, stay.arrivalDate, stay.departureDate, stay.roomId, stay.actualArrivalDate || null, stay.checkedInAt || null, room?.reservationId || null, room?.occupancyStatus || null, room?.status || null, balance.paid, balance.credit, balance.rows.map(row => [row.id, row.type, row.amount, row.status]), stay.guestAlias, stay.roomingStatus]; }) });
  G.planRelease = function (id) {
    const group = A.row('groupBookings', id);
    if (!group || !['draft', 'confirmed', 'partially_released'].includes(group.status)) return fail('not_releasable', t('This group is already released or no longer available.', 'กรุ๊ปนี้คืนห้องแล้วหรือไม่พร้อมดำเนินการ'));
    const stays = staysFor(id);
    if (group.status === 'draft' && stays.length) return fail('draft_has_stays', t('The draft has unexpected linked stays. Review them before closing it.', 'ฉบับร่างมีการเข้าพักเชื่อมที่ต้องตรวจสอบก่อนปิด'));
    const eligible = stays.filter(stay => !G.releaseProblem(stay));
    const kept = stays.filter(stay => G.releaseProblem(stay)).map(stay => ({ stay, reason: G.releaseProblem(stay) }));
    const plan = { ok: true, group, stays, eligible, kept, draft: group.status === 'draft', projectedRefundDue: money(eligible.reduce((sum, stay) => sum + F.balance(stay).paid, 0)) };
    plan.fingerprint = releaseFingerprint(plan); return plan;
  };

  G.release = function (id, options = {}) {
    const plan = G.planRelease(id); if (!plan.ok) return plan;
    const error = reasonError(options.reason); if (error) return fail('reason_required', error);
    if (options.expectedFingerprint && options.expectedFingerprint !== plan.fingerprint) return fail('release_changed', t('The stays or their balances changed after this review opened. Reopen the release review before saving.', 'รายการเข้าพักหรือยอดเปลี่ยนหลังเปิดตรวจสอบ โปรดเปิดตรวจการคืนห้องใหม่ก่อนบันทึก'));
    const ids = options.reservationIds === undefined ? plan.eligible.map(stay => stay.id) : [...new Set(options.reservationIds)];
    if (!plan.draft && !ids.length) return fail('no_rooms_selected', t('Select at least one eligible room allocation to release.', 'เลือกการจัดห้องที่คืนได้อย่างน้อยหนึ่งรายการ'));
    if (ids.some(stayId => !plan.eligible.some(stay => stay.id === stayId))) return fail('ineligible_stay', t('A selected stay is no longer an unstarted allocation arriving today or later.', 'การเข้าพักที่เลือกไม่ใช่รายการที่ยังไม่เริ่มและมาถึงตั้งแต่วันนี้แล้ว'));
    const selected = plan.eligible.filter(stay => ids.includes(stay.id)), note = String(options.reason).trim();
    const refundDue = money(selected.reduce((sum, stay) => sum + F.balance(stay).paid, 0));
    if (!Number.isFinite(refundDue)) return fail('invalid_balance', t('Review the recorded payments before releasing this group.', 'ตรวจรายการรับเงินก่อนคืนห้องกรุ๊ป'));
    const ok = transaction(() => {
      for (const stay of selected) {
        A.patch('reservations', stay.id, { status: 'cancelled', cancelledAt: A.now(), cancelledById: actor(), cancellationReason: note, cancellationCharge: 0, groupReleasedAt: A.now(), history: F.history(stay, 'Group room allocation released. ' + note + ' Recorded receipts are retained; any refund remains due.', 'group_released', { groupId: id, retainedPaidAmount: F.balance(stay).paid }) });
        F.refreshBalance(stay.id); F.syncRoomArrival(stay.roomId);
      }
      const remaining = staysFor(id).filter(stay => openStatuses.has(stay.status));
      A.patch('groupBookings', id, { status: remaining.length ? 'partially_released' : 'released', inventoryHeld: remaining.length > 0, releasedAt: A.now(), releasedById: actor(), releaseReason: note, releasedReservationIds: [...new Set([...(plan.group.releasedReservationIds || []), ...ids])], revision: revision(plan.group) + 1, updatedAt: A.now(), history: history(plan.group, plan.draft ? 'draft_closed' : 'group_released', plan.draft ? 'Unconfirmed group draft closed. ' + note : selected.length + ' unstarted room allocations released. ' + note, { reservationIds: ids, retainedActiveStays: remaining.map(stay => stay.id), refundDueAtRelease: refundDue, financialPosting: 'not_posted_to_operating_ledger' }) });
      if (selected.length) F.syncProperty(plan.group.propertyId);
      A.log((plan.draft ? 'Closed unconfirmed group draft: ' : 'Released group rooms: ') + plan.group.name + ' · ' + note, id, plan.group.propertyId);
    });
    return ok ? { ok: true, id, releasedReservationIds: ids, refundDue, group: A.row('groupBookings', id) } : fail('storage_failed', t('The release was not saved. The prior allocations and balances are retained.', 'ไม่ได้บันทึกการคืนห้อง คงการจัดห้องและยอดเดิมไว้'));
  };

  function groupContext(id, supplied = {}) {
    const current = A.ui.drawer; let context = {};
    if (current?.type === 'fo-group' && current.id === id) context = { returnTask: current.returnTask || null, returnRecord: current.returnRecord || null };
    else if (current?.returnRecord?.collection === 'groupBookings' && current.returnRecord.id === id) context = { returnTask: current.returnRecord.returnTask || null, returnRecord: current.returnRecord.returnRecord || null };
    else if (current?.type === 'fo-reservation') context = { returnTask: current.returnTask || null, returnRecord: { collection: 'reservations', id: current.id, returnTask: current.returnTask || null, returnRecord: current.returnRecord || null } };
    else if (current?.type === 'record' && (current.collection !== 'groupBookings' || current.id !== id)) context = { returnTask: current.returnTask || null, returnRecord: { collection: current.collection, id: current.id, returnTask: current.returnTask || null, returnRecord: current.returnRecord || null } };
    else if (current?.type === 'task') context = { returnTask: current.id };
    else if (current?.returnTask) context = { returnTask: current.returnTask };
    for (const key of ['returnTask', 'returnRecord']) if (Object.prototype.hasOwnProperty.call(supplied, key)) context[key] = supplied[key];
    return context;
  }
  function groupChildContext(id) { const context = groupContext(id); return { returnTask: context.returnTask || null, returnRecord: { collection: 'groupBookings', id, returnTask: context.returnTask || null, returnRecord: context.returnRecord || null } }; }
  const groupFields = (v, property) => `<div class="field-grid"><div class="field full"><label>${t('Group / booking name', 'ชื่อกรุ๊ป / การจอง')} *</label><input name="name" value="${e(v.name || '')}" minlength="3" required autofocus></div><div class="field"><label>${t('Hotel', 'โรงแรม')} *</label><select name="propertyId" data-fo-input="group-property">${A.properties().map(p => `<option value="${e(p.id)}" ${p.id === property.id ? 'selected' : ''}>${e(p.name)}</option>`).join('')}</select></div><div class="field"><label>${t('Group reference', 'เลขอ้างอิงกรุ๊ป')} *</label><input name="groupReference" value="${e(v.groupReference || '')}" minlength="3" required></div><div class="field"><label>${t('Arrival', 'เช็กอิน')} *</label><input type="date" name="arrivalDate" value="${e(v.arrivalDate)}" data-fo-input="group-dates" required></div><div class="field"><label>${t('Departure', 'เช็กเอาต์')} *</label><input type="date" name="departureDate" value="${e(v.departureDate)}" data-fo-input="group-dates" required></div><div class="field"><label>${t('Requested rooms', 'จำนวนห้องที่ขอ')} *</label><input type="number" name="count" value="${e(v.count)}" min="1" max="${property.roomCount}" step="1" data-fo-input="group-count" required></div><div class="field"><label>${t('Room type', 'ประเภทห้อง')}</label><select name="roomType" data-fo-input="group-type"><option value="">${t('Any suitable type', 'ทุกประเภทที่เหมาะสม')}</option>${[...new Set(A.get('rooms').filter(r => r.propertyId === property.id).map(r => r.type))].map(type => `<option value="${e(type)}" ${type === v.roomType ? 'selected' : ''}>${e(type)}</option>`).join('')}</select></div><div class="field"><label>${t('Rate per room per night · THB', 'ราคาต่อห้องต่อคืน · บาท')} *</label><input type="number" name="nightlyRate" value="${e(v.nightlyRate)}" min="0.01" step="0.01" data-fo-input="group-rate" required></div><div class="field"><label>${t('Guests per room', 'ผู้เข้าพักต่อห้อง')} *</label><input type="number" name="guestCount" value="${e(v.guestCount)}" min="1" max="6" step="1" data-fo-input="group-guests" required></div><div class="field full"><label>${t('Group handover notes', 'หมายเหตุส่งมอบกรุ๊ป')}</label><textarea name="notes" rows="3">${e(v.notes || '')}</textarea></div></div>`;

  F.groupForm = function (id = null) {
    const old = id && A.row('groupBookings', id);
    if (id && (!old || old.status !== 'draft')) return F.openGroup(id);
    const propertyId = old?.propertyId || (A.ui.route.scope === 'group' ? A.properties()[0].id : A.ui.route.scope), property = A.prop(propertyId);
    const groupId = old?.id || A.uid(propertyId.toUpperCase() + '-GROUP');
    const v = old ? rowValues(old) : { propertyId, name: '', groupReference: '', arrivalDate: F.day(A.today(), 7), departureDate: F.day(A.today(), 9), count: 3, roomType: '', nightlyRate: property.baseAdr, guestCount: 2, notes: '' };
    A.dialog(old ? t('Edit group draft', 'แก้ไขฉบับร่างกรุ๊ป') : t('Plan a group booking', 'วางแผนการจองกรุ๊ป'), `<form id="fo-group-form" data-id="${e(groupId)}" data-existing="${old ? 'yes' : 'no'}" data-revision="${revision(old)}"><p class="record-description">${t('Save the request as a draft, then review and confirm all room allocations together. A draft does not hold rooms or count as a sold booking.', 'บันทึกคำขอเป็นฉบับร่าง แล้วตรวจและยืนยันการจัดห้องทั้งหมดพร้อมกัน ฉบับร่างไม่กันห้องและไม่นับเป็นยอดจองยืนยัน')}</p>${groupFields(v, property)}<div class="trace-box" id="fo-group-preview" style="margin-top:18px" aria-live="polite"></div><div id="fo-group-error" class="form-error" role="alert"></div></form>`, (old ? A.button(t('Back to group', 'กลับกรุ๊ป'), 'fo-group-open', { id: groupId, kind: 'ghost' }) : '') + A.button(t('Save draft', 'บันทึกฉบับร่าง'), 'fo-group-save', { kind: 'primary', icon: 'save' }), { type: 'fo-group-form', id: groupId, size: 'wide', ...(old ? groupChildContext(groupId) : {}) });
    F.refreshGroupForm();
  };
  F.refreshGroupForm = function (changed = '') {
    const form = document.getElementById('fo-group-form'); if (!form) return;
    if (changed === 'group-property') {
      const property = A.prop(form.elements.propertyId.value); if (!property) return;
      form.elements.nightlyRate.value = property.baseAdr; form.elements.count.max = property.roomCount;
      form.elements.roomType.innerHTML = `<option value="">${t('Any suitable type', 'ทุกประเภทที่เหมาะสม')}</option>` + [...new Set(A.get('rooms').filter(r => r.propertyId === property.id).map(r => r.type))].map(type => `<option value="${e(type)}">${e(type)}</option>`).join('');
    }
    const v = F.groupValues(form), rooms = F.availableRooms(v.propertyId, v.arrivalDate, v.departureDate, { type: v.roomType }).filter(room => !room.maxOccupancy || room.maxOccupancy >= v.guestCount);
    const nights = F.validDate(v.arrivalDate) && F.validDate(v.departureDate) ? Math.max(0, F.nightsBetween(v.arrivalDate, v.departureDate)) : 0, quote = nights * v.count * v.nightlyRate;
    document.getElementById('fo-group-preview').textContent = rooms.length + ' ' + t('suitable rooms currently available', 'ห้องที่เหมาะสมว่างอยู่ขณะนี้') + ' · ' + Math.max(0, v.count || 0) + ' ' + t('requested', 'ห้องที่ขอ') + ' · ' + t('Draft quote', 'ยอดเสนอในฉบับร่าง') + ' ' + (Number.isFinite(quote) ? cash(quote) : '—') + '. ' + t('Availability will be checked again at confirmation. No rooms are held by this draft.', 'จะตรวจห้องว่างอีกครั้งเมื่อยืนยัน ฉบับร่างนี้ยังไม่กันห้อง');
  };
  F.saveGroup = function () {
    const form = document.getElementById('fo-group-form'); if (!form) return;
    if (['count', 'nightlyRate', 'guestCount'].some(key => !form.elements[key].value.trim())) return F.error('fo-group-error', t('Complete the room count, nightly rate and guest count.', 'กรอกจำนวนห้อง ราคาต่อคืน และจำนวนผู้เข้าพัก'));
    if (form.dataset.existing === 'yes' && !A.row('groupBookings', form.dataset.id)) return F.error('fo-group-error', t('The draft no longer exists. Reopen the group register.', 'ฉบับร่างนี้ไม่มีอยู่แล้ว โปรดเปิดทะเบียนกรุ๊ปใหม่'));
    if (form.dataset.existing !== 'yes' && A.row('groupBookings', form.dataset.id)) return F.openGroup(form.dataset.id);
    const result = G.saveDraft(F.groupValues(form), { id: form.dataset.id, expectedRevision: Number(form.dataset.revision) });
    if (!result.ok) return F.error('fo-group-error', result.error);
    F.openGroup(result.id); A.toast(t('Draft saved. Review the allocation when ready to reserve rooms.', 'บันทึกฉบับร่างแล้ว ตรวจการจัดห้องเมื่อพร้อมจอง'));
  };

  function historyHtml(group) {
    return `<section class="detail-section"><h2>${t('Group change history', 'ประวัติการเปลี่ยนแปลงกรุ๊ป')}</h2>${(group.history || []).slice().reverse().map(event => `<div class="activity-item">${A.icon('clock')}<div>${e(event.text)}<time>${A.date(event.at)} ${A.time(event.at)} · ${e(event.actorName || actorName(event.actorId))}</time></div></div>`).join('') || `<p class="caption">${t('This existing allocation predates the draft workflow. New group changes will be recorded here.', 'การจัดห้องเดิมนี้เกิดก่อนขั้นตอนฉบับร่าง การเปลี่ยนแปลงใหม่จะบันทึกที่นี่')}</p>`}</section><div class="trace-box"><strong>${t('Source', 'แหล่งข้อมูล')}</strong> · ${e(group.sourceId || group.id)}<br>${t('Local demonstration records. Room charges, receipts and agreed refunds remain linked to each individual stay; no historical ledger entry is created.', 'ข้อมูลตัวอย่างในเครื่อง ค่าห้อง รายการรับเงิน และยอดคืนที่ตกลงเชื่อมกับแต่ละการเข้าพัก ไม่สร้างรายการในบัญชีย้อนหลัง')}</div>`;
  }
  F.openGroup = function (id, supplied = {}) {
    const group = A.row('groupBookings', id); if (!group) return A.toast(t('Group booking was not found.', 'ไม่พบการจองกรุ๊ป'), 'error');
    const context = groupContext(id, supplied), stays = staysFor(id), open = stays.filter(stay => openStatuses.has(stay.status));
    const draft = group.status === 'draft', balance = stays.reduce((total, stay) => { const b = F.balance(stay); total.paid += b.paid; total.refund += b.credit; return total; }, { paid: 0, refund: 0 });
    let body = `<div class="task-labels"><span class="scope-pill">${e(A.scopeName(group.propertyId))}</span>${statusBadge(group.status)}<span class="task-id">${e(group.groupReference)}</span></div><p class="record-description">${A.date(group.arrivalDate)} → ${A.date(group.departureDate)} · ${group.requestedRooms} ${t('requested rooms', 'ห้องที่ขอ')} · ${t('Original quoted room value', 'มูลค่าห้องที่เสนอเริ่มต้น')} ${cash(group.quotedRoomValue)}</p>`;
    let footer = '';
    if (draft) {
      const plan = G.planConfirmation(id);
      body += `<div class="scope-note">${A.icon('info')}<span>${t('This is a planning request with no inventory hold. It contributes zero confirmed stays. Confirmation will reserve all requested rooms together after a fresh capacity check.', 'นี่คือคำขอวางแผนที่ยังไม่กันห้อง ไม่นับเป็นการเข้าพักยืนยัน เมื่อยืนยันจะตรวจความจุใหม่แล้วจองห้องที่ขอทั้งหมดพร้อมกัน')}</span></div><section class="detail-section"><h2>${t('Allocation preview', 'ตัวอย่างการจัดห้อง')}</h2>${plan.ok ? `<p>${plan.rooms.length} ${t('suitable rooms are currently available for this request.', 'ห้องที่เหมาะสมพร้อมสำหรับคำขอนี้ขณะนี้')}</p><div class="gb-room-chips">${plan.rooms.map(room => `<span>${t('Room', 'ห้อง')} ${e(room.number)} · ${e(room.type)}</span>`).join('')}</div>` : `<p class="form-error">${e(plan.error)}</p>`}</section>`;
      footer = A.button(t('Edit draft', 'แก้ไขฉบับร่าง'), 'gb-edit', { id, kind: 'ghost' }) + A.button(t('Close draft', 'ปิดฉบับร่าง'), 'gb-release', { id, kind: 'secondary' }) + A.button(t('Review confirmation', 'ตรวจสอบก่อนยืนยัน'), 'gb-confirm', { id, kind: 'primary', attrs: plan.ok ? '' : 'disabled' });
    } else {
      body += `<div class="gb-summary"><div><span>${t('Active room allocations', 'การจัดห้องที่ยังใช้งาน')}</span><strong>${open.length} / ${stays.length}</strong></div><div><span>${t('Recorded net payments', 'ยอดรับสุทธิที่บันทึก')}</span><strong>${cash(balance.paid)}</strong></div><div><span>${t('Refund due', 'ยอดรอคืนเงิน')}</span><strong>${cash(balance.refund)}</strong></div></div><section class="detail-section"><h2>${t('Named rooming list', 'รายชื่อผู้เข้าพักแยกห้อง')}</h2><p class="caption">${t('Names and every original stay remain on this list after release. Confirm the name before check-in. Open a stay for its dates, receipts, refunds, amendments and departure.', 'ชื่อและการเข้าพักเดิมทั้งหมดคงอยู่ในรายการหลังคืนห้อง ยืนยันชื่อก่อนเช็กอิน เปิดการเข้าพักเพื่อดูวันเข้าพัก รับเงิน คืนเงิน แก้ไข และเช็กเอาต์')}</p><form id="fo-rooming-form" data-id="${e(id)}"><div class="gb-rooming-list">${stays.map(stay => { const editable = unstartedStatuses.has(stay.status), b = F.balance(stay); return `<article class="gb-stay"><div class="gb-stay-heading"><strong>${t('Room', 'ห้อง')} ${e(roomNumber(stay))}</strong>${A.badge(stayLabel(stay.status), stay.status === 'in_house' ? 'green' : unstartedStatuses.has(stay.status) ? 'blue' : 'neutral')}</div>${editable ? `<div class="field"><label for="gb-name-${e(stay.id)}">${t('Guest name · Room', 'ชื่อผู้เข้าพัก · ห้อง')} ${e(roomNumber(stay))}</label><input id="gb-name-${e(stay.id)}" name="guest-${e(stay.id)}" value="${e(stay.roomingStatus === 'confirmed' ? guestName(stay) : '')}" placeholder="${t('Guest name pending', 'รอชื่อผู้เข้าพัก')}"></div>` : `<p class="gb-guest-name">${e(guestName(stay))}</p>`}<p class="caption">${A.date(stay.arrivalDate)} → ${A.date(stay.departureDate)} · ${stay.guestCount} ${t('guests', 'คน')}</p>${b.credit ? `<p class="gb-refund">${t('Refund due', 'ยอดรอคืนเงิน')} ${cash(b.credit)}</p>` : ''}<div>${A.button(t('Open stay', 'เปิดการเข้าพัก'), 'fo-open', { id: stay.id, kind: 'ghost', attrs: `aria-label="${e(t('Open stay in Room ', 'เปิดการเข้าพักห้อง ') + roomNumber(stay))}"` })}</div></article>`; }).join('') || `<p class="caption">${t('This draft was closed before any room allocations were created.', 'ปิดฉบับร่างนี้ก่อนสร้างการจัดห้อง')}</p>`}</div><div id="fo-rooming-error" class="form-error" role="alert"></div></form></section>`;
      const release = G.planRelease(id);
      if (release.ok && release.eligible.length) footer += A.button(t('Review room release', 'ตรวจสอบการคืนห้อง'), 'gb-release', { id, kind: 'secondary' });
      if (stays.some(stay => unstartedStatuses.has(stay.status))) footer += A.button(t('Save named rooming list', 'บันทึกรายชื่อผู้เข้าพัก'), 'fo-rooming-save', { kind: 'primary', icon: 'save' });
    }
    if (group.notes) body += `<section class="detail-section"><h2>${t('Group handover', 'การส่งมอบกรุ๊ป')}</h2><p class="record-description">${e(group.notes)}</p></section>`;
    body += historyHtml(group);
    A.dialog(group.name, body, footer, { type: 'fo-group', id, size: 'wide', ...context });
  };

  G.confirmForm = function (id) {
    const plan = G.planConfirmation(id); if (!plan.ok) return A.toast(plan.error, 'error');
    A.dialog(t('Confirm every room allocation', 'ยืนยันการจัดห้องทั้งหมด'), `<form id="gb-confirm-form" data-id="${e(id)}" data-revision="${plan.revision}" data-rooms="${e(JSON.stringify(plan.rooms.map(room => room.id)))}"><p class="record-description"><strong>${e(plan.group.name)}</strong> · ${e(A.scopeName(plan.group.propertyId))}<br>${A.date(plan.group.arrivalDate)} → ${A.date(plan.group.departureDate)}</p><div class="gb-room-chips">${plan.rooms.map(room => `<span>${t('Room', 'ห้อง')} ${e(room.number)} · ${e(room.type)}</span>`).join('')}</div><div class="metric-row"><span>${plan.rooms.length} ${t('rooms · quoted room charge', 'ห้อง · ยอดเสนอค่าห้อง')}</span><strong>${cash(plan.quotedRoomValue)}</strong></div><p class="caption">${t('Confirmation creates all listed stays together. These rooms will count as confirmed bookings for these dates. Guest names remain pending in the rooming list, and any payment is recorded separately against its stay.', 'การยืนยันสร้างการเข้าพักที่แสดงทั้งหมดพร้อมกัน ห้องเหล่านี้จะนับเป็นการจองยืนยันในช่วงวันที่นี้ ต้องระบุชื่อในรายชื่อห้อง และบันทึกรับเงินแยกกับแต่ละการเข้าพัก')}</p><label class="gb-check"><input type="checkbox" name="confirmed" required><span>${t('I reviewed the hotel, dates, room count and agreed quote for this group.', 'ตรวจโรงแรม วันที่ จำนวนห้อง และราคาที่ตกลงสำหรับกรุ๊ปนี้แล้ว')}</span></label><div id="gb-confirm-error" class="form-error" role="alert"></div></form>`, A.button(t('Back to draft', 'กลับฉบับร่าง'), 'fo-group-open', { id, kind: 'ghost' }) + A.button(t('Confirm group rooms', 'ยืนยันห้องกรุ๊ป'), 'gb-confirm-save', { kind: 'primary' }), { type: 'fo-group-confirm', id, size: 'wide', ...groupChildContext(id) });
  };
  G.releaseForm = function (id) {
    const plan = G.planRelease(id); if (!plan.ok) return A.toast(plan.error, 'error');
    if (!plan.draft && !plan.eligible.length) return A.toast(t('There are no unstarted future allocations to release. Open a stay to review its current state.', 'ไม่มีการจัดห้องที่ยังไม่เริ่มในอนาคตให้คืน เปิดการเข้าพักเพื่อตรวจสถานะ'), 'error');
    A.dialog(plan.draft ? t('Close the unconfirmed draft', 'ปิดฉบับร่างที่ยังไม่ยืนยัน') : t('Release unstarted group rooms', 'คืนห้องกรุ๊ปที่ยังไม่เริ่มเข้าพัก'), `<form id="gb-release-form" data-id="${e(id)}" data-fingerprint="${e(plan.fingerprint)}"><p class="record-description"><strong>${e(plan.group.name)}</strong> · ${e(A.scopeName(plan.group.propertyId))}</p><p class="caption">${plan.draft ? t('This closes the retained planning record. The draft holds no rooms and has created no stays.', 'ปิดบันทึกการวางแผนโดยเก็บข้อมูลไว้ ฉบับร่างนี้ไม่กันห้องและยังไม่สร้างการเข้าพัก') : t('Choose the unstarted allocations arriving today or later to release. In-house stays, past arrivals and closed stays remain unchanged. This demonstration applies no cancellation charge; recorded deposits and payments remain due for refund until a separate refund record is entered.', 'เลือกการจัดห้องที่ยังไม่เริ่มและมาถึงตั้งแต่วันนี้เพื่อคืนห้อง การเข้าพักปัจจุบัน วันเข้าพักที่ผ่านมา และรายการที่ปิดแล้วคงเดิม ตัวอย่างนี้ไม่คิดค่าธรรมเนียมยกเลิก เงินมัดจำและยอดรับจะเป็นยอดรอคืนจนกว่าจะบันทึกคืนเงินแยก')}</p>${plan.draft ? '' : `<div class="gb-release-list">${plan.eligible.map(stay => `<label class="gb-check gb-release-item"><input type="checkbox" name="reservationIds" value="${e(stay.id)}" checked><span><strong>${t('Room', 'ห้อง')} ${e(roomNumber(stay))} · ${e(guestName(stay))}</strong><small>${A.date(stay.arrivalDate)} → ${A.date(stay.departureDate)} · ${t('Recorded amount retained', 'ยอดรับที่เก็บไว้')} ${cash(F.balance(stay).paid)}</small></span></label>`).join('')}</div>${plan.kept.length ? `<section class="detail-section"><h2>${t('Retained stays', 'การเข้าพักที่คงไว้')}</h2>${plan.kept.map(({ stay, reason }) => `<p class="caption">${t('Room', 'ห้อง')} ${e(roomNumber(stay))} · ${e(reason)}</p>`).join('')}</section>` : ''}`}<div class="field"><label>${t('Release reason and handover', 'เหตุผลคืนห้องและการส่งมอบ')} *</label><textarea name="reason" minlength="10" required rows="3" autofocus></textarea></div><div id="gb-release-error" class="form-error" role="alert"></div></form>`, A.button(t('Keep group', 'คงกรุ๊ปไว้'), 'fo-group-open', { id, kind: 'ghost' }) + A.button(plan.draft ? t('Close draft', 'ปิดฉบับร่าง') : t('Release selected rooms', 'คืนห้องที่เลือก'), 'gb-release-save', { kind: 'primary' }), { type: 'fo-group-release', id, size: 'wide', ...groupChildContext(id) });
  };

  F.groupsView = function () {
    const groups = A.scoped('groupBookings').slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (!groups.length) return A.empty(t('No group bookings yet', 'ยังไม่มีการจองกรุ๊ป'), t('Save a draft request, review available capacity, then confirm the room allocations together. Guest names and each stay’s receipts remain on the rooming list.', 'บันทึกคำขอฉบับร่าง ตรวจความจุว่าง แล้วยืนยันการจัดห้องพร้อมกัน ชื่อผู้เข้าพักและรายการรับเงินคงอยู่ในรายชื่อห้อง'), 'people', A.button(t('Plan a group booking', 'วางแผนจองกรุ๊ป'), 'fo-group-new', { kind: 'primary', icon: 'plus' }));
    return `<p class="caption" style="margin-bottom:16px">${t('Draft requests hold no inventory. Active allocations count confirmed, due-arrival and in-house stays; released stays remain in the retained rooming list.', 'คำขอฉบับร่างไม่กันห้อง การจัดห้องที่ใช้งานนับรายการยืนยัน รอเช็กอิน และเข้าพักอยู่ รายการที่คืนแล้วคงอยู่ในรายชื่อห้อง')}</p><div class="table-wrap"><table><thead><tr><th>${t('Group', 'กรุ๊ป')}</th><th>${t('Hotel', 'โรงแรม')}</th><th>${t('Dates', 'วันที่')}</th><th>${t('Status', 'สถานะ')}</th><th>${t('Active / requested rooms', 'ห้องใช้งาน / ที่ขอ')}</th><th>${t('Named active guests', 'รายการใช้งานที่มีชื่อ')}</th><th><span class="sr-only">${t('Open group', 'เปิดกรุ๊ป')}</span></th></tr></thead><tbody>${groups.map(group => { const stays = staysFor(group.id), open = stays.filter(stay => openStatuses.has(stay.status)); return `<tr tabindex="0" data-action="fo-group-open" data-id="${e(group.id)}"><td class="table-title">${e(group.name)}<div class="table-sub">${e(group.groupReference)}</div></td><td>${e(A.scopeName(group.propertyId))}</td><td>${A.date(group.arrivalDate)} → ${A.date(group.departureDate)}</td><td>${statusBadge(group.status)}</td><td>${open.length} / ${group.requestedRooms || stays.length}</td><td>${open.filter(stay => stay.roomingStatus === 'confirmed').length} / ${open.length}</td><td>${A.icon('chevron')}</td></tr>`; }).join('')}</tbody></table></div>`;
  };
  const exportCurrent = F.exportCurrent;
  F.exportCurrent = function () {
    if (A.ui.route.q.stayView !== 'groups') return exportCurrent();
    const rows = A.scoped('groupBookings').map(group => { const stays = staysFor(group.id), open = stays.filter(stay => openStatuses.has(stay.status)); return { id: group.id, property: A.scopeName(group.propertyId), name: group.name, reference: group.groupReference, status: group.status, arrivalDate: group.arrivalDate, departureDate: group.departureDate, requestedRooms: group.requestedRooms, activeAllocatedRooms: open.length, retainedStayRecords: stays.length, namedActiveRooms: open.filter(stay => stay.roomingStatus === 'confirmed').length, originalQuotedValueTHB: group.quotedRoomValue, refundDueTHB: money(stays.reduce((sum, stay) => sum + F.balance(stay).credit, 0)), sourceId: group.sourceId }; });
    A.download('ORBIT_' + A.ui.route.scope + '_group_bookings_' + A.today() + '.csv', A.csv(rows), 'text/csv');
  };
  const previousSpecialRecord = A.openSpecialRecord;
  A.openSpecialRecord = function (collection, id, returnTask = null, context = {}) {
    if (collection === 'groupBookings') { F.openGroup(id, { ...context, returnTask }); return true; }
    return previousSpecialRecord ? previousSpecialRecord(collection, id, returnTask, context) : false;
  };
  const previousBack = A.actionHandlers['dialog-back'];
  A.actionHandlers['dialog-back'] = node => {
    const back = A.ui.drawer?.returnRecord;
    if (back?.collection === 'groupBookings') { A.ui.drawer = null; F.openGroup(back.id, { returnTask: back.returnTask || null, returnRecord: back.returnRecord || null }); return true; }
    return previousBack ? previousBack(node) : false;
  };
  const actions = {
    'gb-edit': node => F.groupForm(node.dataset.id),
    'gb-confirm': node => G.confirmForm(node.dataset.id),
    'gb-release': node => G.releaseForm(node.dataset.id),
    'gb-confirm-save': () => {
      const form = document.getElementById('gb-confirm-form'); if (!form) return;
      if (!form.elements.confirmed.checked) return F.error('gb-confirm-error', t('Confirm that you reviewed this allocation before reserving the rooms.', 'ยืนยันว่าได้ตรวจการจัดห้องก่อนจองห้อง'));
      const result = G.confirm(form.dataset.id, { expectedRevision: Number(form.dataset.revision), expectedRoomIds: JSON.parse(form.dataset.rooms) });
      if (!result.ok) return F.error('gb-confirm-error', result.error);
      F.openGroup(result.id); A.toast(t('All group rooms confirmed together. Complete the guest names next.', 'ยืนยันห้องกรุ๊ปทั้งหมดพร้อมกันแล้ว ขั้นต่อไประบุชื่อผู้เข้าพัก'));
    },
    'gb-release-save': () => {
      const form = document.getElementById('gb-release-form'); if (!form) return;
      const data = new FormData(form), result = G.release(form.dataset.id, { reason: data.get('reason'), reservationIds: data.getAll('reservationIds'), expectedFingerprint: form.dataset.fingerprint });
      if (!result.ok) return F.error('gb-release-error', result.error);
      F.openGroup(result.id); A.toast(t('Release saved. Stay history and any refund balances are retained.', 'บันทึกการคืนห้องแล้ว คงประวัติและยอดรอคืนเงินไว้'));
    }
  };
  for (const [name, action] of Object.entries(actions)) A.actionHandlers[name] = node => { action(node); return true; };
  const style = document.createElement('style'); style.id = 'orbit-group-blocks-style';
  style.textContent = '.gb-room-chips{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0 20px}.gb-room-chips span{border:1px solid var(--border,#d8ddd4);background:#f3f5ef;border-radius:7px;padding:7px 10px;font-size:12px;color:#435448}.gb-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:18px;background:#f3f5ef;border-radius:12px;margin:18px 0}.gb-summary span{display:block;font-size:12px;color:#52614e;line-height:1.5}.gb-summary strong{display:block;font-size:21px;margin-top:4px}.gb-rooming-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0}.gb-stay{border:1px solid var(--border,#d8ddd4);border-radius:12px;padding:15px;min-width:0}.gb-stay-heading{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}.gb-stay .field{margin:10px 0}.gb-stay .caption{margin:12px 0;line-height:1.6}.gb-guest-name{margin:14px 0;overflow-wrap:anywhere}.gb-refund{font-size:13px;font-weight:600;color:#794f0b;margin:10px 0}.gb-check{display:flex;align-items:flex-start;gap:11px;font-size:13px;line-height:1.6;margin:20px 0;cursor:pointer}.gb-check input{width:18px;height:18px;flex:0 0 18px;margin:3px 0;accent-color:#42643b}.gb-check span{min-width:0;overflow-wrap:anywhere}.gb-check small{display:block;font-size:12px;font-weight:400;color:#52614e;line-height:1.6;margin-top:4px}.gb-release-list{margin:18px 0}.gb-release-item{margin:0;padding:14px 0;border-bottom:1px solid var(--border,#d8ddd4)}@media(max-width:600px){.gb-summary{grid-template-columns:1fr;padding:14px;gap:12px}.gb-summary>div{display:flex;align-items:center;justify-content:space-between;gap:12px}.gb-summary strong{font-size:18px;white-space:nowrap}.gb-rooming-list{grid-template-columns:1fr}.gb-room-chips span{font-size:12px}.gb-stay{padding:13px}}';
  document.head.append(style);
})();
