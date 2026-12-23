/* ORBIT front office: scoped bookings, physical room continuity and local payment records.
 * No booking, message or financial transaction is transmitted outside this demonstration.
 */
(function () {
  'use strict';
  const A = window.Orbit;
  if (!A) return;
  const e = A.e, t = A.t;
  const F = A.frontOffice = {};
  const active = new Set(['confirmed', 'arrival_due', 'in_house']);
  const channels = ['Direct', 'Corporate', 'OTA', 'Travel advisor', 'Group'];
  const methods = ['Cash', 'Card receipt', 'Bank transfer reference'];
  const money = number => Math.round((Number(number) + Number.EPSILON) * 100) / 100;
  const cash = number => '฿' + A.n(money(number), 2);
  const day = (date, offset) => new Date(Date.parse(date + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10);
  const nightsBetween = (arrival, departure) => Math.round((Date.parse(departure + 'T00:00:00Z') - Date.parse(arrival + 'T00:00:00Z')) / 86400000);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value)) && !Number.isNaN(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
  const dateValue = value => validDate(value) ? value : A.today();
  const actor = () => A.saved.preferences.actorId || 'owner-preview';
  const personName = personId => personId === 'owner-preview' ? t('Owner preview', 'มุมมองเจ้าของ') : A.personName(personId);
  const roomNumber = reservation => A.row('rooms', reservation.roomId)?.number || reservation.roomNumber || '—';
  const guestName = reservation => reservation.guestAlias || reservation.guestName || reservation.name || t('Unnamed guest', 'ยังไม่ระบุชื่อผู้เข้าพัก');
  const reference = reservation => reservation.bookingReference || reservation.sourceRecordId || reservation.id;
  const externalReference = reservation => reservation.channelReference || (reservation.isDemo && reservation.sourceRecordId ? reservation.sourceRecordId : '');
  const reservationStatus = reservation => reservation.status === 'confirmed' && reservation.arrivalDate === A.today() ? 'arrival_due' : reservation.status;
  const statusLabel = status => ({ confirmed: t('Confirmed', 'ยืนยันแล้ว'), arrival_due: t('Arrival due', 'รอเช็กอิน'), in_house: t('In house', 'เข้าพักอยู่'), checked_out: t('Checked out', 'เช็กเอาต์แล้ว'), cancelled: t('Cancelled', 'ยกเลิกแล้ว') })[status] || A.statusLabel(status);
  const statusTone = status => ({ confirmed: 'blue', arrival_due: 'amber', in_house: 'green', checked_out: 'neutral', cancelled: 'neutral' })[status] || 'neutral';
  const scopeProperties = () => A.ui.route.scope === 'group' ? A.properties() : [A.prop()].filter(Boolean);
  const scopeReservations = propertyId => A.get('reservations').filter(reservation => !propertyId || propertyId === 'group' || reservation.propertyId === propertyId);
  const receiptRows = reservationId => A.get('payments').filter(payment => payment.reservationId === reservationId && payment.status !== 'void');
  F.day = day; F.nightsBetween = nightsBetween; F.validDate = validDate;

  F.balance = function (reservationOrId) {
    const reservation = typeof reservationOrId === 'string' ? A.row('reservations', reservationOrId) : reservationOrId;
    if (!reservation) return { charges: 0, openingDeposit: 0, payments: 0, refunds: 0, paid: 0, due: 0, credit: 0, rows: [] };
    const rows = receiptRows(reservation.id);
    const openingDeposit = money(reservation.depositAmount || 0);
    const payments = money(A.sum(rows.filter(row => row.type !== 'refund'), 'amount'));
    const refunds = money(A.sum(rows.filter(row => row.type === 'refund'), 'amount'));
    const paid = money(openingDeposit + payments - refunds);
    const charges = reservation.status === 'cancelled' ? 0 : money(reservation.totalRoomValue || reservation.nightlyRate * reservation.nights || 0);
    return { charges, openingDeposit, payments, refunds, paid, due: Math.max(0, money(charges - paid)), credit: Math.max(0, money(paid - charges)), rows };
  };
  F.conflicts = function (roomId, arrivalDate, departureDate, excludeReservationId) {
    return A.get('reservations').filter(reservation => reservation.roomId === roomId && reservation.id !== excludeReservationId && active.has(reservation.status) && arrivalDate < reservation.departureDate && departureDate > (reservation.roomAllocationStartDate || reservation.arrivalDate));
  };
  F.roomHold = function (roomOrId) {
    const room = typeof roomOrId === 'string' ? A.row('rooms', roomOrId) : roomOrId;
    if (!room) return t('Room was not found.', 'ไม่พบห้องพัก');
    if (room.operationalStatus === 'out_of_order' || room.status === 'out_of_order') return room.blockReason || t('An operating hold remains on this room.', 'ห้องนี้ยังมีการระงับใช้งาน');
    const repair = A.get('tasks').find(task => task.roomId === room.id && task.departmentId?.endsWith('-engineering') && !['completed', 'cancelled'].includes(A.taskStatus(task)));
    return repair ? t('Open engineering work: ', 'งานวิศวกรรมที่ยังเปิด: ') + repair.title : null;
  };
  F.pendingRoomPreparation = function (room) {
    return A.get('tasks').find(task => task.roomId === room.id && task.departmentId === room.propertyId + '-housekeeping' && (task.id === room.turnoverTaskId || ['housekeeping', 'inspection', 'post_repair_inspection'].includes(task.type)) && !['completed', 'cancelled'].includes(A.taskStatus(task))) || null;
  };
  F.availableRooms = function (propertyId, arrivalDate, departureDate, opts = {}) {
    if (!validDate(arrivalDate) || !validDate(departureDate) || departureDate <= arrivalDate) return [];
    return A.get('rooms').filter(room => room.propertyId === propertyId && (!opts.type || room.type === opts.type) && !F.roomHold(room) && !F.conflicts(room.id, arrivalDate, departureDate, opts.excludeReservationId).length).sort((a, b) => a.floor - b.floor || Number(a.number) - Number(b.number));
  };
  F.checkInProblem = function (reservationOrId) {
    const reservation = typeof reservationOrId === 'string' ? A.row('reservations', reservationOrId) : reservationOrId;
    if (!reservation) return t('Reservation was not found.', 'ไม่พบการจอง');
    if (!['confirmed', 'arrival_due'].includes(reservation.status)) return t('Only an active arrival can check in.', 'เช็กอินได้เฉพาะการจองที่รอเข้าพัก');
    if (Number(reservation.nightlyRate) === 0 && !F.isApprovedComplimentary(reservation)) return t('This zero-rate stay needs a valid complimentary approval before check-in.', 'การเข้าพักราคาศูนย์ต้องมีการอนุมัติอภินันทนาการที่ถูกต้องก่อนเช็กอิน');
    if (reservation.bookingGroupId && reservation.roomingStatus === 'name_pending') return t('Confirm this room’s guest name in the group rooming list before check-in.', 'ยืนยันชื่อผู้เข้าพักห้องนี้ในรายชื่อกรุ๊ปก่อนเช็กอิน');
    if (reservation.arrivalDate > A.today()) return t('The arrival date is later than the operating date.', 'วันเข้าพักอยู่หลังวันที่ดำเนินงาน');
    if (reservation.departureDate <= A.today()) return t('Review the stay dates before check-in.', 'ตรวจสอบวันเข้าพักก่อนเช็กอิน');
    const room = A.row('rooms', reservation.roomId);
    if (!room || room.propertyId !== reservation.propertyId) return t('Assign a room in this hotel first.', 'เลือกห้องในโรงแรมนี้ก่อน');
    if (!Number.isInteger(Number(reservation.guestCount)) || reservation.guestCount < 1 || room.maxOccupancy && reservation.guestCount > room.maxOccupancy) return t('Review the guest count against this room’s capacity before arrival.', 'ตรวจจำนวนผู้เข้าพักเทียบกับความจุห้องก่อนรับเข้า');
    const hold = F.roomHold(room); if (hold) return hold;
    const preparation = F.pendingRoomPreparation(room); if (preparation) return t('Room preparation still needs supervisor acceptance: ', 'งานเตรียมห้องยังต้องให้หัวหน้าตรวจรับ: ') + preparation.title;
    if (F.conflicts(room.id, reservation.arrivalDate, reservation.departureDate, reservation.id).length) return t('Another active reservation overlaps this room allocation.', 'มีการจองอื่นซ้อนทับช่วงเวลาของห้องนี้');
    if (room.occupancyStatus === 'occupied' || room.status === 'occupied' || A.get('reservations').some(other => other.id !== reservation.id && other.roomId === room.id && other.status === 'in_house')) return t('The previous stay must check out before this room can check in.', 'ผู้เข้าพักเดิมต้องเช็กเอาต์ก่อนรับเข้าห้องนี้');
    if (room.status !== 'ready' || room.housekeepingStatus !== 'inspected') return t('Housekeeping inspection and front-office room release are still required.', 'ต้องตรวจรับงานแม่บ้านและปล่อยห้องก่อนเช็กอิน');
    return null;
  };
  // A zero rate is valid only for the exact guest and dates covered by a recorded COMP approval.
  // Creating a zero-rate booking directly remains disallowed.
  F.isApprovedComplimentary = function (reservation, values = reservation) {
    if (!reservation || !values || !reservation.complimentaryApprovalId) return false;
    const approval = A.row('complimentaryRequests', reservation.complimentaryApprovalId), scope = approval?.approvedScope;
    return !!(approval && approval.status === 'approved' && scope && approval.reservationId === reservation.id && approval.propertyId === reservation.propertyId && approval.approverId && approval.approverId !== approval.requesterId && approval.decisionById === approval.approverId && values.propertyId === scope.propertyId && String(values.guestAlias || '').trim() === scope.guestAlias && values.arrivalDate === scope.arrivalDate && values.departureDate === scope.departureDate && Number(values.guestCount) === Number(scope.guestCount));
  };
  F.validateReservation = function (values, existingId = null) {
    const existing = existingId ? A.row('reservations', existingId) : null;
    const errors = [];
    const property = A.prop(values.propertyId);
    const room = A.row('rooms', values.roomId);
    const rate = Number(values.nightlyRate);
    const guestCount = Number(values.guestCount);
    const arrivalDate = String(values.arrivalDate || ''); const departureDate = String(values.departureDate || '');
    if (!property) errors.push(t('Choose an existing hotel.', 'เลือกโรงแรมที่มีอยู่'));
    if (String(values.guestAlias || '').trim().length < 2) errors.push(t('Enter a guest or booking name with at least two characters.', 'ระบุชื่อผู้เข้าพักหรือชื่อการจองอย่างน้อยสองตัวอักษร'));
    if (!validDate(arrivalDate) || !validDate(departureDate) || departureDate <= arrivalDate) errors.push(t('Departure must be after a valid arrival date.', 'วันเช็กเอาต์ต้องอยู่หลังวันเช็กอินที่ถูกต้อง'));
    else if (!existing && arrivalDate < A.today()) errors.push(t('New bookings must start on or after the operating date.', 'การจองใหม่ต้องเริ่มตั้งแต่วันที่ดำเนินงานเป็นต้นไป'));
    if (!room || room.propertyId !== values.propertyId) errors.push(t('Choose a room in the selected hotel.', 'เลือกห้องในโรงแรมที่ระบุ'));
    const approvedComp = rate === 0 && F.isApprovedComplimentary(existing, values);
    if (!Number.isFinite(rate) || rate < 0 || rate === 0 && !approvedComp || Math.abs(rate * 100 - Math.round(rate * 100)) > 0.0001) errors.push(t('Enter a positive nightly rate, or keep the exact guest and dates of an approved complimentary stay.', 'ระบุราคาต่อคืนมากกว่าศูนย์ หรือคงผู้เข้าพักและวันที่ตามการอนุมัติห้องอภินันทนาการ'));
    if (values.ratePlan === 'Complimentary' && !approvedComp || approvedComp && values.ratePlan !== 'Complimentary') errors.push(t('The Complimentary rate plan requires a valid zero-rate approval for this stay.', 'แผนราคาอภินันทนาการต้องมีการอนุมัติราคาศูนย์สำหรับการเข้าพักนี้'));
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 6) errors.push(t('Enter one to six guests; larger parties need separate room allocations.', 'ระบุผู้เข้าพักหนึ่งถึงหกคน กลุ่มใหญ่ควรแยกการจัดห้อง'));
    else if (room?.maxOccupancy && guestCount > room.maxOccupancy) errors.push(t('This room is configured for at most ', 'ห้องนี้กำหนดให้เข้าพักได้ไม่เกิน ') + room.maxOccupancy + t(' guests.', ' คน'));
    if (!channels.includes(values.channel)) errors.push(t('Choose a listed booking channel.', 'เลือกช่องทางการจองที่ระบุ'));
    if (values.channel !== 'Direct' && String(values.channelReference || '').trim().length < 3) errors.push(t('Add the corporate, agent or channel booking reference.', 'เพิ่มเลขอ้างอิงบริษัท ตัวแทน หรือช่องทางการจอง'));
    if (values.channelReference && A.get('reservations').some(other => other.id !== existingId && other.propertyId === values.propertyId && other.channel === values.channel && active.has(other.status) && other.channelReference && other.channelReference.toLowerCase() === String(values.channelReference).trim().toLowerCase() && (!values.bookingGroupId || other.bookingGroupId !== values.bookingGroupId))) errors.push(t('That active channel reference is already used in this hotel.', 'เลขอ้างอิงนี้มีการใช้งานอยู่ในโรงแรมนี้แล้ว'));
    if (existing && ['checked_out', 'cancelled'].includes(existing.status)) errors.push(t('This closed stay is read-only. Create a new booking for another stay.', 'การเข้าพักที่ปิดแล้วแก้ไขไม่ได้ ให้สร้างการจองใหม่สำหรับการเข้าพักครั้งถัดไป'));
    if (existing?.status === 'in_house' && (values.propertyId !== existing.propertyId || values.roomId !== existing.roomId || arrivalDate !== existing.arrivalDate)) errors.push(t('An in-house stay keeps its hotel, room and arrival date. Use a room-move handover for a move.', 'การเข้าพักปัจจุบันต้องคงโรงแรม ห้อง และวันเข้าพัก หากย้ายห้องให้ใช้ขั้นตอนส่งมอบการย้ายห้อง'));
    if (existing?.status === 'in_house' && departureDate < A.today()) errors.push(t('An in-house departure date cannot be before the operating date.', 'วันเช็กเอาต์ของผู้ที่กำลังเข้าพักต้องไม่อยู่ก่อนวันที่ดำเนินงาน'));
    const allocationChanged = !existing || values.roomId !== existing.roomId || arrivalDate !== existing.arrivalDate || departureDate !== existing.departureDate;
    if (room && allocationChanged && F.roomHold(room)) errors.push(F.roomHold(room));
    const allocationStart = existing?.status === 'in_house' && existing.roomAllocationStartDate ? existing.roomAllocationStartDate : arrivalDate;
    if (room && validDate(allocationStart) && validDate(departureDate) && F.conflicts(room.id, allocationStart, departureDate, existingId).length) errors.push(t('These dates overlap another active stay in this room.', 'วันเข้าพักซ้อนทับการจองอื่นในห้องนี้'));
    const nights = validDate(arrivalDate) && validDate(departureDate) ? nightsBetween(arrivalDate, departureDate) : 0;
    const totalRoomValue = Number.isFinite(rate) ? money(rate * nights) : 0;
    if (existing && totalRoomValue < F.balance(existing).paid - 0.005) errors.push(t('The new room charge is below the amount already recorded as paid. Record the agreed refund before reducing the charge.', 'ยอดห้องพักใหม่ต่ำกว่ายอดที่บันทึกรับแล้ว ให้บันทึกคืนเงินที่ตกลงก่อนลดค่าใช้จ่าย'));
    return { valid: !errors.length, errors, nights, totalRoomValue, property, room };
  };

  // Persist a linked reservation / room / receipt change as one local workspace write.
  F.transaction = function (work) {
    const previous = A.clone(A.saved); const persist = A.persist;
    let error = null;
    A.persist = () => true;
    try { work(); } catch (exception) { error = exception; }
    finally { A.persist = persist; }
    if (error) { A.saved = previous; A.toast(t('The change was not applied: ', 'ไม่ได้บันทึกการเปลี่ยนแปลง: ') + error.message, 'error'); return false; }
    if (!persist()) { A.saved = previous; persist(); return false; }
    return true;
  };
  F.refreshBalance = reservationId => {
    const reservation = A.row('reservations', reservationId); const balance = F.balance(reservation);
    A.patch('reservations', reservationId, { totalPaid: balance.paid, balanceDue: balance.due, refundDue: balance.credit, balanceStatus: balance.credit > 0 ? 'refund_due' : balance.due === 0 ? 'settled' : balance.paid > 0 ? 'part_paid' : 'unpaid' });
  };
  F.syncRoomArrival = roomId => {
    const room = A.row('rooms', roomId); if (!room) return;
    const next = A.get('reservations').filter(reservation => reservation.roomId === roomId && ['confirmed', 'arrival_due'].includes(reservation.status) && reservation.arrivalDate === A.today()).sort((a, b) => String(a.arrivalTime).localeCompare(String(b.arrivalTime)))[0];
    A.patch('rooms', roomId, { expectedArrivalId: next?.id || null, expectedArrivalTime: next?.arrivalTime || null });
  };
  F.syncProperty = propertyId => {
    const localRooms = A.scoped('rooms', propertyId); const reservations = scopeReservations(propertyId);
    A.patch('properties', propertyId, { occupiedNow: localRooms.filter(room => room.occupancyStatus === 'occupied').length, arrivalsToday: reservations.filter(reservation => ['confirmed', 'arrival_due'].includes(reservation.status) && reservation.arrivalDate === A.today()).length, departuresToday: reservations.filter(reservation => reservation.status === 'in_house' && reservation.departureDate === A.today()).length, outOfOrderNow: localRooms.filter(room => room.operationalStatus === 'out_of_order').length, roomStatusCounts: Object.fromEntries(['occupied', 'ready', 'dirty', 'cleaning', 'inspection', 'out_of_order'].map(status => [status, localRooms.filter(room => room.status === status).length])) });
  };
  F.history = (reservation, text, type, details = {}) => [...(reservation.history || []), { id: A.uid('STAY-HISTORY'), at: A.now(), operatingDate: A.today(), actorId: actor(), actorName: personName(actor()), text, type, ...details }];
  F.roomEvent = (room, reservation, nextStatus, event, note) => A.add('roomTimeline', { id: A.uid('ROOM-EVENT'), propertyId: room.propertyId, roomId: room.id, reservationId: reservation.id, at: A.now(), operatingDate: A.today(), fromStatus: room.status, toStatus: nextStatus, event, description: note, note, personId: actor(), isDemo: true });
  F.error = (id, messages) => { const element = document.getElementById(id); if (element) element.textContent = Array.isArray(messages) ? messages.join(' ') : messages; };

  F.rowsTable = function (rows) {
    if (!rows.length) return A.empty(t('No stays match this view', 'ไม่พบการเข้าพักในมุมมองนี้'), t('Choose another date or view, or create a booking from the available rooms.', 'เลือกวันหรือมุมมองอื่น หรือสร้างการจองจากห้องว่าง'), 'bed');
    const group = A.ui.route.scope === 'group';
    return `<div class="table-wrap"><table><thead><tr>${group ? `<th>${t('Hotel', 'โรงแรม')}</th>` : ''}<th>${t('Guest / booking', 'ผู้เข้าพัก / การจอง')}</th><th>${t('Room', 'ห้อง')}</th><th>${t('Stay', 'การเข้าพัก')}</th><th>${t('Channel', 'ช่องทาง')}</th><th>${t('Balance', 'ยอดคงเหลือ')}</th><th>${t('Status', 'สถานะ')}</th><th><span class="sr-only">${t('Open', 'เปิด')}</span></th></tr></thead><tbody>${rows.map(reservation => { const balance = F.balance(reservation); const status = reservationStatus(reservation); return `<tr tabindex="0" data-action="fo-open" data-id="${e(reservation.id)}">${group ? `<td><span class="scope-pill">${e(A.scopeName(reservation.propertyId))}</span></td>` : ''}<td class="table-title">${e(guestName(reservation))}<div class="table-sub">${e(reference(reservation))}</div></td><td>${e(roomNumber(reservation))}</td><td>${A.date(reservation.arrivalDate)} → ${A.date(reservation.departureDate)}<div class="table-sub">${reservation.nights} ${t('nights', 'คืน')} · ${reservation.guestCount} ${t('guests', 'คน')}</div></td><td>${e(reservation.channel)}</td><td>${balance.credit ? A.badge(t('Refund due ', 'รอคืน ') + cash(balance.credit), 'amber') : balance.due ? cash(balance.due) : A.badge(t('Settled', 'ชำระครบ'), 'green')}</td><td>${A.badge(statusLabel(status), statusTone(status))}</td><td>${A.icon('chevron')}</td></tr>`; }).join('')}</tbody></table></div>`;
  };
  F.availabilityView = function () {
    const q = A.ui.route.q; const start = dateValue(q.foDate); const end = q.foEnd && validDate(q.foEnd) ? q.foEnd : day(start, 1); const type = q.foRoomType || '';
    const types = [...new Set(A.scoped('rooms').map(room => room.type))].sort();
    const invalid = end <= start;
    return `<div class="card card-pad"><div class="field-grid"><div class="field"><label>${t('Arrival', 'เช็กอิน')}</label><input class="input" type="date" data-filter="foDate" value="${e(start)}"></div><div class="field"><label>${t('Departure', 'เช็กเอาต์')}</label><input class="input" type="date" data-filter="foEnd" value="${e(end)}" min="${e(day(start, 1))}"></div><div class="field"><label>${t('Room type', 'ประเภทห้อง')}</label><select class="input" data-filter="foRoomType"><option value="">${t('All types', 'ทุกประเภท')}</option>${types.map(roomType => `<option value="${e(roomType)}" ${roomType === type ? 'selected' : ''}>${e(roomType)}</option>`).join('')}</select></div></div><p class="caption" style="margin-top:16px">${t('Availability checks assigned stay dates and operating holds. Today’s room inspection is checked separately at arrival.', 'ห้องว่างคำนวณจากวันที่จองและการระงับใช้งาน ส่วนการตรวจรับห้องจะตรวจสอบอีกครั้งเมื่อเช็กอิน')}</p>${invalid ? `<p class="form-error">${t('Departure must be after arrival.', 'วันเช็กเอาต์ต้องอยู่หลังวันเช็กอิน')}</p>` : ''}</div>${!invalid ? scopeProperties().map(property => { const available = F.availableRooms(property.id, start, end, { type }); return `<section class="section"><div class="section-heading"><div><h2>${e(property.name)}</h2><p>${available.length} ${t('rooms available for these dates', 'ห้องว่างในช่วงวันที่นี้')} · ${nightsBetween(start, end)} ${t('nights', 'คืน')}</p></div>${A.button(t('Create booking', 'สร้างการจอง'), 'fo-new', { kind: 'primary', attrs: `data-property="${e(property.id)}" data-arrival="${e(start)}" data-departure="${e(end)}"` })}</div>${available.length ? `<div class="card card-pad"><div class="room-grid">${available.map(room => `<button class="room-cell ${e(room.status)}" data-action="fo-book-room" data-id="${e(room.id)}" data-arrival="${e(start)}" data-departure="${e(end)}"><strong>${e(room.number)}</strong><span>${e(room.type)}</span><small>${A.roomStatus(room.status)}</small></button>`).join('')}</div></div>` : A.empty(t('No matching available rooms', 'ไม่มีห้องว่างที่ตรงกัน'), t('Change the dates or room type. Existing stays and operating holds remain visible on the room board.', 'เปลี่ยนวันที่หรือประเภทห้อง สามารถดูการเข้าพักและห้องระงับใช้งานได้ในผังห้อง'), 'bed')}</section>`; }).join('') : ''}`;
  };
  F.reservationsView = function (predicate) {
    const q = A.ui.route.q; const date = dateValue(q.foDate); const view = q.stayView || 'arrivals'; const all = A.scoped('reservations').filter(row => !predicate || predicate(row));
    const arrivals = all.filter(row => row.arrivalDate === date && ['confirmed', 'arrival_due'].includes(row.status));
    const departures = all.filter(row => row.departureDate === date && row.status === 'in_house');
    const staying = date === A.today() ? all.filter(row => row.status === 'in_house') : all.filter(row => active.has(row.status) && row.arrivalDate <= date && row.departureDate > date);
    const choices = [['arrivals', t('Arrivals', 'รอเช็กอิน')], ['departures', t('Departures', 'รอเช็กเอาต์')], ['in_house', t('In house', 'เข้าพัก')], ['upcoming', t('Next 7 days', 'เจ็ดวันถัดไป')], ['all', t('All stays', 'การเข้าพักทั้งหมด')], ['availability', t('Availability', 'ห้องว่าง')], ['groups', t('Groups', 'กรุ๊ป')]];
    let rows = view === 'arrivals' ? arrivals : view === 'departures' ? departures : view === 'in_house' ? staying : view === 'upcoming' ? all.filter(row => ['confirmed', 'arrival_due'].includes(row.status) && row.arrivalDate > date && row.arrivalDate <= day(date, 7)) : all;
    if (q.foSearch) rows = rows.filter(row => (guestName(row) + ' ' + roomNumber(row) + ' ' + reference(row) + ' ' + row.channel).toLowerCase().includes(q.foSearch.toLowerCase()));
    rows = rows.slice().sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate) || guestName(a).localeCompare(guestName(b)));
    const size = 25; const pages = Math.max(1, Math.ceil(rows.length / size)); const page = Math.max(1, Math.min(pages, Number(q.p) || 1));
    const tools = `<div class="toolbar"><div><h2>${t('Reservations & stays', 'การจองและการเข้าพัก')}</h2><p class="caption">${t('Operating date', 'วันที่ดำเนินงาน')}: ${A.date(A.today())} · ${t('Room charges and local receipt records', 'ค่าห้องพักและบันทึกรับเงินในเครื่อง')}</p></div><div class="filters">${A.button(t('Group booking', 'จองกรุ๊ป'), 'fo-group-new', { icon: 'people' })}${A.button(t('New booking', 'จองใหม่'), 'fo-new', { kind: 'primary', icon: 'plus' })}${A.button(t('Export this view', 'ส่งออกมุมมองนี้'), 'fo-export', { icon: 'download' })}</div></div><div class="tabs" style="flex-wrap:wrap;margin-bottom:20px">${choices.map(([key, label]) => `<button class="tab ${key === view ? 'active' : ''}" data-action="filter" data-key="stayView" data-value="${key}">${label}</button>`).join('')}</div>`;
    if (view === 'availability') return tools + F.availabilityView();
    if (view === 'groups') return tools + F.groupsView();
    F.lastVisibleIds = rows.map(row => row.id);
    return tools + `<div class="toolbar"><div class="filters"><label class="caption">${t('View date', 'วันที่ดู')} <input class="input" style="max-width:180px" type="date" data-filter="foDate" value="${e(date)}"></label><div class="search-field">${A.icon('search')}<input class="input" type="search" data-filter="foSearch" placeholder="${t('Guest, room or booking reference…', 'ผู้เข้าพัก ห้อง หรือเลขอ้างอิง…')}" value="${e(q.foSearch || '')}"></div></div><span class="data-count">${rows.length} ${t('stays', 'รายการ')}</span></div><div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:22px">${A.stat(t('Arrivals due', 'รอเช็กอิน'), arrivals.length, A.date(date), 'bed')}${A.stat(t('Departures due', 'รอเช็กเอาต์'), departures.length, A.date(date), 'clock')}${A.stat(date === A.today() ? t('Currently in house', 'กำลังเข้าพัก') : t('Stays on this date', 'เข้าพักในวันนี้'), staying.length, A.date(date), 'people')}</div>${F.rowsTable(rows.slice((page - 1) * size, page * size))}${rows.length > size ? `<div class="page-pagination"><span>${(page - 1) * size + 1}–${Math.min(page * size, rows.length)} / ${rows.length}</span><div><button class="btn secondary small" data-action="filter" data-key="p" data-value="${page - 1}" ${page === 1 ? 'disabled' : ''}>${t('Previous', 'ก่อนหน้า')}</button><button class="btn secondary small" data-action="filter" data-key="p" data-value="${page + 1}" ${page === pages ? 'disabled' : ''}>${t('Next', 'ถัดไป')}</button></div></div>` : ''}`;
  };

  F.bookingForm = function (reservationId = null, defaults = {}) {
    const old = reservationId ? A.row('reservations', reservationId) : null;
    if (reservationId && !old) return A.toast(t('Reservation was not found.', 'ไม่พบการจอง'), 'error');
    if (old && ['cancelled', 'checked_out'].includes(old.status)) return F.openReservation(old.id);
    const propertyId = old?.propertyId || defaults.propertyId || (A.ui.route.scope === 'group' ? A.properties()[0].id : A.ui.route.scope);
    const property = A.prop(propertyId);
    const reservation = old || { id: A.uid(propertyId.toUpperCase() + '-RES'), propertyId, guestAlias: '', guestCount: 2, arrivalDate: defaults.arrivalDate || A.today(), departureDate: defaults.departureDate || day(defaults.arrivalDate || A.today(), 1), roomId: defaults.roomId || '', nightlyRate: property.baseAdr, channel: 'Direct', channelReference: '', ratePlan: 'Flexible', notes: '', arrivalTime: '15:00' };
    const inHouse = old?.status === 'in_house', approvedComp = F.isApprovedComplimentary(old) && Number(old?.nightlyRate) === 0;
    A.dialog(old ? t('Amend the stay', 'แก้ไขการเข้าพัก') : t('Create a reservation', 'สร้างการจอง'), `<form id="fo-booking-form" data-id="${e(reservation.id)}" data-existing="${old ? 'yes' : 'no'}"><div class="field-grid"><div class="field full"><label>${t('Guest / booking name', 'ชื่อผู้เข้าพัก / การจอง')} *</label><input name="guestAlias" minlength="2" required value="${e(guestName(reservation) === t('Unnamed guest', 'ยังไม่ระบุชื่อผู้เข้าพัก') ? '' : reservation.guestAlias || '')}" autofocus></div><div class="field"><label>${t('Hotel', 'โรงแรม')} *</label><select name="propertyId" data-fo-input="booking-scope" ${old ? 'disabled' : ''}>${A.properties().map(p => `<option value="${e(p.id)}" ${p.id === propertyId ? 'selected' : ''}>${e(p.name)}</option>`).join('')}</select></div><div class="field"><label>${t('Guests', 'จำนวนผู้เข้าพัก')} *</label><input type="number" name="guestCount" min="1" max="6" step="1" value="${reservation.guestCount || 2}" required></div><div class="field"><label>${t('Arrival', 'เช็กอิน')} *</label><input type="date" name="arrivalDate" data-fo-input="booking-dates" value="${e(reservation.arrivalDate)}" ${inHouse ? 'readonly' : ''} required></div><div class="field"><label>${t('Departure', 'เช็กเอาต์')} *</label><input type="date" name="departureDate" data-fo-input="booking-dates" value="${e(reservation.departureDate)}" required></div><div class="field full"><label>${t('Assigned room', 'ห้องที่จัดให้')} *</label><select name="roomId" data-fo-input="booking-room" data-current-room="${e(reservation.roomId)}" ${inHouse ? 'disabled' : ''}></select><span class="hint" id="fo-room-hint"></span></div><div class="field"><label>${t('Nightly room rate · THB', 'ราคาห้องต่อคืน · บาท')} *</label><input type="number" name="nightlyRate" data-fo-input="booking-rate" min="${approvedComp ? '0' : '0.01'}" step="0.01" value="${reservation.nightlyRate}" required></div><div class="field"><label>${t('Rate plan', 'แผนราคา')}</label><select name="ratePlan">${['Flexible', 'Advance purchase', 'Corporate', 'Group', ...(approvedComp ? ['Complimentary'] : [])].map(plan => `<option value="${e(plan)}" ${plan === reservation.ratePlan ? 'selected' : ''}>${e(plan)}</option>`).join('')}</select></div><div class="field"><label>${t('Booking channel', 'ช่องทางการจอง')} *</label><select name="channel">${channels.map(channel => `<option value="${e(channel)}" ${channel === reservation.channel ? 'selected' : ''}>${e(channel)}</option>`).join('')}</select></div><div class="field"><label>${t('Channel / corporate reference', 'เลขอ้างอิงช่องทาง / บริษัท')}</label><input name="channelReference" value="${e(externalReference(reservation))}"><span class="hint">${t('Required for corporate, agent and channel bookings.', 'ต้องระบุสำหรับบริษัท ตัวแทน และช่องทางการจอง')}</span></div><div class="field full"><label>${t('Arrival or service notes', 'หมายเหตุการเข้าพัก / บริการ')}</label><textarea name="notes" rows="3">${e(reservation.notes || (reservation.specialRequests || []).join('\n'))}</textarea></div></div><div id="fo-booking-total" class="budget-band" style="margin-top:18px"></div><p class="caption" style="margin-top:12px">${t('Room charge only. Ancillary charges, taxes and service charges are not modeled here. Changes stay in this local demonstration.', 'แสดงเฉพาะค่าห้องพัก ไม่รวมรายการอื่น ภาษี และค่าบริการ การเปลี่ยนแปลงบันทึกในเครื่องเท่านั้น')}</p><div class="form-error" id="fo-booking-error" role="alert"></div></form>`, (old ? A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id: old.id, kind: 'ghost' }) : '') + A.button(t('Save reservation', 'บันทึกการจอง'), 'fo-save', { kind: 'primary', icon: 'save' }), { type: 'fo-booking', id: reservation.id, propertyId, existingId: old?.id || null, ...(old ? F.childContext(old.id) : {}), size: 'wide' });
    if (approvedComp) {
      const summary = document.getElementById('fo-booking-total');
      if (summary) summary.insertAdjacentHTML('afterend', `<p class="caption" style="margin-top:12px">${t('COMP approval covers this guest and these stay dates. To change that scope, first return to a positive paid rate and request a new approval. Existing room, capacity and refund checks still apply.', 'การอนุมัติครอบคลุมผู้เข้าพักและวันที่นี้ หากเปลี่ยนขอบเขตให้คืนเป็นราคาชำระเงินแล้วขออนุมัติใหม่ การตรวจห้อง ความจุ และคืนเงินยังคงใช้')}</p>`);
    }
    F.refreshBookingForm();
  };
  F.bookingValues = form => {
    const data = new FormData(form); const existing = form.dataset.existing === 'yes' ? A.row('reservations', form.dataset.id) : null;
    return { propertyId: existing?.propertyId || data.get('propertyId'), guestAlias: String(data.get('guestAlias') || '').trim(), guestCount: Number(data.get('guestCount')), arrivalDate: String(data.get('arrivalDate') || ''), departureDate: String(data.get('departureDate') || ''), roomId: existing?.status === 'in_house' ? existing.roomId : data.get('roomId'), nightlyRate: Number(data.get('nightlyRate')), channel: data.get('channel'), channelReference: String(data.get('channelReference') || '').trim(), ratePlan: data.get('ratePlan'), notes: String(data.get('notes') || '').trim(), bookingGroupId: existing?.bookingGroupId || null };
  };
  F.refreshBookingForm = function (changed = '') {
    const form = document.getElementById('fo-booking-form'); if (!form) return;
    const existing = form.dataset.existing === 'yes' ? A.row('reservations', form.dataset.id) : null;
    const values = F.bookingValues(form); const select = form.elements.roomId; const selected = select.value || select.dataset.currentRoom || '';
    if (changed === 'booking-scope' && !existing) { form.elements.nightlyRate.value = A.prop(values.propertyId)?.baseAdr || ''; select.dataset.currentRoom = ''; }
    const rooms = F.availableRooms(values.propertyId, values.arrivalDate, values.departureDate, { excludeReservationId: existing?.id });
    if (existing?.roomId && !rooms.some(room => room.id === existing.roomId)) { const current = A.row('rooms', existing.roomId); if (current) rooms.unshift(current); }
    select.innerHTML = `<option value="">${t('Choose a room', 'เลือกห้อง')}</option>` + rooms.map(room => `<option value="${e(room.id)}" ${room.id === selected && changed !== 'booking-scope' ? 'selected' : ''}>${e(room.number)} · ${e(room.type)} · ${e(A.roomStatus(room.status))}${F.roomHold(room) ? ' · ' + t('operating hold', 'ระงับใช้งาน') : ''}</option>`).join('');
    if (!select.value && rooms.length && !existing && changed !== 'booking-room') select.value = rooms[0].id;
    const hint = document.getElementById('fo-room-hint'); if (hint) hint.textContent = rooms.length ? t('Existing stays are excluded from the selected dates. Current inspection is checked at check-in.', 'ไม่รวมห้องที่มีการจองซ้อนช่วงวัน และตรวจรับห้องอีกครั้งเมื่อเช็กอิน') : t('No room is available for these dates. Change the dates or hotel.', 'ไม่มีห้องว่างในช่วงนี้ โปรดเปลี่ยนวันที่หรือโรงแรม');
    const nights = validDate(values.arrivalDate) && validDate(values.departureDate) ? nightsBetween(values.arrivalDate, values.departureDate) : 0;
    const total = nights > 0 && Number(form.elements.nightlyRate.value) > 0 ? money(nights * Number(form.elements.nightlyRate.value)) : 0;
    const summary = document.getElementById('fo-booking-total'); if (summary) summary.textContent = `${Math.max(0, nights)} ${t('nights', 'คืน')} × ${cash(Number(form.elements.nightlyRate.value) || 0)} = ${cash(total)}`;
  };
  F.saveReservation = function () {
    const form = document.getElementById('fo-booking-form'); if (!form) return;
    const old = form.dataset.existing === 'yes' ? A.row('reservations', form.dataset.id) : null;
    if (!old && A.row('reservations', form.dataset.id)) return F.openReservation(form.dataset.id);
    const values = F.bookingValues(form); const validation = F.validateReservation(values, old?.id);
    if (!validation.valid) return F.error('fo-booking-error', validation.errors);
    const id = form.dataset.id; const at = A.now();
    const changeLabels = { guestAlias: 'Guest', guestCount: 'Guests', arrivalDate: 'Arrival', departureDate: 'Departure', roomId: 'Room', nightlyRate: 'Nightly rate', channel: 'Channel', channelReference: 'Channel reference', ratePlan: 'Rate plan', notes: 'Notes' };
    const changes = old ? Object.entries(changeLabels).filter(([key]) => String(values[key] || '') !== String((key === 'channelReference' ? externalReference(old) : old[key]) || '')).map(([field, label]) => ({ field, label, previous: old[field] ?? '', current: values[field] ?? '' })) : [];
    const historyText = old ? (changes.length ? 'Stay amended: ' + changes.map(change => change.field === 'notes' ? 'service notes updated' : change.label + ' ' + String(change.previous || '—') + ' → ' + change.current).join('; ') + '.' : 'Stay reviewed; no booking fields changed.') : 'Reservation created for Room ' + validation.room.number + ', ' + values.arrivalDate + ' to ' + values.departureDate + ', at ' + cash(values.nightlyRate) + ' per night.';
    const record = { ...values, roomNumber: validation.room.number, nights: validation.nights, totalRoomValue: validation.totalRoomValue, status: old?.status === 'in_house' ? 'in_house' : values.arrivalDate === A.today() ? 'arrival_due' : 'confirmed', specialRequests: values.notes ? values.notes.split('\n').filter(Boolean) : [], arrivalTime: old?.arrivalTime || '15:00', departureTime: old?.departureTime || '12:00', currency: 'THB', history: F.history(old || {}, historyText, old ? 'amended' : 'created', { changes }) };
    // A paid amendment ends the current zero-rate exemption while preserving its approval history.
    record.rateClassification = Number(values.nightlyRate) === 0 ? 'complimentary' : 'paid';
    if (old?.complimentaryApprovalId && Number(values.nightlyRate) > 0) {
      record.previousComplimentaryApprovalId = old.complimentaryApprovalId;
      record.complimentaryApprovalId = null;
    }
    const success = F.transaction(() => {
      if (old) A.patch('reservations', id, record);
      else A.add('reservations', { id, ...record, bookingReference: id, depositAmount: 0, balanceStatus: 'unpaid', createdAt: at, createdById: actor(), isDemo: true, sourceId: 'LOCAL-RESERVATION-' + id, sourceRecordId: id, provenanceId: 'local-demonstration-change' });
      if (old && old.roomId !== values.roomId) F.syncRoomArrival(old.roomId);
      F.syncRoomArrival(values.roomId); F.refreshBalance(id); F.syncProperty(values.propertyId);
      if (old?.status === 'in_house') A.patch('rooms', old.roomId, { checkOutDate: values.departureDate, guestAlias: values.guestAlias });
      A.log((old ? 'Amended stay: ' : 'Created reservation: ') + values.guestAlias, id, values.propertyId);
    });
    if (!success) return;
    F.openReservation(id); A.toast(t('Reservation saved with a valid room allocation.', 'บันทึกการจองและการจัดห้องที่ถูกต้องแล้ว'));
  };

  F.returnContexts = new Map();
  F.contextFor = function (reservationId, supplied = {}) {
    const current = A.ui.drawer; let context = {};
    if (current?.type === 'record' && current.collection === 'rooms') context = { returnTask: current.returnTask || null, returnRecord: { collection: 'rooms', id: current.id, returnTask: current.returnTask || null, returnRecord: current.returnRecord || null } };
    else if (current?.type === 'fo-group') context = { returnTask: current.returnTask || null, returnRecord: { collection: 'groupBookings', id: current.id, returnTask: current.returnTask || null, returnRecord: current.returnRecord || null } };
    else if (current?.type?.startsWith('fo-') && (current.reservationId === reservationId || current.id === reservationId)) context = F.returnContexts.get(reservationId) || { returnTask: current.returnTask || null, returnRecord: current.originRecord || null };
    else if (current?.returnTask) context = { returnTask: current.returnTask, returnRecord: current.returnRecord || null };
    if (Object.prototype.hasOwnProperty.call(supplied, 'returnTask')) context.returnTask = supplied.returnTask || null;
    if (Object.prototype.hasOwnProperty.call(supplied, 'returnRecord')) context.returnRecord = supplied.returnRecord || null;
    F.returnContexts.set(reservationId, context); return context;
  };
  F.childContext = reservationId => { const context = F.returnContexts.get(reservationId) || {}; return { reservationId, returnTask: context.returnTask || null, returnRecord: { collection: 'reservations', id: reservationId, returnTask: context.returnTask || null, returnRecord: context.returnRecord || null }, originRecord: context.returnRecord || null }; };
  F.receiptsTable = function (rows) {
    if (!rows.length) return `<p class="caption">${t('No additional local receipt or refund has been recorded.', 'ยังไม่มีการบันทึกรับหรือคืนเงินเพิ่มเติมในเครื่อง')}</p>`;
    return `<div class="table-wrap"><table><thead><tr><th>${t('Date / reference', 'วันที่ / อ้างอิง')}</th><th>${t('Type', 'ประเภท')}</th><th>${t('Method', 'วิธี')}</th><th>${t('Amount', 'จำนวนเงิน')}</th><th>${t('Recorded by', 'ผู้บันทึก')}</th></tr></thead><tbody>${rows.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map(payment => `<tr tabindex="0" data-action="fo-payment-open" data-id="${e(payment.id)}"><td>${A.date(payment.date)}<div class="table-sub">${e(payment.reference || payment.id)}</div></td><td>${payment.type === 'refund' ? t('Refund record', 'บันทึกคืนเงิน') : t('Receipt record', 'บันทึกรับเงิน')}</td><td>${e(payment.method)}</td><td>${payment.type === 'refund' ? '−' : ''}${cash(payment.amount)}</td><td>${e(personName(payment.recordedById))}</td></tr>`).join('')}</tbody></table></div>`;
  };
  F.openReservation = function (id, supplied = {}) {
    const reservation = A.row('reservations', id); if (!reservation) return A.toast(t('Reservation was not found.', 'ไม่พบการจอง'), 'error');
    const context = F.contextFor(id, supplied); const room = A.row('rooms', reservation.roomId); const balance = F.balance(reservation); const status = reservationStatus(reservation); const arrivalProblem = ['confirmed', 'arrival_due'].includes(reservation.status) ? F.checkInProblem(reservation) : null;
    const history = (reservation.history || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
    let actions = context.returnRecord ? A.button(context.returnRecord.collection === 'rooms' ? t('Back to room', 'กลับไปที่ห้อง') : t('Back to group', 'กลับกรุ๊ป'), 'dialog-back', { kind: 'ghost' }) : context.returnTask ? A.button(t('Back to task', 'กลับไปที่งาน'), 'task-return', { id: context.returnTask, kind: 'ghost' }) : '';
    if (active.has(reservation.status)) actions += A.button(t('Amend stay', 'แก้ไขการเข้าพัก'), 'fo-edit', { id, icon: 'edit' });
    if (['confirmed', 'arrival_due'].includes(reservation.status)) actions += A.button(t('Cancel booking', 'ยกเลิกการจอง'), 'fo-cancel', { id, kind: 'ghost' }) + A.button(t('Check in', 'เช็กอิน'), 'fo-checkin', { id, kind: 'primary', icon: 'bed', attrs: arrivalProblem ? 'disabled' : '' });
    if (reservation.status === 'in_house') actions += A.button(t('Move room', 'ย้ายห้อง'), 'fo-move', { id }) + A.button(t('Check out', 'เช็กเอาต์'), 'fo-checkout', { id, kind: 'primary', icon: 'logout' });
    const roomAction = room ? A.button(t('Open room record', 'เปิดข้อมูลห้อง'), 'fo-room', { id: reservation.id, kind: 'ghost', icon: 'bed' }) : '';
    A.dialog(guestName(reservation), `<div class="task-labels" style="margin-bottom:18px"><span class="scope-pill">${e(A.scopeName(reservation.propertyId))}</span>${A.badge(statusLabel(status), statusTone(status))}<span class="task-id">${e(reference(reservation))}</span></div>${arrivalProblem ? `<div class="progress-notice blocked">${A.icon('info')}<span>${e(arrivalProblem)}</span></div>` : ''}<div class="record-grid"><div class="record-field"><label>${t('Assigned room', 'ห้องที่จัดให้')}</label><span>${e(roomNumber(reservation))} · ${e(room?.type || '')}</span>${roomAction}</div><div class="record-field"><label>${t('Dates', 'วันที่')}</label><span>${A.date(reservation.arrivalDate)} → ${A.date(reservation.departureDate)} · ${reservation.nights} ${t('nights', 'คืน')}</span></div><div class="record-field"><label>${t('Guests', 'จำนวนผู้เข้าพัก')}</label><span>${reservation.guestCount}</span></div><div class="record-field"><label>${t('Nightly rate', 'ราคาต่อคืน')}</label><span>${cash(reservation.nightlyRate)} · ${e(reservation.ratePlan || 'Flexible')}</span></div><div class="record-field"><label>${t('Booking channel', 'ช่องทางการจอง')}</label><span>${e(reservation.channel)}</span></div><div class="record-field"><label>${t('Channel reference', 'เลขอ้างอิงช่องทาง')}</label><span>${e(externalReference(reservation) || '—')}</span></div></div>${reservation.notes || reservation.specialRequests?.length ? `<div class="trace-box"><strong>${t('Service notes', 'หมายเหตุบริการ')}</strong><br>${e(reservation.notes || reservation.specialRequests.join('\n'))}</div>` : ''}<section class="detail-section"><h2>${t('Room-charge folio', 'ยอดค่าใช้จ่ายห้องพัก')}</h2><div class="card card-pad"><div class="metric-row"><span>${t('Booked room charge', 'ค่าห้องพักที่จอง')}</span><strong>${cash(balance.charges)}</strong></div><div class="metric-row"><span>${t('Opening demo deposit', 'เงินมัดจำตั้งต้นในตัวอย่าง')}</span><strong>${cash(balance.openingDeposit)}</strong></div><div class="metric-row"><span>${t('Additional recorded payments', 'รับเงินเพิ่มเติมที่บันทึก')}</span><strong>${cash(balance.payments)}</strong></div><div class="metric-row"><span>${t('Recorded refunds', 'คืนเงินที่บันทึก')}</span><strong>${cash(balance.refunds)}</strong></div><div class="metric-row"><span>${balance.credit ? t('Refund due', 'ยอดรอคืนเงิน') : t('Balance due', 'ยอดค้างชำระ')}</span><strong>${cash(balance.credit || balance.due)}</strong></div><div class="filters" style="margin-top:18px">${reservation.status !== 'checked_out' && balance.due > 0 ? A.button(t('Record payment', 'บันทึกรับเงิน'), 'fo-payment', { id, kind: 'primary', icon: 'wallet' }) : ''}${reservation.status !== 'checked_out' && balance.paid > 0 ? A.button(t('Record refund', 'บันทึกคืนเงิน'), 'fo-refund', { id, kind: 'secondary' }) : ''}</div><p class="caption" style="margin-top:16px">${t('Room charges only; extras and tax are outside this folio. Receipts are saved locally and do not process a payment or add revenue to the historical ledger.', 'ยอดนี้เฉพาะค่าห้องพัก ไม่รวมรายการอื่นและภาษี ใบรับเงินบันทึกในเครื่อง ไม่เรียกเก็บเงินจริงและไม่เพิ่มรายได้ในบัญชีย้อนหลัง')}</p></div></section><section class="detail-section"><h2>${t('Receipt and refund trail', 'รายการรับและคืนเงิน')}</h2>${F.receiptsTable(balance.rows)}</section>${reservation.bookingGroupId ? `<section class="detail-section">${A.button(t('Open group rooming list', 'เปิดรายชื่อห้องกรุ๊ป'), 'fo-group-open', { id: reservation.bookingGroupId, icon: 'people' })}</section>` : ''}<section class="detail-section"><h2>${t('Stay history', 'ประวัติการเข้าพัก')}</h2>${history.length ? history.map(event => `<div class="activity-item">${A.icon('clock')}<div>${e(event.text)}<time>${A.date(event.at)} ${A.time(event.at)} · ${e(event.actorName || personName(event.actorId))}</time></div></div>`).join('') : `<p class="caption">${t('Seeded demonstration reservation. New changes will be recorded here.', 'การจองตัวอย่างตั้งต้น การเปลี่ยนแปลงใหม่จะบันทึกที่นี่')}</p>`}</section><div class="trace-box"><strong>${t('Source', 'แหล่งข้อมูล')}</strong> · ${e(reservation.sourceId || 'Local demonstration reservation')}</div>`, actions, { type: 'fo-reservation', id, reservationId: id, ...context, size: 'wide' });
  };

  F.paymentForm = function (reservationId = null, refund = false) {
    if (!reservationId) {
      const choices = A.scoped('reservations').filter(reservation => reservation.status !== 'checked_out' && (refund ? F.balance(reservation).paid > 0 : F.balance(reservation).due > 0));
      A.dialog(refund ? t('Choose a stay to refund', 'เลือกการเข้าพักสำหรับคืนเงิน') : t('Choose a stay for the payment', 'เลือกการเข้าพักสำหรับรับเงิน'), `<form id="fo-payment-select-form"><div class="field"><label>${t('Reservation', 'การจอง')}</label><select name="reservationId">${choices.map(reservation => `<option value="${e(reservation.id)}">${e(A.scopeName(reservation.propertyId))} · ${e(guestName(reservation))} · ${e(roomNumber(reservation))}</option>`).join('')}</select></div><input type="hidden" name="refund" value="${refund ? 'yes' : 'no'}"></form>`, A.button(t('Continue', 'ดำเนินการต่อ'), 'fo-payment-select', { kind: 'primary', attrs: choices.length ? '' : 'disabled' }), { type: 'fo-payment-select' });
      return;
    }
    const reservation = A.row('reservations', reservationId); if (!reservation) return;
    if (reservation.status === 'checked_out') return A.toast(t('This settled stay is closed. Resolve payments and agreed refunds before checkout in this demonstration.', 'การเข้าพักที่ชำระครบนี้ปิดแล้ว ในตัวอย่างให้ดำเนินการรับและคืนเงินก่อนเช็กเอาต์'), 'error');
    const balance = F.balance(reservation); const maximum = refund ? balance.paid : balance.due;
    if (maximum <= 0) return A.toast(refund ? t('There is no recorded payment to refund.', 'ไม่มียอดรับที่สามารถคืนได้') : t('This stay has no balance due.', 'การเข้าพักนี้ไม่มียอดค้างชำระ'), 'error');
    const receiptId = A.uid(refund ? 'REFUND' : 'PAYMENT');
    A.dialog(refund ? t('Record a local refund', 'บันทึกคืนเงินในเครื่อง') : t('Record a local payment', 'บันทึกรับเงินในเครื่อง'), `<form id="fo-payment-form" data-reservation="${e(reservationId)}" data-id="${e(receiptId)}" data-refund="${refund ? 'yes' : 'no'}"><p class="record-description">${e(guestName(reservation))} · ${e(A.scopeName(reservation.propertyId))} · ${t('Room', 'ห้อง')} ${e(roomNumber(reservation))}</p><div class="metric-row" style="margin-bottom:18px"><span>${refund ? t('Maximum refundable recorded amount', 'ยอดรับที่คืนได้สูงสุด') : t('Current balance due', 'ยอดค้างชำระปัจจุบัน')}</span><strong>${cash(maximum)}</strong></div><div class="field-grid"><div class="field"><label>${t('Amount · THB', 'จำนวนเงิน · บาท')} *</label><input name="amount" type="number" min="0.01" max="${maximum}" step="0.01" value="${refund && !balance.credit ? '' : refund ? balance.credit : maximum}" required autofocus></div><div class="field"><label>${t('Method', 'วิธี')} *</label><select name="method">${methods.map(method => `<option value="${e(method)}">${e(method)}</option>`).join('')}</select></div><div class="field full"><label>${t('Receipt / transfer reference', 'เลขอ้างอิงใบรับเงิน / โอนเงิน')}</label><input name="reference" maxlength="100" placeholder="${t('A reference only; do not enter card or account details', 'ระบุเฉพาะเลขอ้างอิง ไม่ระบุข้อมูลบัตรหรือบัญชี')}"></div><div class="field full"><label>${refund ? t('Refund reason and agreement', 'เหตุผลและข้อตกลงคืนเงิน') : t('Receipt note', 'หมายเหตุการรับเงิน')} *</label><textarea name="note" required minlength="5" rows="3"></textarea></div></div><p class="caption" style="margin-top:16px">${t('This records a receipt in the demonstration. No money moves and no payment service is contacted.', 'เป็นการบันทึกใบรับในตัวอย่าง ไม่มีการเคลื่อนย้ายเงินจริงหรือเชื่อมต่อระบบชำระเงิน')}</p><div class="form-error" id="fo-payment-error" role="alert"></div></form>`, A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id: reservationId, kind: 'ghost' }) + A.button(refund ? t('Save refund record', 'บันทึกคืนเงิน') : t('Save payment record', 'บันทึกรับเงิน'), 'fo-payment-save', { kind: 'primary', icon: 'save' }), { type: 'fo-payment', id: receiptId, ...F.childContext(reservationId) });
  };
  F.savePayment = function () {
    const form = document.getElementById('fo-payment-form'); if (!form) return;
    const id = form.dataset.id; const reservation = A.row('reservations', form.dataset.reservation); if (!reservation) return F.error('fo-payment-error', t('The stay no longer exists.', 'ไม่พบการเข้าพักนี้แล้ว'));
    if (reservation.status === 'checked_out') return F.error('fo-payment-error', t('This settled stay has already closed. Its receipt trail is read-only.', 'การเข้าพักที่ชำระครบปิดแล้ว อ่านรายการรับคืนเงินได้เท่านั้น'));
    if (A.row('payments', id)) return F.openReservation(reservation.id);
    const data = new FormData(form); const amount = Number(data.get('amount')); const refund = form.dataset.refund === 'yes'; const balance = F.balance(reservation); const maximum = refund ? balance.paid : balance.due; const method = data.get('method'); const note = String(data.get('note') || '').trim(); const paymentReference = String(data.get('reference') || '').trim();
    const errors = [];
    if (!Number.isFinite(amount) || amount <= 0 || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0001) errors.push(t('Enter a positive amount with at most two decimals.', 'ระบุจำนวนเงินมากกว่าศูนย์และไม่เกินสองตำแหน่งทศนิยม'));
    if (amount > maximum + 0.005) errors.push(refund ? t('The refund exceeds the amount recorded as paid.', 'ยอดคืนเกินยอดรับที่บันทึก') : t('The payment exceeds the current balance.', 'ยอดรับเกินยอดค้างชำระปัจจุบัน'));
    if (!methods.includes(method)) errors.push(t('Choose a listed payment method.', 'เลือกวิธีรับเงินที่ระบุ'));
    if (method !== 'Cash' && paymentReference.length < 3) errors.push(t('Add the receipt or transfer reference.', 'เพิ่มเลขอ้างอิงใบรับเงินหรือโอนเงิน'));
    if (note.length < 5) errors.push(t('Add a clear note with at least five characters.', 'เพิ่มหมายเหตุอย่างน้อยห้าตัวอักษร'));
    if (paymentReference && A.get('payments').some(payment => payment.id !== id && payment.propertyId === reservation.propertyId && payment.method === method && String(payment.reference).toLowerCase() === paymentReference.toLowerCase() && payment.status !== 'void')) errors.push(t('That receipt reference is already recorded in this hotel.', 'เลขอ้างอิงนี้บันทึกแล้วในโรงแรมนี้'));
    if (errors.length) return F.error('fo-payment-error', errors);
    const success = F.transaction(() => {
      A.add('payments', { id, propertyId: reservation.propertyId, reservationId: reservation.id, name: (refund ? 'Refund' : 'Receipt') + ' · ' + guestName(reservation), guestAlias: guestName(reservation), roomId: reservation.roomId, type: refund ? 'refund' : 'payment', amount: money(amount), currency: 'THB', method, reference: paymentReference || id, date: A.today(), createdAt: A.now(), recordedById: actor(), status: 'recorded', note, financialPosting: 'not_posted_to_operating_ledger', paymentProcessed: false, description: 'Local demonstration receipt record for the linked stay. It does not process funds or create historical operating revenue.', isDemo: true, sourceId: 'LOCAL-RECEIPT-' + id, provenanceId: 'local-demonstration-change' });
      A.patch('reservations', reservation.id, { history: F.history(reservation, (refund ? 'Refund recorded: ' : 'Payment recorded: ') + cash(amount) + ' · ' + method + ' · ' + note, refund ? 'refund_recorded' : 'payment_recorded') });
      F.refreshBalance(reservation.id); A.log((refund ? 'Refund record ' : 'Payment record ') + id + ' for ' + guestName(reservation), reservation.id, reservation.propertyId);
    });
    if (success) { F.openReservation(reservation.id); A.toast(t('Receipt trail and stay balance updated locally.', 'อัปเดตรายการรับเงินและยอดการเข้าพักในเครื่องแล้ว')); }
  };
  F.openPayment = function (id, supplied = {}) {
    const payment = A.row('payments', id); if (!payment) return;
    A.dialog(payment.type === 'refund' ? t('Refund record', 'บันทึกคืนเงิน') : t('Payment record', 'บันทึกรับเงิน'), `<div class="task-labels"><span class="scope-pill">${e(A.scopeName(payment.propertyId))}</span>${A.badge(t('Recorded locally', 'บันทึกในเครื่อง'), 'neutral')}</div><div class="record-grid"><div class="record-field"><label>${t('Guest', 'ผู้เข้าพัก')}</label><span>${e(payment.guestAlias)}</span></div><div class="record-field"><label>${t('Amount', 'จำนวนเงิน')}</label><span>${cash(payment.amount)}</span></div><div class="record-field"><label>${t('Method', 'วิธี')}</label><span>${e(payment.method)}</span></div><div class="record-field"><label>${t('Reference', 'อ้างอิง')}</label><span>${e(payment.reference)}</span></div><div class="record-field"><label>${t('Operating date', 'วันที่ดำเนินงาน')}</label><span>${A.date(payment.date)}</span></div><div class="record-field"><label>${t('Recorded by', 'ผู้บันทึก')}</label><span>${e(personName(payment.recordedById))}</span></div></div><p class="record-description">${e(payment.note)}</p><div class="trace-box">${e(payment.description)}<br>${e(payment.sourceId)}</div>`, A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id: payment.reservationId, kind: 'primary' }), { type: 'fo-receipt', id, ...F.childContext(payment.reservationId), ...supplied });
  };

  F.checkInForm = function (id) {
    const reservation = A.row('reservations', id); const problem = F.checkInProblem(reservation);
    if (problem) { A.toast(problem, 'error'); return F.openReservation(id); }
    A.dialog(t('Check in the arrival', 'เช็กอินผู้เข้าพัก'), `<form id="fo-checkin-form" data-id="${e(id)}"><p class="record-description"><strong>${e(guestName(reservation))}</strong> · ${e(A.scopeName(reservation.propertyId))}<br>${t('Room', 'ห้อง')} ${e(roomNumber(reservation))} · ${A.date(reservation.arrivalDate)} → ${A.date(reservation.departureDate)}</p><div class="trace-box">${t('The room is inspected and released, and this allocation has no overlapping active stay.', 'ห้องได้รับการตรวจรับและพร้อมใช้งาน โดยไม่มีการจองซ้อนทับ')}</div><label style="display:flex;gap:10px;align-items:flex-start;margin:18px 0;font-size:13px"><input type="checkbox" name="arrivalVerified" required><span>${t('I verified the arriving booking, room assignment and guest details under the front-desk procedure.', 'ตรวจสอบการจอง ห้องที่จัดให้ และข้อมูลผู้เข้าพักตามขั้นตอนส่วนหน้าแล้ว')}</span></label><div class="field"><label>${t('Arrival handover note', 'หมายเหตุส่งมอบการเช็กอิน')} *</label><textarea name="note" minlength="5" required rows="3"></textarea></div><div class="form-error" id="fo-checkin-error" role="alert"></div></form>`, A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id, kind: 'ghost' }) + A.button(t('Confirm check-in', 'ยืนยันเช็กอิน'), 'fo-checkin-save', { kind: 'primary', icon: 'check' }), { type: 'fo-checkin', id, ...F.childContext(id) });
  };
  F.saveCheckIn = function () {
    const form = document.getElementById('fo-checkin-form'); if (!form) return;
    const reservation = A.row('reservations', form.dataset.id); if (reservation?.status === 'in_house') return F.openReservation(reservation.id);
    const problem = F.checkInProblem(reservation); if (problem) return F.error('fo-checkin-error', problem);
    const data = new FormData(form); const note = String(data.get('note') || '').trim();
    if (!data.get('arrivalVerified') || note.length < 5) return F.error('fo-checkin-error', t('Confirm the arrival check and add a clear handover note.', 'ยืนยันการตรวจสอบและเพิ่มหมายเหตุส่งมอบที่ชัดเจน'));
    const room = A.row('rooms', reservation.roomId);
    const success = F.transaction(() => {
      A.patch('reservations', reservation.id, { status: 'in_house', actualArrivalDate: A.today(), checkedInAt: A.now(), checkedInById: actor(), history: F.history(reservation, 'Checked in to Room ' + room.number + '. ' + note, 'checked_in') });
      A.patch('rooms', room.id, { ...(A.roomStateValues ? A.roomStateValues(room, 'occupied') : {}), status: 'occupied', occupancyStatus: 'occupied', housekeepingStatus: 'inspected', operationalStatus: 'available', reservationId: reservation.id, guestAlias: guestName(reservation), checkOutDate: reservation.departureDate, expectedArrivalId: null, expectedArrivalTime: null, lastStatusAt: A.now(), lastStatusReason: note });
      F.roomEvent(room, reservation, 'occupied', 'guest_checked_in', 'Arrival checked in against a ready room. ' + note); F.refreshBalance(reservation.id); F.syncProperty(reservation.propertyId); A.log('Checked in ' + guestName(reservation) + ' · Room ' + room.number, reservation.id, reservation.propertyId);
    });
    if (success) { F.openReservation(reservation.id); A.toast(t('Checked in. The room and stay now agree.', 'เช็กอินแล้ว ข้อมูลห้องและการเข้าพักตรงกัน')); }
  };

  F.createTurnoverTask = function (room, reservation, cause = 'departure') {
    const existing = A.get('tasks').find(task => task.roomId === room.id && task.turnoverReservationId === reservation.id && task.departmentId === room.propertyId + '-housekeeping' && !['completed', 'cancelled'].includes(A.taskStatus(task)));
    if (existing) return existing.id;
    const assignee = A.person(room.attendantId) || A.scoped('people', room.propertyId).find(person => person.roleCode === 'room_attendant');
    const reviewerId = room.supervisorId || A.dept(room.propertyId + '-housekeeping')?.managerId;
    const id = A.uid(room.propertyId.toUpperCase() + '-TURNOVER'); const at = A.now(); const nextArrival = A.get('reservations').find(stay => stay.roomId === room.id && ['confirmed', 'arrival_due'].includes(stay.status) && stay.arrivalDate === A.today());
    const dueAt = new Date(Date.parse(at) + (nextArrival ? 45 : 90) * 60000).toISOString();
    const dueDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(dueAt));
    const repairDependencies = A.get('tasks').filter(task => task.roomId === room.id && task.departmentId === room.propertyId + '-engineering' && !['completed', 'cancelled'].includes(A.taskStatus(task))).map(task => ({ type: 'task', id: task.id, blocking: true, note: 'Engineering acceptance is required before the vacated-room cleaning handover.' }));
    const steps = ['Confirm front office has recorded the vacated room and check for lost property', 'Remove used linen and prepare the correct clean room-type set', 'Clean the bathroom, guest surfaces and high-touch points in sequence', 'Check room equipment and record any maintenance defect separately', 'Submit the room checklist for supervisor inspection and release'];
    A.add('tasks', { id, number: id, propertyId: room.propertyId, departmentId: room.propertyId + '-housekeeping', departmentCode: 'housekeeping', type: 'housekeeping', category: 'housekeeping', turnoverReservationId: reservation.id, title: 'Prepare vacated Room ' + room.number, titleTh: 'เตรียมห้องว่าง ' + room.number, description: 'Front office has recorded the room as vacated after ' + (cause === 'move' ? 'a room move' : 'guest departure') + ' for booking ' + reference(reservation) + '. Inspect for forgotten property, complete the departure clean, replenish the correct linen and amenity set, and check visible equipment condition. Record any defect separately and obtain the named supervisor’s inspection before the room returns to ready status.', observation: 'The guest stay no longer occupies this room. A departure-cleaning handover is required.', origin: 'Front-office ' + cause + ' handover', location: 'Room ' + room.number + ' · floor ' + room.floor, zone: 'rooms', roomId: room.id, subject: { type: 'room', id: room.id, label: 'Vacated Room ' + room.number }, requesterId: A.dept(room.propertyId + '-rooms')?.managerId, assigneeId: assignee?.id || null, ownerId: assignee?.id || null, reviewerId, responsibleManagerId: reviewerId, watcherIds: [reviewerId].filter(Boolean), status: 'open', stage: 'open', priority: nextArrival ? 'high' : 'medium', createdAt: at, operatingDate: A.today(), dueAt, dueDate, estimateMinutes: 40, estimatedMinutes: 40, actualMinutes: 0, progress: 0, checklist: steps.map((text, i) => ({ id: id + '-check-' + (i + 1), text, required: true, done: false, completedAt: null, completedById: null })), dependencies: repairDependencies, blockers: [], evidence: [{ id: id + '-handover', type: 'text', title: 'Front-office room handover', content: 'Reservation ' + reference(reservation) + ' vacated Room ' + room.number + '. Operating date ' + A.today() + '.', available: true, isDemo: true, realWorldEvidence: false }], evidenceRequired: ['work_log'], acceptanceCriteria: ['Required cleaning and room-condition steps are recorded', 'Any unresolved equipment defect remains linked and visible', 'Supervisor inspection accepted before front office releases the room'], acceptance: { required: true, reviewerId, status: 'not_submitted', reviewedAt: null }, cost: { currency: 'THB', estimatedLabor: 0, estimatedParts: 0, estimatedTotal: 0, parts: [], basis: 'Routine turnover; incremental cost not separately estimated in this demonstration.' }, relatedRecords: [{ type: 'rooms', id: room.id, label: 'Vacated room' }, { type: 'reservations', id: reservation.id, label: 'Guest stay handover' }], history: [{ id: id + '-created', at, actorId: actor(), actorName: personName(actor()), type: 'created', text: 'Turnover task created from the front-office ' + cause + ' handover.' }], isDemo: true, sourceId: 'LOCAL-ROOM-TURNOVER-' + id, sourceRecordId: reservation.id, provenanceId: 'local-demonstration-change' });
    return id;
  };
  F.checkOutForm = function (id) {
    const reservation = A.row('reservations', id); if (!reservation || reservation.status !== 'in_house') return F.openReservation(id);
    const balance = F.balance(reservation); const clear = balance.due <= 0.005 && balance.credit <= 0.005;
    A.dialog(t('Check out the stay', 'เช็กเอาต์การเข้าพัก'), `<form id="fo-checkout-form" data-id="${e(id)}"><p class="record-description"><strong>${e(guestName(reservation))}</strong> · ${t('Room', 'ห้อง')} ${e(roomNumber(reservation))}<br>${t('Booked room charge', 'ค่าห้องพักที่จอง')}: ${cash(balance.charges)}</p>${!clear ? `<div class="progress-notice blocked">${A.icon('wallet')}<span>${balance.credit ? t('Record the agreed refund before closing this stay.', 'บันทึกคืนเงินที่ตกลงก่อนปิดการเข้าพัก') : t('Settle the room-charge balance before checkout.', 'ชำระยอดค่าห้องพักก่อนเช็กเอาต์')} ${cash(balance.credit || balance.due)}</span></div><div style="margin:16px 0">${A.button(balance.credit ? t('Record refund', 'บันทึกคืนเงิน') : t('Record payment', 'บันทึกรับเงิน'), balance.credit ? 'fo-refund' : 'fo-payment', { id, kind: 'primary' })}</div>` : `<div class="trace-box">${t('The room-charge folio is settled. Checkout will clear the guest assignment, mark the room dirty and create or retain its housekeeping handover.', 'ชำระค่าห้องพักครบแล้ว เมื่อเช็กเอาต์จะยกเลิกการครองห้อง เปลี่ยนห้องเป็นรอทำความสะอาด และสร้างหรือคงงานส่งมอบแม่บ้าน')}</div>`}${reservation.departureDate > A.today() ? `<p class="caption" style="margin:14px 0">${t('Early departure: the booked room charge is retained. Amend the agreed charge before settlement if it needs to change.', 'เช็กเอาต์ก่อนกำหนด: คงค่าห้องพักที่จองไว้ หากต้องปรับยอดให้แก้ไขข้อตกลงก่อนชำระ')}</p>` : ''}<div class="field" style="margin-top:18px"><label>${t('Departure handover note', 'หมายเหตุส่งมอบการเช็กเอาต์')} *</label><textarea name="note" minlength="5" required rows="3"></textarea></div><div class="form-error" id="fo-checkout-error" role="alert"></div></form>`, A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id, kind: 'ghost' }) + A.button(t('Confirm checkout', 'ยืนยันเช็กเอาต์'), 'fo-checkout-save', { kind: 'primary', icon: 'check', attrs: clear ? '' : 'disabled' }), { type: 'fo-checkout', id, ...F.childContext(id) });
  };
  F.saveCheckOut = function () {
    const form = document.getElementById('fo-checkout-form'); if (!form) return;
    const reservation = A.row('reservations', form.dataset.id); if (!reservation || reservation.status !== 'in_house') return F.error('fo-checkout-error', t('Only an in-house stay can check out.', 'เช็กเอาต์ได้เฉพาะผู้ที่กำลังเข้าพัก'));
    const room = A.row('rooms', reservation.roomId); const balance = F.balance(reservation); const note = String(new FormData(form).get('note') || '').trim();
    if (!room || room.propertyId !== reservation.propertyId || room.reservationId !== reservation.id || room.occupancyStatus !== 'occupied') return F.error('fo-checkout-error', t('The room and current guest do not match. Review the room handover first.', 'ข้อมูลห้องและผู้เข้าพักปัจจุบันไม่ตรงกัน โปรดตรวจการส่งมอบก่อน'));
    if (balance.due > 0.005 || balance.credit > 0.005) return F.error('fo-checkout-error', t('Record the remaining payment or refund first.', 'บันทึกรับหรือคืนยอดคงเหลือก่อน'));
    if (note.length < 5) return F.error('fo-checkout-error', t('Add a clear departure handover note.', 'เพิ่มหมายเหตุส่งมอบการเช็กเอาต์ที่ชัดเจน'));
    const success = F.transaction(() => {
      A.patch('reservations', reservation.id, { status: 'checked_out', actualDepartureDate: A.today(), ...(reservation.roomAssignmentHistory ? { roomAssignmentHistory: reservation.roomAssignmentHistory.map((entry, i, all) => i === all.length - 1 ? { ...entry, toDate: A.today(), toAt: A.now() } : entry) } : {}), checkedOutAt: A.now(), checkedOutById: actor(), history: F.history(reservation, 'Checked out from Room ' + room.number + '. ' + note, 'checked_out') });
      const taskId = F.createTurnoverTask(room, reservation);
      A.patch('rooms', room.id, { ...(A.roomStateValues ? A.roomStateValues(room, 'dirty') : {}), status: 'dirty', occupancyStatus: 'vacant', housekeepingStatus: 'dirty', operationalStatus: room.operationalStatus === 'out_of_order' ? 'out_of_order' : 'available', reservationId: null, guestAlias: null, checkOutDate: null, lastInspectedAt: null, lastInspectionOutcome: 'pending', lastStatusAt: A.now(), lastStatusReason: note, taskIds: [...new Set([...(room.taskIds || []), taskId])], turnoverTaskId: taskId });
      F.roomEvent(room, reservation, 'dirty', 'guest_checked_out', 'Guest checked out; room sent to departure cleaning. ' + note); F.syncRoomArrival(room.id); F.syncProperty(reservation.propertyId); A.log('Checked out ' + guestName(reservation) + ' · Room ' + room.number, reservation.id, reservation.propertyId);
    });
    if (success) { F.openReservation(reservation.id); A.toast(t('Checked out. The room and housekeeping handover were updated together.', 'เช็กเอาต์แล้ว อัปเดตห้องและส่งมอบงานแม่บ้านพร้อมกัน')); }
  };
  F.cancelForm = function (id) {
    const reservation = A.row('reservations', id); if (!reservation || !['confirmed', 'arrival_due'].includes(reservation.status)) return F.openReservation(id);
    const balance = F.balance(reservation);
    A.dialog(t('Cancel the booking', 'ยกเลิกการจอง'), `<form id="fo-cancel-form" data-id="${e(id)}"><p class="record-description">${e(guestName(reservation))} · ${A.date(reservation.arrivalDate)} → ${A.date(reservation.departureDate)}</p><p class="caption" style="margin-bottom:18px">${t('Cancellation releases this room allocation. The demo applies no cancellation charge; any amount already recorded as paid remains visible as a refund due until a refund record is entered.', 'การยกเลิกจะคืนการจัดสรรห้อง ตัวอย่างนี้ไม่คิดค่าธรรมเนียมยกเลิก ยอดที่บันทึกรับไว้จะเป็นยอดรอคืนจนกว่าจะบันทึกคืนเงิน')}</p>${balance.paid > 0 ? `<div class="metric-row" style="margin-bottom:18px"><span>${t('Amount to resolve', 'ยอดที่ต้องดำเนินการ')}</span><strong>${cash(balance.paid)}</strong></div>` : ''}<div class="field"><label>${t('Cancellation reason', 'เหตุผลยกเลิก')} *</label><textarea name="note" required minlength="5" rows="3" autofocus></textarea></div><div class="form-error" id="fo-cancel-error" role="alert"></div></form>`, A.button(t('Keep booking', 'คงการจอง'), 'fo-open', { id, kind: 'ghost' }) + A.button(t('Confirm cancellation', 'ยืนยันยกเลิก'), 'fo-cancel-save', { kind: 'primary' }), { type: 'fo-cancel', id, ...F.childContext(id) });
  };
  F.saveCancellation = function () {
    const form = document.getElementById('fo-cancel-form'); if (!form) return;
    const reservation = A.row('reservations', form.dataset.id); const note = String(new FormData(form).get('note') || '').trim();
    if (!reservation || !['confirmed', 'arrival_due'].includes(reservation.status)) return F.error('fo-cancel-error', t('This booking can no longer be cancelled from the arrival queue.', 'การจองนี้ไม่สามารถยกเลิกจากคิวเข้าพักได้แล้ว'));
    if (note.length < 5) return F.error('fo-cancel-error', t('Add a clear cancellation reason.', 'เพิ่มเหตุผลยกเลิกที่ชัดเจน'));
    const success = F.transaction(() => { A.patch('reservations', reservation.id, { status: 'cancelled', cancelledAt: A.now(), cancelledById: actor(), cancellationReason: note, cancellationCharge: 0, history: F.history(reservation, 'Booking cancelled; room allocation released. ' + note, 'cancelled') }); F.refreshBalance(reservation.id); F.syncRoomArrival(reservation.roomId); F.syncProperty(reservation.propertyId); A.log('Cancelled booking: ' + guestName(reservation), reservation.id, reservation.propertyId); });
    if (success) { F.openReservation(reservation.id); A.toast(t('Booking cancelled locally. Any refund remains in the receipt trail.', 'ยกเลิกการจองในเครื่องแล้ว ยอดคืนเงินยังแสดงในรายการรับคืน')); }
  };

  F.moveRoomForm = function (id) {
    const reservation = A.row('reservations', id); if (!reservation || reservation.status !== 'in_house') return F.openReservation(id);
    const end = reservation.departureDate > A.today() ? reservation.departureDate : day(A.today(), 1);
    const rooms = F.availableRooms(reservation.propertyId, A.today(), end, { excludeReservationId: id }).filter(room => room.id !== reservation.roomId && room.status === 'ready' && room.occupancyStatus === 'vacant' && room.housekeepingStatus === 'inspected' && !F.pendingRoomPreparation(room) && (!room.maxOccupancy || room.maxOccupancy >= reservation.guestCount));
    A.dialog(t('Move the in-house guest', 'ย้ายห้องผู้เข้าพัก'), `<form id="fo-move-form" data-id="${e(id)}"><p class="record-description">${e(guestName(reservation))} · ${t('Current room', 'ห้องปัจจุบัน')} ${e(roomNumber(reservation))}</p><div class="field"><label>${t('Inspected destination room', 'ห้องปลายทางที่ตรวจรับแล้ว')} *</label><select name="roomId">${rooms.map(room => `<option value="${e(room.id)}">${e(room.number)} · ${e(room.type)}</option>`).join('')}</select></div><p class="caption" style="margin:14px 0">${t('Only ready rooms without a conflicting stay are offered. The agreed room rate is retained; amend it separately if needed. The vacated room will receive a housekeeping handover.', 'แสดงเฉพาะห้องพร้อมใช้ที่ไม่มีการเข้าพักซ้อน คงราคาห้องที่ตกลงไว้ หากต้องการปรับให้แก้ไขแยกต่างหาก ห้องเดิมจะส่งมอบให้แม่บ้าน')}</p>${rooms.length ? '' : `<p class="form-error">${t('No inspected destination room is available for the remaining stay.', 'ไม่มีห้องปลายทางที่ตรวจรับแล้วว่างตลอดช่วงที่เหลือ')}</p>`}<div class="field"><label>${t('Move reason and handover', 'เหตุผลย้ายห้องและส่งมอบ')} *</label><textarea name="note" minlength="10" required rows="3"></textarea></div><div class="form-error" id="fo-move-error" role="alert"></div></form>`, A.button(t('Back to stay', 'กลับรายการเข้าพัก'), 'fo-open', { id, kind: 'ghost' }) + A.button(t('Confirm room move', 'ยืนยันย้ายห้อง'), 'fo-move-save', { kind: 'primary', attrs: rooms.length ? '' : 'disabled' }), { type: 'fo-move', id, ...F.childContext(id) });
  };
  F.saveRoomMove = function () {
    const form = document.getElementById('fo-move-form'); if (!form) return;
    const reservation = A.row('reservations', form.dataset.id); const data = new FormData(form); const destination = A.row('rooms', data.get('roomId')); const previous = reservation && A.row('rooms', reservation.roomId); const note = String(data.get('note') || '').trim();
    if (!reservation || reservation.status !== 'in_house' || !previous || previous.reservationId !== reservation.id) return F.error('fo-move-error', t('Review the current room assignment before moving the stay.', 'ตรวจสอบห้องปัจจุบันก่อนย้ายการเข้าพัก'));
    const end = reservation.departureDate > A.today() ? reservation.departureDate : day(A.today(), 1);
    if (!destination || destination.id === previous.id || destination.propertyId !== reservation.propertyId || destination.status !== 'ready' || destination.occupancyStatus !== 'vacant' || destination.housekeepingStatus !== 'inspected' || F.roomHold(destination) || F.pendingRoomPreparation(destination) || F.conflicts(destination.id, A.today(), end, reservation.id).length || (destination.maxOccupancy && reservation.guestCount > destination.maxOccupancy) || A.get('reservations').some(stay => stay.id !== reservation.id && stay.status === 'in_house' && stay.roomId === destination.id)) return F.error('fo-move-error', t('The destination is no longer a suitable ready room for this stay.', 'ห้องปลายทางไม่พร้อมหรือไม่เหมาะสมสำหรับการเข้าพักนี้แล้ว'));
    if (note.length < 10) return F.error('fo-move-error', t('Add a move reason and handover of at least ten characters.', 'เพิ่มเหตุผลและส่งมอบอย่างน้อยสิบตัวอักษร'));
    const success = F.transaction(() => {
      const taskId = F.createTurnoverTask(previous, reservation, 'move');
      A.patch('rooms', previous.id, { ...(A.roomStateValues ? A.roomStateValues(previous, 'dirty') : {}), status: 'dirty', occupancyStatus: 'vacant', housekeepingStatus: 'dirty', operationalStatus: previous.operationalStatus === 'out_of_order' ? 'out_of_order' : 'available', reservationId: null, guestAlias: null, checkOutDate: null, lastInspectedAt: null, lastInspectionOutcome: 'pending', taskIds: [...new Set([...(previous.taskIds || []), taskId])], turnoverTaskId: taskId, lastStatusAt: A.now() });
      A.patch('rooms', destination.id, { ...(A.roomStateValues ? A.roomStateValues(destination, 'occupied') : {}), status: 'occupied', occupancyStatus: 'occupied', housekeepingStatus: 'inspected', operationalStatus: 'available', reservationId: reservation.id, guestAlias: guestName(reservation), checkOutDate: reservation.departureDate, expectedArrivalId: null, expectedArrivalTime: null, lastStatusAt: A.now() });
      A.patch('reservations', reservation.id, { roomId: destination.id, roomNumber: destination.number, roomAllocationStartDate: A.today(), roomAssignmentHistory: [...(reservation.roomAssignmentHistory ? reservation.roomAssignmentHistory.map((entry, i, all) => i === all.length - 1 ? { ...entry, toDate: A.today(), toAt: A.now() } : entry) : [{ roomId: previous.id, fromDate: reservation.arrivalDate, fromAt: reservation.checkedInAt || null, toDate: A.today(), toAt: A.now() }]), { roomId: destination.id, fromDate: A.today(), fromAt: A.now(), toDate: reservation.departureDate, toAt: null, at: A.now(), reason: note }], history: F.history(reservation, 'Moved from Room ' + previous.number + ' to Room ' + destination.number + '. ' + note, 'room_moved') });
      F.roomEvent(previous, reservation, 'dirty', 'guest_moved_out', note); F.roomEvent(destination, reservation, 'occupied', 'guest_moved_in', note); F.syncRoomArrival(previous.id); F.syncProperty(reservation.propertyId); A.log('Room move ' + previous.number + ' → ' + destination.number + ' · ' + guestName(reservation), reservation.id, reservation.propertyId);
    });
    if (success) { F.openReservation(reservation.id); A.toast(t('Room move and housekeeping handover saved together.', 'บันทึกการย้ายห้องและส่งมอบแม่บ้านพร้อมกันแล้ว')); }
  };

  F.groupsView = function () {
    const groups = A.scoped('groupBookings');
    if (!groups.length) return A.empty(t('No group rooming lists yet', 'ยังไม่มีรายชื่อห้องกรุ๊ป'), t('Create a group booking to allocate several nonoverlapping rooms with one set of dates, then confirm the guest name for each room.', 'สร้างการจองกรุ๊ปเพื่อจัดหลายห้องในช่วงเดียวกันโดยไม่ซ้อนทับ แล้วระบุผู้เข้าพักแต่ละห้อง'), 'people', A.button(t('Create group booking', 'สร้างการจองกรุ๊ป'), 'fo-group-new', { kind: 'primary', icon: 'plus' }));
    return `<div class="table-wrap"><table><thead><tr><th>${t('Group', 'กรุ๊ป')}</th><th>${t('Hotel', 'โรงแรม')}</th><th>${t('Original group dates', 'วันกรุ๊ปเริ่มต้น')}</th><th>${t('Active rooms', 'ห้องที่ยังใช้งาน')}</th><th>${t('Named guests', 'ห้องที่ระบุชื่อแล้ว')}</th><th>${t('Rooming list', 'รายชื่อห้อง')}</th></tr></thead><tbody>${groups.map(group => { const stays = A.get('reservations').filter(stay => stay.bookingGroupId === group.id); const open = stays.filter(stay => active.has(stay.status)); return `<tr tabindex="0" data-action="fo-group-open" data-id="${e(group.id)}"><td class="table-title">${e(group.name)}<div class="table-sub">${e(group.groupReference)}</div></td><td>${e(A.scopeName(group.propertyId))}</td><td>${A.date(group.arrivalDate)} → ${A.date(group.departureDate)}</td><td>${open.length} / ${stays.length}</td><td>${open.filter(stay => stay.roomingStatus === 'confirmed').length} / ${open.length}</td><td>${A.icon('chevron')}</td></tr>`; }).join('')}</tbody></table></div>`;
  };
  F.groupForm = function () {
    const propertyId = A.ui.route.scope === 'group' ? A.properties()[0].id : A.ui.route.scope; const property = A.prop(propertyId); const id = A.uid(propertyId.toUpperCase() + '-GROUP');
    A.dialog(t('Create a group room allocation', 'สร้างการจัดห้องกรุ๊ป'), `<form id="fo-group-form" data-id="${e(id)}"><div class="field-grid"><div class="field full"><label>${t('Group / booking name', 'ชื่อกรุ๊ป / การจอง')} *</label><input name="name" required minlength="3" autofocus></div><div class="field"><label>${t('Hotel', 'โรงแรม')} *</label><select name="propertyId" data-fo-input="group-property">${A.properties().map(p => `<option value="${e(p.id)}" ${p.id === propertyId ? 'selected' : ''}>${e(p.name)}</option>`).join('')}</select></div><div class="field"><label>${t('Group reference', 'เลขอ้างอิงกรุ๊ป')} *</label><input name="groupReference" required minlength="3"></div><div class="field"><label>${t('Arrival', 'เช็กอิน')} *</label><input type="date" name="arrivalDate" data-fo-input="group-dates" value="${day(A.today(), 7)}" required></div><div class="field"><label>${t('Departure', 'เช็กเอาต์')} *</label><input type="date" name="departureDate" data-fo-input="group-dates" value="${day(A.today(), 9)}" required></div><div class="field"><label>${t('Number of rooms', 'จำนวนห้อง')} *</label><input type="number" name="count" data-fo-input="group-count" value="3" min="1" max="${property.roomCount}" step="1" required></div><div class="field"><label>${t('Room type', 'ประเภทห้อง')}</label><select name="roomType" data-fo-input="group-type"><option value="">${t('Any available type', 'ทุกประเภทที่ว่าง')}</option>${[...new Set(A.scoped('rooms', propertyId).map(room => room.type))].map(type => `<option>${e(type)}</option>`).join('')}</select></div><div class="field"><label>${t('Agreed nightly rate per room · THB', 'ราคาที่ตกลงต่อห้องต่อคืน · บาท')} *</label><input type="number" name="nightlyRate" data-fo-input="group-rate" value="${property.baseAdr}" min="0.01" step="0.01" required></div><div class="field"><label>${t('Guests per room', 'ผู้เข้าพักต่อห้อง')} *</label><input type="number" name="guestCount" data-fo-input="group-guests" value="2" min="1" max="4" step="1" required></div><div class="field full"><label>${t('Group handover notes', 'หมายเหตุส่งมอบกรุ๊ป')}</label><textarea name="notes" rows="3"></textarea></div></div><div class="trace-box" id="fo-group-preview" style="margin-top:18px"></div><p class="caption" style="margin-top:14px">${t('Saving reserves the listed rooms locally. Individual guest names remain pending until completed in the rooming list. Each stay keeps its own receipt and departure record.', 'เมื่อบันทึกจะจองห้องที่แสดงในเครื่อง ชื่อผู้เข้าพักต้องระบุเพิ่มเติมในรายชื่อห้อง แต่ละห้องมีรายการรับเงินและเช็กเอาต์แยกกัน')}</p><div class="form-error" id="fo-group-error" role="alert"></div></form>`, A.button(t('Save group allocation', 'บันทึกการจัดห้องกรุ๊ป'), 'fo-group-save', { kind: 'primary', icon: 'save' }), { type: 'fo-group-form', id, size: 'wide' });
    F.refreshGroupForm();
  };
  F.groupValues = form => { const data = new FormData(form); return { propertyId: data.get('propertyId'), name: String(data.get('name') || '').trim(), groupReference: String(data.get('groupReference') || '').trim(), arrivalDate: String(data.get('arrivalDate') || ''), departureDate: String(data.get('departureDate') || ''), count: Number(data.get('count')), roomType: data.get('roomType') || '', nightlyRate: Number(data.get('nightlyRate')), guestCount: Number(data.get('guestCount')), notes: String(data.get('notes') || '').trim() }; };
  F.refreshGroupForm = function (changed = '') {
    const form = document.getElementById('fo-group-form'); if (!form) return;
    if (changed === 'group-property') { const property = A.prop(form.elements.propertyId.value); form.elements.nightlyRate.value = property.baseAdr; form.elements.count.max = property.roomCount; form.elements.roomType.innerHTML = `<option value="">${t('Any available type', 'ทุกประเภทที่ว่าง')}</option>` + [...new Set(A.scoped('rooms', property.id).map(room => room.type))].map(type => `<option>${e(type)}</option>`).join(''); }
    const values = F.groupValues(form); const eligible = F.availableRooms(values.propertyId, values.arrivalDate, values.departureDate, { type: values.roomType }).filter(room => !room.maxOccupancy || room.maxOccupancy >= values.guestCount); const chosen = eligible.slice(0, Math.max(0, values.count)); const nights = validDate(values.arrivalDate) && validDate(values.departureDate) ? Math.max(0, nightsBetween(values.arrivalDate, values.departureDate)) : 0;
    document.getElementById('fo-group-preview').textContent = chosen.length + ' / ' + (values.count || 0) + ' ' + t('rooms can be allocated', 'ห้องที่จัดได้') + ': ' + chosen.map(room => room.number).join(', ') + '. ' + t('Room charge total', 'รวมค่าห้องพัก') + ': ' + cash(chosen.length * nights * (values.nightlyRate || 0));
  };
  F.saveGroup = function () {
    const form = document.getElementById('fo-group-form'); if (!form) return;
    if (A.row('groupBookings', form.dataset.id)) return F.openGroup(form.dataset.id);
    const values = F.groupValues(form); const property = A.prop(values.propertyId); const errors = [];
    if (!property) errors.push(t('Choose a hotel.', 'เลือกโรงแรม'));
    if (values.name.length < 3 || values.groupReference.length < 3) errors.push(t('Add the group name and booking reference.', 'ระบุชื่อกรุ๊ปและเลขอ้างอิง'));
    if (!Number.isInteger(values.count) || values.count < 1 || values.count > (property?.roomCount || 0)) errors.push(t('Enter a valid whole number of rooms.', 'ระบุจำนวนห้องเป็นจำนวนเต็มที่ถูกต้อง'));
    if (!validDate(values.arrivalDate) || !validDate(values.departureDate) || values.arrivalDate < A.today() || values.departureDate <= values.arrivalDate) errors.push(t('Choose valid future stay dates.', 'เลือกช่วงวันเข้าพักที่ถูกต้องตั้งแต่วันนี้เป็นต้นไป'));
    if (A.get('groupBookings').some(group => group.propertyId === values.propertyId && group.groupReference.toLowerCase() === values.groupReference.toLowerCase())) errors.push(t('That group reference is already used in this hotel.', 'เลขอ้างอิงกรุ๊ปนี้ใช้แล้วในโรงแรมนี้'));
    const chosen = F.availableRooms(values.propertyId, values.arrivalDate, values.departureDate, { type: values.roomType }).filter(room => !room.maxOccupancy || room.maxOccupancy >= values.guestCount).slice(0, Math.max(0, values.count));
    if (chosen.length !== values.count) errors.push(t('There are not enough suitable rooms for this allocation.', 'มีห้องที่เหมาะสมไม่เพียงพอสำหรับการจัดห้องนี้'));
    const id = form.dataset.id; const staged = chosen.map((room, index) => ({ id: id + '-STAY-' + (index + 1), propertyId: values.propertyId, guestAlias: values.name + ' · Room ' + room.number, guestCount: values.guestCount, arrivalDate: values.arrivalDate, departureDate: values.departureDate, roomId: room.id, nightlyRate: values.nightlyRate, channel: 'Group', channelReference: values.groupReference, ratePlan: 'Group', bookingGroupId: id, notes: values.notes }));
    for (const reservation of staged) { const validation = F.validateReservation(reservation); errors.push(...validation.errors); reservation.nights = validation.nights; reservation.totalRoomValue = validation.totalRoomValue; }
    if (errors.length) return F.error('fo-group-error', [...new Set(errors)]);
    const success = F.transaction(() => {
      A.add('groupBookings', { id, propertyId: values.propertyId, name: values.name, groupReference: values.groupReference, arrivalDate: values.arrivalDate, departureDate: values.departureDate, requestedRooms: values.count, roomType: values.roomType || 'Mixed available', nightlyRate: values.nightlyRate, reservationIds: staged.map(reservation => reservation.id), roomIds: chosen.map(room => room.id), quotedRoomValue: money(A.sum(staged, 'totalRoomValue')), currency: 'THB', status: 'confirmed', notes: values.notes, createdAt: A.now(), ownerId: actor(), isDemo: true, sourceId: 'LOCAL-GROUP-' + id, provenanceId: 'local-demonstration-change' });
      for (const reservation of staged) { A.add('reservations', { ...reservation, bookingReference: reservation.id, roomNumber: A.row('rooms', reservation.roomId).number, roomingStatus: 'name_pending', guestNameConfirmed: false, status: values.arrivalDate === A.today() ? 'arrival_due' : 'confirmed', arrivalTime: '15:00', departureTime: '12:00', depositAmount: 0, balanceStatus: 'unpaid', specialRequests: values.notes ? [values.notes] : [], createdAt: A.now(), createdById: actor(), history: F.history({}, 'Room allocated to group ' + values.name + '; guest name remains pending.', 'group_allocated'), isDemo: true, sourceId: 'LOCAL-RESERVATION-' + reservation.id, sourceRecordId: reservation.id, provenanceId: 'local-demonstration-change' }); F.refreshBalance(reservation.id); F.syncRoomArrival(reservation.roomId); }
      F.syncProperty(values.propertyId); A.log('Group allocation created: ' + values.name + ' · ' + chosen.length + ' rooms', id, values.propertyId);
    });
    if (success) { F.openGroup(id); A.toast(t('Group rooms reserved locally. Complete the named rooming list next.', 'จองห้องกรุ๊ปในเครื่องแล้ว ขั้นต่อไปให้ระบุชื่อผู้เข้าพัก')); }
  };
  F.openGroup = function (id, supplied = {}) {
    const group = A.row('groupBookings', id); if (!group) return A.toast(t('Group booking was not found.', 'ไม่พบการจองกรุ๊ป'), 'error');
    const stays = A.get('reservations').filter(stay => stay.bookingGroupId === id); const activeStays = stays.filter(stay => active.has(stay.status));
    A.dialog(group.name, `<div class="task-labels"><span class="scope-pill">${e(A.scopeName(group.propertyId))}</span><span class="task-id">${e(group.groupReference)}</span></div><p class="record-description">${t('Original allocation', 'การจัดห้องเริ่มต้น')}: ${A.date(group.arrivalDate)} → ${A.date(group.departureDate)} · ${activeStays.length} ${t('active rooms', 'ห้องที่ยังใช้งาน')} · ${t('Original quoted room value', 'มูลค่าห้องที่เสนอเริ่มต้น')} ${cash(group.quotedRoomValue)}</p><section class="detail-section"><h2>${t('Named rooming list', 'รายชื่อผู้เข้าพักแยกห้อง')}</h2><p class="caption" style="margin-bottom:16px">${t('Enter the guest name for any room you can confirm. Empty entries remain pending and cannot check in. Each stay opens its own payment, amendment and departure workflow.', 'กรอกชื่อผู้เข้าพักในห้องที่ยืนยันได้ ช่องว่างจะยังรอข้อมูลและเช็กอินไม่ได้ แต่ละรายการเปิดขั้นตอนรับเงิน แก้ไข และเช็กเอาต์ของตนเอง')}</p><form id="fo-rooming-form" data-id="${e(id)}"><div class="table-wrap"><table><thead><tr><th>${t('Room', 'ห้อง')}</th><th>${t('Guest name', 'ชื่อผู้เข้าพัก')}</th><th>${t('Current stay dates', 'วันเข้าพักปัจจุบัน')}</th><th>${t('Status', 'สถานะ')}</th><th>${t('Stay details', 'รายละเอียด')}</th></tr></thead><tbody>${stays.map(stay => `<tr><td>${e(roomNumber(stay))}</td><td>${['confirmed', 'arrival_due'].includes(stay.status) ? `<input class="input" name="guest-${e(stay.id)}" value="${e(stay.roomingStatus === 'confirmed' ? guestName(stay) : '')}" placeholder="${t('Guest name pending', 'รอชื่อผู้เข้าพัก')}">` : e(guestName(stay))}</td><td>${A.date(stay.arrivalDate)} → ${A.date(stay.departureDate)}</td><td>${A.badge(statusLabel(reservationStatus(stay)), statusTone(stay.status))}${stay.roomingStatus === 'name_pending' ? `<div class="table-sub">${t('Name pending', 'รอชื่อ')}</div>` : ''}</td><td>${A.button(t('Open stay', 'เปิดการเข้าพัก'), 'fo-open', { id: stay.id, kind: 'ghost' })}</td></tr>`).join('')}</tbody></table></div><div class="form-error" id="fo-rooming-error" role="alert"></div></form></section><p class="caption">${e(group.notes || '')}</p>`, A.button(t('Save named rooming list', 'บันทึกรายชื่อผู้เข้าพัก'), 'fo-rooming-save', { kind: 'primary', icon: 'save' }), { type: 'fo-group', id, size: 'wide', ...supplied });
  };
  F.saveRoomingList = function () {
    const form = document.getElementById('fo-rooming-form'); if (!form) return;
    const group = A.row('groupBookings', form.dataset.id); if (!group) return;
    const data = new FormData(form); const stays = A.get('reservations').filter(stay => stay.bookingGroupId === group.id && ['confirmed', 'arrival_due'].includes(stay.status)); const updates = []; const errors = [];
    for (const stay of stays) { const name = String(data.get('guest-' + stay.id) || '').trim(); if (!name) continue; if (name.length < 2) errors.push(t('Use at least two characters for the guest in Room ', 'ระบุชื่ออย่างน้อยสองตัวอักษรสำหรับห้อง ') + roomNumber(stay)); else if (name !== stay.guestAlias || stay.roomingStatus !== 'confirmed') updates.push({ stay, name }); }
    if (errors.length) return F.error('fo-rooming-error', errors);
    if (!updates.length) return A.toast(t('No new guest names to save.', 'ไม่มีชื่อใหม่ที่ต้องบันทึก'));
    const success = F.transaction(() => { for (const { stay, name } of updates) A.patch('reservations', stay.id, { guestAlias: name, guestNameConfirmed: true, roomingStatus: 'confirmed', history: F.history(stay, 'Group rooming guest confirmed: ' + name, 'rooming_confirmed') }); A.patch('groupBookings', group.id, { roomingUpdatedAt: A.now(), roomingUpdatedById: actor() }); A.log('Updated group rooming names: ' + group.name, group.id, group.propertyId); });
    if (success) { F.openGroup(group.id); A.toast(t('Named rooming list saved.', 'บันทึกรายชื่อผู้เข้าพักแล้ว')); }
  };

  F.paymentsView = function (predicate) {
    const rows = A.scoped('payments').filter(row => !predicate || predicate(row)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const receipts = A.sum(rows.filter(row => row.type !== 'refund'), 'amount'); const refunds = A.sum(rows.filter(row => row.type === 'refund'), 'amount');
    return `<div class="toolbar"><div><h2>${t('Local payment records', 'บันทึกรับเงินในเครื่อง')}</h2><p class="caption">${t('Opening demo deposits remain visible in each stay. This register shows additional recorded receipts and refunds.', 'เงินมัดจำตั้งต้นแสดงในแต่ละการเข้าพัก หน้านี้แสดงการรับและคืนเงินเพิ่มเติมที่บันทึก')}</p></div><div class="filters">${A.button(t('Export records', 'ส่งออกข้อมูล'), 'fo-payments-export', { icon: 'download' })}${A.button(t('Record payment', 'บันทึกรับเงิน'), 'fo-payment', { kind: 'primary', icon: 'plus' })}</div></div><div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:22px">${A.stat(t('Recorded receipts', 'ยอดรับที่บันทึก'), cash(receipts), t('Local demo records', 'บันทึกตัวอย่างในเครื่อง'), 'wallet')}${A.stat(t('Recorded refunds', 'ยอดคืนที่บันทึก'), cash(refunds), t('Separate receipt trail', 'แสดงรายการคืนแยกกัน'), 'undo')}${A.stat(t('Net receipts', 'ยอดรับสุทธิ'), cash(receipts - refunds), t('Excluded from historical revenue totals', 'ไม่เพิ่มในยอดรายได้ย้อนหลัง'), 'report')}</div>${rows.length ? A.recordsTable('payments', rows.map(row => ({ ...row, amountDisplay: cash(row.amount) })), { columns: [['guestAlias', 'Guest / stay'], ['reference', 'Reference'], ['date', 'Operating date'], ['type', 'Type'], ['method', 'Method'], ['amountDisplay', 'Amount · THB']] }) : A.empty(t('No local receipts yet', 'ยังไม่มีใบรับในเครื่อง'), t('Record a payment from a stay to keep its receipt and balance linked.', 'บันทึกรับเงินจากการเข้าพักเพื่อเชื่อมใบรับและยอดคงเหลือ'), 'wallet')}`;
  };
  F.exportCurrent = function () {
    const q = A.ui.route.q; const view = q.stayView || 'arrivals'; let rows;
    if (view === 'availability') { const start = dateValue(q.foDate); const end = validDate(q.foEnd) ? q.foEnd : day(start, 1); rows = scopeProperties().flatMap(property => F.availableRooms(property.id, start, end, { type: q.foRoomType || '' }).map(room => ({ property: property.name, room: room.number, type: room.type, arrivalDate: start, departureDate: end, currentStatus: room.status, maxOccupancy: room.maxOccupancy }))); }
    else if (view === 'groups') rows = A.scoped('groupBookings').map(group => ({ id: group.id, property: A.scopeName(group.propertyId), name: group.name, reference: group.groupReference, arrivalDate: group.arrivalDate, departureDate: group.departureDate, rooms: group.reservationIds.length, originalQuotedValueTHB: group.quotedRoomValue }));
    else rows = (F.lastVisibleIds || []).map(id => A.row('reservations', id)).filter(Boolean).map(reservation => { const balance = F.balance(reservation); return { id: reservation.id, property: A.scopeName(reservation.propertyId), guest: guestName(reservation), room: roomNumber(reservation), arrivalDate: reservation.arrivalDate, departureDate: reservation.departureDate, nights: reservation.nights, channel: reservation.channel, status: reservationStatus(reservation), roomChargeTHB: balance.charges, paidTHB: balance.paid, balanceDueTHB: balance.due, refundDueTHB: balance.credit }; });
    A.download('ORBIT_' + A.ui.route.scope + '_' + view + '_' + dateValue(q.foDate) + '.csv', A.csv(rows || []), 'text/csv');
  };

  const originalRecordsView = A.recordsView;
  A.recordsView = function (collection, predicate) { if (collection === 'reservations') return F.reservationsView(predicate); if (collection === 'payments') return F.paymentsView(predicate); if (collection === 'groupBookings') return F.groupsView(); return originalRecordsView(collection, predicate); };
  const originalSpecialRecord = A.openSpecialRecord;
  A.openSpecialRecord = function (collection, id, returnTask, context = {}) {
    const supplied = { ...context, ...(returnTask ? { returnTask } : {}) };
    if (collection === 'reservations') { F.openReservation(id, supplied); return true; }
    if (collection === 'payments' && A.row('payments', id)?.reservationId) { F.openPayment(id, supplied); return true; }
    if (collection === 'groupBookings') { F.openGroup(id, supplied); return true; }
    return originalSpecialRecord ? originalSpecialRecord(collection, id, returnTask, context) : false;
  };
  const originalExtraBody = A.recordExtraBody;
  A.recordExtraBody = function (collection, row) {
    let html = originalExtraBody ? originalExtraBody(collection, row) || '' : '';
    if (collection === 'rooms') {
      const stays = A.get('reservations').filter(reservation => reservation.roomId === row.id && active.has(reservation.status) && reservation.departureDate >= A.today()).sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate));
      html += `<section class="detail-section"><h2>${t('Guest stay workflow', 'ขั้นตอนการเข้าพัก')}</h2><p class="caption" style="margin-bottom:12px">${t('Open the linked stay for arrival, payment, room move or departure. Housekeeping state changes do not change the guest reservation.', 'เปิดการเข้าพักที่เชื่อมไว้เพื่อเช็กอิน รับเงิน ย้ายห้อง หรือเช็กเอาต์ การเปลี่ยนสถานะแม่บ้านไม่เปลี่ยนการจองของลูกค้า')}</p>${stays.slice(0, 4).map(reservation => `<button class="related-item" style="width:100%;margin-bottom:8px" data-action="fo-open" data-id="${e(reservation.id)}">${A.icon('bed')}<span>${e(guestName(reservation))}<small style="display:block">${A.date(reservation.arrivalDate)} → ${A.date(reservation.departureDate)}</small></span>${A.badge(statusLabel(reservationStatus(reservation)), statusTone(reservation.status))}${A.icon('chevron')}</button>`).join('') || `<p class="caption">${t('No active stay is linked to this room.', 'ไม่มีการเข้าพักที่ใช้งานเชื่อมกับห้องนี้')}</p>`}</section>`;
    }
    return html;
  };
  A.actionHandlers ||= {};
  const previousDialogBack = A.actionHandlers['dialog-back'];
  A.actionHandlers['dialog-back'] = node => {
    const drawer = A.ui.drawer;
    if (drawer?.returnRecord?.collection === 'reservations') {
      const back = drawer.returnRecord;
      A.ui.drawer = null;
      F.openReservation(back.id, { returnTask: back.returnTask || null, returnRecord: back.returnRecord || null });
      return true;
    }
    return previousDialogBack ? previousDialogBack(node) : false;
  };
  const previousNewRecord = A.actionHandlers['new-record'];
  A.actionHandlers['new-record'] = node => { if (node?.dataset.id === 'reservations') { F.bookingForm(); return true; } if (node?.dataset.id === 'payments') { F.paymentForm(); return true; } if (node?.dataset.id === 'groupBookings') { F.groupForm(); return true; } return previousNewRecord ? previousNewRecord(node) : false; };
  const actions = {
    'fo-open': node => F.openReservation(node.dataset.id),
    'fo-room': node => {
      const reservation = A.row('reservations', node.dataset.id); if (!reservation) return;
      const context = F.returnContexts.get(reservation.id) || {};
      const back = context.returnRecord?.collection === 'rooms' && context.returnRecord.id === reservation.roomId ? context.returnRecord.returnRecord || null : { collection: 'reservations', id: reservation.id, returnTask: context.returnTask || null, returnRecord: context.returnRecord || null };
      A.openRecord('rooms', reservation.roomId, context.returnTask || null, { returnRecord: back });
    },
    'fo-new': node => F.bookingForm(null, { propertyId: node?.dataset.property, arrivalDate: node?.dataset.arrival, departureDate: node?.dataset.departure }),
    'fo-book-room': node => { const room = A.row('rooms', node.dataset.id); F.bookingForm(null, { propertyId: room.propertyId, roomId: room.id, arrivalDate: node.dataset.arrival, departureDate: node.dataset.departure }); },
    'fo-edit': node => F.bookingForm(node.dataset.id),
    'fo-save': () => F.saveReservation(),
    'fo-payment': node => F.paymentForm(node?.dataset.id || null, false),
    'fo-refund': node => F.paymentForm(node?.dataset.id || null, true),
    'fo-payment-select': () => { const form = document.getElementById('fo-payment-select-form'); const data = new FormData(form); F.paymentForm(data.get('reservationId'), data.get('refund') === 'yes'); },
    'fo-payment-save': () => F.savePayment(),
    'fo-payment-open': node => F.openPayment(node.dataset.id),
    'fo-checkin': node => F.checkInForm(node.dataset.id),
    'fo-checkin-save': () => F.saveCheckIn(),
    'fo-checkout': node => F.checkOutForm(node.dataset.id),
    'fo-checkout-save': () => F.saveCheckOut(),
    'fo-cancel': node => F.cancelForm(node.dataset.id),
    'fo-cancel-save': () => F.saveCancellation(),
    'fo-move': node => F.moveRoomForm(node.dataset.id),
    'fo-move-save': () => F.saveRoomMove(),
    'fo-group-new': () => F.groupForm(),
    'fo-group-save': () => F.saveGroup(),
    'fo-group-open': node => F.openGroup(node.dataset.id),
    'fo-rooming-save': () => F.saveRoomingList(),
    'fo-export': () => F.exportCurrent(),
    'fo-payments-export': () => A.download('ORBIT_' + A.ui.route.scope + '_receipt_records.csv', A.csv(A.scoped('payments')), 'text/csv')
  };
  for (const [name, handler] of Object.entries(actions)) A.actionHandlers[name] = node => { handler(node); return true; };
  document.addEventListener('change', event => { const key = event.target?.dataset?.foInput; if (key?.startsWith('booking-')) F.refreshBookingForm(key); if (key?.startsWith('group-')) F.refreshGroupForm(key); });
  document.addEventListener('input', event => { const key = event.target?.dataset?.foInput; if (key === 'booking-rate') F.refreshBookingForm(key); if (key === 'group-rate' || key === 'group-count' || key === 'group-guests') F.refreshGroupForm(key); });
  if (A.seed.registerCatalog && !A.seed.registerCatalog.some(record => record.id === 'groupBookings')) A.seed.registerCatalog.push({ id: 'groupBookings', name: 'Group rooming lists', department: 'rooms' });
})();
