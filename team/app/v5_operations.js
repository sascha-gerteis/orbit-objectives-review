/* ORBIT 5 · reservations, department traces, coordinated work and inspection queues.
   These local demonstration workflows reuse the booking and independent task-review engine. */
(function () {
  'use strict';
  const A = window.Orbit;
  if (!A || A.v5Operations) return;
  const O = A.v5Operations = {}, e = A.e, t = A.t, H = A.actionHandlers ||= {};
  const q = () => A.ui.route?.q || {};
  const day = (date, n) => new Date(Date.parse(date + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  const activeStay = r => ['confirmed', 'arrival_due', 'in_house'].includes(r.status);
  const closedTask = x => ['completed', 'done', 'cancelled'].includes(A.taskStatus(x));
  const actor = () => A.ui.route?.page === 'staff' ? A.person(q().staff) : null;
  const managerLevels = new Set(['group_executive', 'general_manager', 'director', 'department_manager', 'assistant_manager', 'supervisor', 'shared_director', 'shared_manager']);
  const isManager = p => !!p && (managerLevels.has(p.level) || A.get('positions').some(x => x.reportsToPositionId === (p.positionId || p.primaryPositionId)));
  const descendants = p => {
    const positions = A.get('positions'), byParent = new Map(), result = new Set([p.id]), seen = new Set(), stack = [p.positionId || p.primaryPositionId];
    positions.forEach(x => { if (!byParent.has(x.reportsToPositionId)) byParent.set(x.reportsToPositionId, []); byParent.get(x.reportsToPositionId).push(x); });
    while (stack.length) { const id = stack.pop(); if (seen.has(id)) continue; seen.add(id); (byParent.get(id) || []).forEach(x => { result.add(x.personId); stack.push(x.id); }); }
    return result;
  };
  const context = input => {
    const p = input?.personId ? A.person(input.personId) : actor();
    return { scope: input?.scope || p?.propertyId || A.ui.route?.scope || 'group', person: p, manager: isManager(p), team: p ? descendants(p) : new Set() };
  };
  const propertyAllowed = (id, c = context()) => {
    if (c.scope !== 'group' && id !== c.scope) return false;
    if (!c.person) return A.ui.route?.page !== 'staff' || !!A.person(q().staff);
    return A.personAssigned(c.person, id) || c.person.propertyId === id || c.manager && A.get('people').some(p => p.propertyId === id && c.team.has(p.id));
  };
  const canSee = (row, c = context()) => {
    if (!row || !propertyAllowed(row.propertyId, c)) return false;
    if (!c.person) return true;
    if ([row.assigneeId, row.reviewerId, row.coordinatorId, row.ownerId, row.personId].includes(c.person.id)) return true;
    if (c.manager && [row.assigneeId, row.reviewerId, row.coordinatorId, row.ownerId].some(id => c.team.has(id))) return true;
    return (row.taskIds || (row.taskId ? [row.taskId] : [])).some(id => { const task = A.row('tasks', id); return task && ([task.assigneeId, task.reviewerId].includes(c.person.id) || c.manager && c.team.has(task.assigneeId)); });
  };
  const reservationAllowed = c => !c.person || ['rooms', 'management', 'commercial', 'guest'].includes(c.person.departmentCode) || c.person.level === 'group_executive';
  const createAllowed = (propertyId, c = context()) => propertyAllowed(propertyId, c) && (!c.person || c.manager);
  const operationTime = () => A.seed.snapshotAt || A.today() + 'T10:30:00+07:00';
  const overdue = x => !['completed', 'cancelled', 'accepted'].includes(x.status) && Date.parse(x.dueAt || x.dueDate) < Date.parse(operationTime());
  const validDate = d => A.frontOffice?.validDate ? A.frontOffice.validDate(d) : /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(d + 'T12:00:00Z').toISOString().slice(0, 10) === d;
  const label = s => ({ accepted: t('Accepted', 'ตรวจรับแล้ว'), rework: t('Needs correction', 'ต้องแก้ไข'), pending: t('Not started', 'ยังไม่เริ่ม'), overdue: t('Overdue', 'เกินกำหนด'), confirmed: t('Confirmed', 'ยืนยัน'), arrival_due: t('Due to arrive', 'รอเช็กอิน'), in_house: t('In house', 'เข้าพักอยู่'), checked_out: t('Checked out', 'เช็กเอาต์แล้ว'), cancelled: t('Cancelled', 'ยกเลิก'), no_show: t('No show', 'ไม่มาเข้าพัก') })[s] || A.statusLabel(s);
  const tone = s => ({ accepted: 'green', rework: 'amber', overdue: 'red', pending: 'neutral', confirmed: 'blue', arrival_due: 'amber', in_house: 'green' })[s] || A.statusTone(s);
  const badge = s => A.badge(label(s), tone(s));
  const b = (text, action, opts = {}) => A.button(text, action, opts);
  const heading = (title, subtitle, actions = '') => `<header class="ops-heading"><div><h1>${e(title)}</h1><p>${e(subtitle)}</p></div>${actions ? `<div class="ops-actions">${actions}</div>` : ''}</header>`;
  const panel = (title, body, extra = '') => `<section class="ops-panel"><div class="ops-panel-heading"><h2>${e(title)}</h2>${extra}</div>${body}</section>`;
  const metric = (name, value, note = '') => `<div class="ops-metric"><span>${e(name)}</span><strong>${e(value)}</strong>${note ? `<small>${e(note)}</small>` : ''}</div>`;
  const empty = text => `<div class="ops-empty">${A.icon('check')}<p>${e(text)}</p></div>`;
  const input = (key, type, value, aria, extra = '') => `<input class="input" type="${type}" data-filter="${key}" value="${e(value || '')}" aria-label="${e(aria)}" ${extra}>`;
  const select = (key, items, selected, aria) => `<select class="input" data-filter="${key}" aria-label="${e(aria)}">${items.map(([id, text]) => `<option value="${e(id)}" ${id === selected ? 'selected' : ''}>${e(text)}</option>`).join('')}</select>`;
  const pageItems = (rows, count = 8) => {
    const page = Math.min(Math.max(1, Number(q().opsPage) || 1), Math.max(1, Math.ceil(rows.length / count)));
    return { items: rows.slice((page - 1) * count, page * count), html: rows.length > count ? `<div class="ops-pagination"><span>${A.n((page - 1) * count + 1)}–${A.n(Math.min(page * count, rows.length))} / ${A.n(rows.length)}</span><div>${b(t('Previous', 'ก่อนหน้า'), 'v5-ops-page', { id: String(page - 1), attrs: page === 1 ? 'disabled' : '' })}${b(t('Next', 'ถัดไป'), 'v5-ops-page', { id: String(page + 1), attrs: page * count >= rows.length ? 'disabled' : '' })}</div></div>` : '' };
  };
  const tabs = (items, selected) => `<div class="ops-tabs"><div class="ops-tabs-desktop" role="group" aria-label="${t('Reservations views', 'มุมมองการจอง')}">${items.map(([id, text]) => b(text, 'v5-ops-tab', { id, kind: id === selected ? 'primary' : 'secondary', attrs: `aria-pressed="${id === selected}"` })).join('')}</div><div class="ops-tabs-mobile">${select('opsTab', items, selected, t('Reservations view', 'มุมมองการจอง'))}</div></div>`;
  const historyEntry = (type, text, extra = {}) => ({ id: A.uid('OPS-HISTORY'), at: A.now(), operatingDate: A.today(), actorId: actor()?.id || 'owner-preview', actorName: actor() ? A.personName(actor().id) : 'Owner preview', type, text, ...extra });
  const errors = (id, items) => { const el = document.getElementById(id); if (el) el.textContent = items.join(' '); return false; };
  const propertyOptions = (scope, c = context()) => A.properties().filter(p => propertyAllowed(p.id, { ...c, scope: 'group' })).map(p => `<option value="${p.id}" ${p.id === scope ? 'selected' : ''}>${e(p.name)}</option>`).join('');
  const chooseProperty = () => { const c = context(); return A.properties().find(p => p.id === c.scope && propertyAllowed(p.id, c))?.id || A.properties().find(p => propertyAllowed(p.id, c))?.id || ''; };
  const peopleFor = (propertyId, departmentCode = '') => A.get('people').filter(p => p.status !== 'inactive' && p.propertyId === propertyId && (!departmentCode || p.departmentCode === departmentCode));
  const leadFor = (propertyId, departmentCode) => A.person(A.dept(propertyId + '-' + departmentCode)?.managerId) || peopleFor(propertyId, departmentCode).find(isManager) || A.person(A.prop(propertyId)?.generalManagerId);
  const workerFor = (propertyId, code, preference) => peopleFor(propertyId, code).find(p => preference && new RegExp(preference, 'i').test(p.role)) || peopleFor(propertyId, code).find(p => !isManager(p)) || leadFor(propertyId, code);
  const reviewerFor = (propertyId, assigneeId, code) => {
    const eligible = p => p && p.id !== assigneeId && managerLevels.has(p.level) && A.personAssigned(p, propertyId);
    const primary = [leadFor(propertyId, code), A.person(A.person(assigneeId)?.managerId), A.person(A.prop(propertyId)?.generalManagerId)].find(eligible);
    return primary || peopleFor(propertyId).find(p => isManager(p) && eligible(p));
  };
  O.context = context; O.canSee = canSee; O.isManager = isManager; O.descendants = descendants;

  // Occupancy, cleaning, maintenance and inspection are independent facts.
  O.roomFacets = room => ({
    occupancy: room.occupancyStatus || (room.status === 'occupied' ? 'occupied' : 'vacant'),
    cleaning: room.housekeepingStatus || ({ ready: 'inspected', inspection: 'awaiting_inspection', cleaning: 'cleaning', dirty: 'dirty' })[room.status] || 'not_recorded',
    maintenance: room.operationalStatus || (room.status === 'out_of_order' ? 'out_of_order' : 'available'),
    inspection: room.housekeepingStatus === 'inspected' && room.lastInspectedAt ? 'accepted' : room.housekeepingStatus === 'awaiting_inspection' || room.status === 'inspection' ? 'pending' : room.lastInspectionOutcome === 'reinspection_required' ? 'rework' : 'not_current'
  });
  O.reservationMetrics = (scope, date = A.today()) => {
    const stays = A.scoped('reservations', scope), active = stays.filter(activeStay), rooms = A.scoped('rooms', scope);
    const arrivals = active.filter(r => r.arrivalDate === date && r.status !== 'in_house');
    const departures = active.filter(r => r.departureDate === date);
    const dueStays = active.filter(r => r.status === 'in_house' || r.arrivalDate === date);
    const occupied = rooms.filter(r => O.roomFacets(r).occupancy === 'occupied').length;
    const dateRooms = new Set(active.filter(r => r.arrivalDate <= date && r.departureDate > date).map(r => r.roomId));
    const held = rooms.filter(r => O.roomFacets(r).maintenance === 'out_of_order').length;
    return { stays, active, rooms, arrivals, departures, occupied, roomsOnBooks: dateRooms.size, held, balanceDue: A.sum(dueStays, r => A.frontOffice.balance(r).due), occupancy: rooms.length ? occupied / rooms.length * 100 : 0 };
  };
  const tracesFor = c => A.scoped('reservationTraces', c.scope).filter(x => canSee(x, c));
  const reservationName = r => r?.guestAlias || r?.guestName || r?.name || r?.id || '—';
  const dateSelected = () => validDate(q().opsDate) ? q().opsDate : A.today();
  const reservationCards = rows => rows.map(r => `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(reservationName(r))}</strong><small>${e(A.scopeName(r.propertyId))} · ${t('Room', 'ห้อง')} ${e(A.row('rooms', r.roomId)?.number || r.roomNumber || '—')}</small></div>${badge(r.status)}</div><dl class="ops-inline-facts"><div><dt>${t('Stay', 'เข้าพัก')}</dt><dd>${A.date(r.arrivalDate)} – ${A.date(r.departureDate)}</dd></div><div><dt>${t('Channel', 'ช่องทาง')}</dt><dd>${e(r.channel || '—')}</dd></div><div><dt>${t('Room balance', 'ค้างค่าห้อง')}</dt><dd>${A.money(A.frontOffice.balance(r).due)}</dd></div></dl>${b(t('Open stay', 'เปิดการเข้าพัก'), 'v5-stay-open', { id: r.id })}</article>`).join('');
  const traceCards = rows => rows.map(x => `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(x.title)}</strong><small>${e(A.deptName(x.departmentId))} · ${e(A.scopeName(x.propertyId))}</small></div>${badge(overdue(x) ? 'overdue' : x.status)}</div><p>${e(reservationName(A.row('reservations', x.reservationId)))}</p><div class="ops-record-foot"><span>${e(A.personName(x.assigneeId))}<small>${t('Due', 'กำหนด')} ${A.date(x.dueAt)} · ${A.time(x.dueAt)} ICT</small></span>${b(t('Open trace', 'เปิดงานติดตาม'), 'v5-trace-open', { id: x.id })}</div></article>`).join('');
  const compLabel = s => ({ pending: t('Awaiting approval', 'รออนุมัติ'), approved: t('Approved COMP', 'อนุมัติอภินันทนาการ'), rejected: t('Rejected', 'ไม่อนุมัติ') })[s] || label(s);
  const compBadge = s => A.badge(compLabel(s), s === 'approved' ? 'green' : s === 'rejected' ? 'neutral' : 'amber');
  O.complimentarySnapshot = reservation => ({ propertyId: reservation.propertyId, guestAlias: String(reservation.guestAlias || reservation.guestName || '').trim(), guestCount: Number(reservation.guestCount), arrivalDate: reservation.arrivalDate, departureDate: reservation.departureDate, roomId: reservation.roomId, nightlyRate: Number(reservation.nightlyRate), totalRoomValue: A.frontOffice.balance(reservation).charges, nights: A.frontOffice.nightsBetween(reservation.arrivalDate, reservation.departureDate), ratePlan: reservation.ratePlan || 'Flexible', channel: reservation.channel, channelReference: reservation.channelReference || (reservation.isDemo ? reservation.sourceRecordId || '' : '') });
  O.complimentaryApprovers = (propertyId, requesterId) => {
    const ids = new Set([A.prop(propertyId)?.generalManagerId, A.dept(propertyId + '-rooms')?.managerId]);
    return A.get('people').filter(p => ids.has(p.id) && p.id !== requesterId && p.status !== 'inactive' && managerLevels.has(p.level) && A.personAssigned(p, propertyId));
  };
  O.canSeeComplimentary = (record, c = context()) => !!record && propertyAllowed(record.propertyId, c) && (!c.person || [record.requesterId, record.approverId].includes(c.person.id) || reservationAllowed(c));
  O.canReviewComplimentary = (record, c = context()) => !!record && record.status === 'pending' && O.canSeeComplimentary(record, c) && record.requesterId !== record.approverId && O.complimentaryApprovers(record.propertyId, record.requesterId).some(p => p.id === record.approverId) && (!c.person || c.person.id === record.approverId);
  const complimentaryRows = c => A.scoped('complimentaryRequests', c.scope).filter(x => O.canSeeComplimentary(x, c));
  const complimentaryCards = rows => rows.map(x => `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(reservationName(A.row('reservations', x.reservationId)))}</strong><small>${e(A.scopeName(x.propertyId))} · ${A.date(x.snapshot?.arrivalDate)} – ${A.date(x.snapshot?.departureDate)}</small></div>${compBadge(x.status)}</div><dl class="ops-inline-facts"><div><dt>${t('Room-charge waiver', 'ยกเว้นค่าห้อง')}</dt><dd>${A.money(x.amountToWaive)} ${t('to', 'เหลือ')} ฿0</dd></div><div><dt>${t('Named approver', 'ผู้อนุมัติที่ระบุ')}</dt><dd>${e(A.personName(x.approverId))}</dd></div></dl><p>${e(x.reason)}</p>${b(t('Open approval', 'เปิดรายการอนุมัติ'), 'v5-comp-open', { id: x.id })}</article>`).join('');
  O.complimentaryQueue = c => {
    const all = complimentaryRows(c), state = ['pending', 'approved', 'rejected', 'all'].includes(q().opsState) ? q().opsState : 'pending', rows = all.filter(x => state === 'all' || x.status === state).sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt))), pg = pageItems(rows);
    return `<div class="ops-filterbar">${select('opsState', [['pending', t('Awaiting approval', 'รออนุมัติ')], ['approved', t('Approved', 'อนุมัติแล้ว')], ['rejected', t('Rejected', 'ไม่อนุมัติ')], ['all', t('All requests', 'คำขอทั้งหมด')]], state, t('Complimentary request status', 'สถานะคำขออภินันทนาการ'))}${b(t('Request complimentary stay', 'ขอห้องอภินันทนาการ'), 'v5-comp-new', { kind: 'primary', icon: 'plus' })}</div><p class="ops-note">${t('Approval waives the room charge for the named guest and stay dates. Existing payments must be refunded through the receipt workflow first. No payment or historical revenue posting is made here.', 'อนุมัติยกเว้นค่าห้องเฉพาะแขกและวันที่ระบุ ต้องบันทึกคืนเงินที่รับแล้วก่อน ขั้นตอนนี้ไม่โอนเงินหรือบันทึกรายได้ย้อนหลัง')}</p><div class="ops-record-grid">${complimentaryCards(pg.items) || empty(t('No complimentary requests in this selection.', 'ไม่มีคำขออภินันทนาการในรายการนี้'))}</div>${pg.html}`;
  };
  const bars = (rows, series) => { const max = Math.max(1, ...rows.flatMap(r => series.map(s => r[s.key]))); return `<div class="ops-bars" role="img" aria-label="${e(t('Arrivals and departures by date', 'จำนวนเข้าพักและออกตามวัน'))}">${rows.map(r => `<div class="ops-bar-day"><div class="ops-bar-pair">${series.map(s => `<div class="ops-bar-slot"><strong>${r[s.key]}</strong><i style="height:${Math.max(3, r[s.key] / max * 88)}px;background:${s.color}"></i></div>`).join('')}</div><span>${A.date(r.date, { day: 'numeric', month: 'short' })}</span></div>`).join('')}</div><div class="ops-legend">${series.map(s => `<span><i style="background:${s.color}"></i>${e(s.label)}</span>`).join('')}</div>`; };

  A.v5ReservationsView = inputContext => {
    const c = context(inputContext); if (!reservationAllowed(c)) return empty(t('Reservations are outside this role’s work area.', 'การจองอยู่นอกพื้นที่งานของบทบาทนี้'));
    const date = dateSelected(), m = O.reservationMetrics(c.scope, date), tab = ['overview', 'bookings', 'traces', 'groups', 'readiness'].includes(q().opsTab) ? q().opsTab : 'overview';
    const traceRows = tracesFor(c), pendingTraces = traceRows.filter(x => !['completed', 'cancelled'].includes(x.status));
    const actions = b(t('New booking', 'สร้างการจอง'), 'v5-stay-new', { kind: 'primary', icon: 'plus' }) + b(t('Hotel terms', 'คำศัพท์โรงแรม'), 'v5-terms', { icon: 'info' });
    const top = heading(t('Reservations', 'การจองห้องพัก'), t('Bookings, room readiness and the handovers behind every arrival.', 'การจอง ความพร้อมห้อง และการส่งมอบก่อนแขกมาถึง'), actions) + tabs([['overview', t('Summary', 'สรุป')], ['bookings', t('Bookings', 'รายการจอง')], ['traces', t('Handover & approvals', 'ส่งมอบและอนุมัติ')], ['groups', t('Group bookings', 'กรุ๊ป')], ['readiness', t('Room readiness', 'ความพร้อมห้อง')]], tab);
    let body = '';
    if (tab === 'overview') {
      const chart = Array.from({ length: 7 }, (_, i) => { const d = day(date, i); return { date: d, arrivals: m.active.filter(r => r.arrivalDate === d).length, departures: m.active.filter(r => r.departureDate === d).length }; });
      const imminent = pendingTraces.sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt))).slice(0, 3);
      body = `<div class="ops-datebar"><label>${t('Planning date', 'วันที่วางแผน')}${input('opsDate', 'date', date, t('Planning date', 'วันที่วางแผน'))}</label><span>${t('Operating date', 'วันที่ดำเนินงาน')}: ${A.date(A.today())}</span></div><div class="ops-metrics">${metric(t('Arrivals to check in', 'รอเช็กอิน'), A.n(m.arrivals.length), A.date(date))}${metric(t('Departures scheduled', 'กำหนดเช็กเอาต์'), A.n(m.departures.length), A.date(date))}${metric(t('Occupied now', 'ห้องที่มีแขกขณะนี้'), A.pct(m.occupancy), `${m.occupied} / ${m.rooms.length} ${t('physical rooms', 'ห้องทั้งหมด')}`)}${metric(t('Arrival / in-house balance', 'ยอดค้างเข้าพัก'), A.money(m.balanceDue, true), t('Room charges · local folios', 'ค่าห้อง · รายการในเครื่อง'))}</div><div class="ops-grid-two">${panel(t('Next 7 days', '7 วันข้างหน้า'), bars(chart, [{ key: 'arrivals', label: t('Arrivals booked', 'จองเข้าพัก'), color: '#267567' }, { key: 'departures', label: t('Departures booked', 'กำหนดออก'), color: '#d89c4a' }]) + `<p class="ops-note">${t('Counts follow stay dates. This is the booking schedule, not historical booking pickup.', 'นับตามวันที่เข้าพัก เป็นตารางจอง ไม่ใช่อัตราการจองที่เพิ่มย้อนหลัง')}</p>`)}${panel(t('Handover priorities', 'งานส่งมอบที่ต้องทำ'), imminent.length ? `<div class="ops-stack">${traceCards(imminent)}</div>` : empty(t('No pending department traces.', 'ไม่มีงานติดตามค้าง')), b(t('All traces', 'งานติดตามทั้งหมด'), 'v5-ops-tab', { id: 'traces' }))}</div>${panel(t('Today’s room readiness', 'ความพร้อมห้องวันนี้'), `<div class="ops-readiness-summary">${[['ready', t('Ready', 'พร้อม')], ['dirty', t('Needs cleaning', 'ต้องทำความสะอาด')], ['cleaning', t('Being cleaned', 'กำลังทำความสะอาด')], ['inspection', t('Awaiting inspection', 'รอตรวจ')], ['out_of_order', t('Maintenance hold', 'ระงับใช้งาน')]].map(([s, name]) => `<div><span>${e(name)}</span><strong>${m.rooms.filter(r => r.status === s).length}</strong></div>`).join('')}</div>`, b(t('Inspect room states', 'ดูสถานะห้อง'), 'v5-ops-tab', { id: 'readiness' }))}`;
    } else if (tab === 'bookings') {
      const state = q().opsState || 'date', search = (q().opsSearch || '').trim().toLowerCase();
      const rows = m.stays.filter(r => (state === 'all' || state === 'date' && (r.arrivalDate === date || r.departureDate === date || activeStay(r) && r.arrivalDate < date && r.departureDate > date) || r.status === state) && (!search || [reservationName(r), r.id, r.roomNumber, r.channel].join(' ').toLowerCase().includes(search))).sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate) || a.id.localeCompare(b.id));
      const pg = pageItems(rows);
      body = `<div class="ops-filterbar">${input('opsDate', 'date', date, t('Stay date', 'วันที่เข้าพัก'))}${select('opsState', [['date', t('On selected date', 'ตามวันที่เลือก')], ['all', t('All bookings', 'การจองทั้งหมด')], ['confirmed', t('Confirmed', 'ยืนยันแล้ว')], ['arrival_due', t('Arrival due', 'รอเข้าพัก')], ['in_house', t('In house', 'เข้าพักอยู่')], ['checked_out', t('Checked out', 'เช็กเอาต์แล้ว')], ['cancelled', t('Cancelled', 'ยกเลิก')]], state, t('Booking status', 'สถานะจอง'))}${input('opsSearch', 'search', q().opsSearch, t('Search guest, reference or channel', 'ค้นหาแขก อ้างอิง หรือช่องทาง'), `placeholder="${t('Search bookings', 'ค้นหาการจอง')}"`)}</div><p class="ops-note">${A.n(rows.length)} ${t('matching stays', 'รายการเข้าพัก')}</p><div class="ops-record-grid">${reservationCards(pg.items) || empty(t('No stays match these filters.', 'ไม่มีการเข้าพักตามตัวกรอง'))}</div>${pg.html}`;
    } else if (tab === 'traces') {
      const state = q().opsState || 'active', rows = traceRows.filter(x => state === 'all' || state === 'active' && !['completed', 'cancelled'].includes(x.status) || state === 'overdue' && overdue(x) || x.status === state).sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt))), pg = pageItems(rows);
      body = `<div class="ops-filterbar">${select('opsState', [['active', t('Active traces', 'งานติดตามค้าง')], ['overdue', t('Overdue', 'เกินกำหนด')], ['open', t('To do', 'รอทำ')], ['in_progress', t('In progress', 'กำลังทำ')], ['completed', t('Completed', 'เสร็จแล้ว')], ['all', t('All', 'ทั้งหมด')]], state, t('Trace status', 'สถานะติดตาม'))}${b(t('New department trace', 'สร้างงานติดตามแผนก'), 'v5-trace-new', { kind: 'primary', icon: 'plus' })}</div><p class="ops-note">${t('Every trace names the stay, receiving department, responsible person and due time.', 'ทุกงานติดตามระบุการเข้าพัก แผนก ผู้รับผิดชอบ และกำหนดเวลา')}</p><div class="ops-record-grid">${traceCards(pg.items) || empty(t('No traces in this selection.', 'ไม่มีงานติดตามในรายการนี้'))}</div>${pg.html}`;
      const traceView = q().opsTraceView === 'complimentary' ? 'complimentary' : 'traces';
      if (traceView === 'complimentary') body = O.complimentaryQueue(c);
      body = `<div class="ops-filterbar">${select('opsTraceView', [['traces', t('Department traces', 'งานติดตามแผนก')], ['complimentary', t('Complimentary approvals', 'อนุมัติห้องอภินันทนาการ')]], traceView, t('Choose handover or approval queue', 'เลือกงานส่งมอบหรืออนุมัติ'))}</div>` + body;
    } else if (tab === 'groups') {
      const groups = A.scoped('groupBookings', c.scope), pg = pageItems(groups);
      body = `<div class="ops-actions">${b(t('Plan group booking', 'วางแผนจองกรุ๊ป'), 'fo-group-new', { kind: 'primary', icon: 'plus' })}</div><p class="ops-note">${t('Drafts do not hold rooms. Open a draft to check capacity and confirm its rooming list.', 'ฉบับร่างไม่กันห้อง เปิดเพื่อตรวจห้องว่างและยืนยันรายชื่อห้อง')}</p><div class="ops-record-grid">${pg.items.map(g => `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(g.name)}</strong><small>${e(A.scopeName(g.propertyId))} · ${e(g.groupReference || g.id)}</small></div>${badge(g.status)}</div><p>${A.date(g.arrivalDate)} – ${A.date(g.departureDate)} · ${g.requestedRooms || g.roomCount || g.reservationIds?.length || 0} ${t('rooms', 'ห้อง')}</p>${b(t('Open rooming list', 'เปิดรายชื่อห้อง'), 'fo-group-open', { id: g.id })}</article>`).join('') || empty(t('No group bookings yet. Create a draft to begin.', 'ยังไม่มีการจองกรุ๊ป สร้างฉบับร่างเพื่อเริ่ม'))}</div>${pg.html}`;
    } else {
      const search = (q().opsSearch || '').toLowerCase(), rows = m.rooms.filter(r => !search || [r.number, r.type, r.status].join(' ').toLowerCase().includes(search)), pg = pageItems(rows, 10);
      body = `<div class="ops-filterbar">${input('opsSearch', 'search', q().opsSearch, t('Find room number, type or state', 'ค้นหาห้อง ประเภท หรือสถานะ'), `placeholder="${t('Find a room', 'ค้นหาห้อง')}"`)}</div><p class="ops-note">${t('Vacant does not mean clean, inspected or available for sale. COMP is a reservation rate classification.', 'ห้องว่างไม่ได้แปลว่าสะอาด ตรวจแล้ว หรือขายได้ COMP เป็นประเภทอัตราการจอง')}</p><div class="ops-record-grid">${pg.items.map(r => { const f = O.roomFacets(r); return `<article class="ops-record"><div class="ops-record-top"><div><strong>${t('Room', 'ห้อง')} ${e(r.number)}</strong><small>${e(A.scopeName(r.propertyId))} · ${e(r.type)}</small></div>${A.badge(A.roomStatus(r.status), r.status === 'ready' ? 'green' : r.status === 'out_of_order' ? 'red' : 'neutral')}</div><dl class="ops-room-facets">${[[t('Occupancy', 'การเข้าพัก'), f.occupancy], [t('Cleaning', 'ความสะอาด'), f.cleaning], [t('Maintenance', 'ซ่อมบำรุง'), f.maintenance], [t('Inspection', 'การตรวจ'), f.inspection]].map(([name, value]) => `<div><dt>${e(name)}</dt><dd>${e(label(value))}</dd></div>`).join('')}</dl>${b(t('Open room', 'เปิดห้อง'), 'v5-room-open', { id: r.id })}</article>`; }).join('')}</div>${pg.html}`;
    }
    return `<div class="ops-workspace">${top}${body}</div>`;
  };

  O.caseTemplates = {
    blogger: { name: 'Blogger / influencer visit', nameTh: 'ต้อนรับบล็อกเกอร์', owner: 'commercial', tasks: [
      ['commercial', 'Confirm visit brief and deliverables', 'Agree dates, the content brief, usage permission and the promised deliverables. Record the agreed arrangement before other departments commit service.', 'marketing', []],
      ['rooms', 'Verify the stay and approved room arrangement', 'Verify the reservation reference, room category and any approved complimentary arrangement. Confirm arrival time and the named contact. Do not change the room rate without the recorded authorization.', 'reservation', [0]],
      ['housekeeping', 'Prepare and inspect the guest room', 'Confirm arrival time with reservations, verify cleaning and amenities, then request an independent inspection. Report unresolved room defects before arrival.', 'room attendant', [1]],
      ['food', 'Confirm dining itinerary and dietary needs', 'Confirm the dining time, outlet, headcount and dietary requirements against the visit brief. Record the agreed meal arrangement and service contact.', 'restaurant|service', [0]],
      ['guest', 'Coordinate welcome and department handover', 'Check the reservation, room inspection and dining confirmation. Brief the duty team on the itinerary and agreed contact. Escalate any missing confirmation.', 'guest relations', [1, 2, 3]],
      ['commercial', 'Record coverage and close the visit review', 'Record the delivered content links and agreed observations. Confirm which promised items were delivered and create a follow-up for anything outstanding.', 'marketing', [4]]
    ] },
    group: { name: 'Group arrival', nameTh: 'ต้อนรับกรุ๊ป', owner: 'rooms', tasks: [
      ['rooms', 'Validate group rooming list', 'Check named guests, room allocation, arrival time and special requests against the confirmed group booking. Resolve duplicate or missing rooming details.', 'reservation', []],
      ['finance', 'Verify deposit and billing instructions', 'Match the recorded deposit reference and the agreed billing split to the group reservation. Record unresolved balances for front office.', 'receivable|account', [0]],
      ['housekeeping', 'Inspect group room readiness', 'Check the allocated rooms against the arrival list and coordinate the room sequence. Record defects and request supervisor acceptance.', 'supervisor|room attendant', [0]],
      ['food', 'Confirm group meal and service timing', 'Confirm covers, dining time and dietary requirements with the group coordinator. Record the receiving outlet and service contact.', 'restaurant|service', [0]],
      ['guest', 'Complete arrival briefing', 'Bring room readiness, billing instructions and meal confirmations into the arrival briefing. Name the person responsible for the group welcome.', 'guest relations', [1, 2, 3]]
    ] },
    wedding: { name: 'Wedding / event handover', nameTh: 'ส่งมอบงานแต่งและอีเวนต์', owner: 'guest', tasks: [
      ['commercial', 'Confirm event agreement and final headcount', 'Review the confirmed event agreement, final headcount, event timing and exclusions. Record the client confirmation already received.', 'sales', []],
      ['food', 'Inspect banquet plan and dietary requests', 'Match the banquet plan to the confirmed headcount and dietary needs. Verify service sequence and named outlet responsibilities.', 'banquet|restaurant', [0]],
      ['engineering', 'Inspect AV and venue readiness', 'Check the AV plan, electrical readiness and venue equipment against the confirmed event plan. Record test results and unresolved issues.', 'technician', [0]],
      ['security', 'Confirm arrival and public-area routing', 'Review arrival routing, loading access and the public-area coverage plan. Coordinate any accessibility needs with the event owner.', 'officer', [0]],
      ['guest', 'Accept final event handover', 'Verify the banquet, venue and arrival checks. Record the final briefing and ownership before accepting the department handover.', 'event', [1, 2, 3]]
    ] },
    complaint: { name: 'Guest complaint recovery', nameTh: 'แก้ไขข้อร้องเรียนแขก', owner: 'guest', tasks: [
      ['guest', 'Confirm guest concern and recovery owner', 'Record the reported issue in the guest’s own context, the requested response time and the named owner. Confirm what the guest has already been told.', 'guest relations', []],
      ['rooms', 'Verify stay details and service commitment', 'Verify the affected stay and coordinate the agreed service response. Record any promised follow-up and avoid duplicate guest contacts.', 'front desk', [0]],
      ['housekeeping', 'Inspect the reported service concern', 'Inspect the reported concern in the agreed location and respect guest access permission. Record the actual findings and corrective action.', 'supervisor|room attendant', [0]],
      ['guest', 'Confirm recovery outcome with the guest', 'Confirm the recorded corrective work and the guest’s response. Record unresolved concerns or the agreed closure; do not assume satisfaction.', 'guest relations', [1, 2]]
    ] },
    maintenance: { name: 'Maintenance and room return', nameTh: 'ซ่อมบำรุงและคืนห้อง', owner: 'engineering', tasks: [
      ['engineering', 'Assess defect and confirm safe work scope', 'Inspect the reported defect, confirm the approved work scope and any room operating hold. Record the isolation and access arrangement.', 'technician', []],
      ['engineering', 'Record repair checks and independent review', 'Complete the agreed work and record the checks and readings. Seek independent acceptance before housekeeping is asked to restore the area.', 'technician', [0]],
      ['housekeeping', 'Inspect and restore the repaired area', 'Confirm engineering clearance, restore the area and inspect the result. Record remaining defects and seek supervisor acceptance.', 'room attendant', [1]],
      ['rooms', 'Verify final room-release conditions', 'Verify accepted engineering and housekeeping records. Open the room record and use its separate release workflow only if all checks and operating holds allow it.', 'front desk', [2]]
    ] }
  };
  O.inspectionTemplates = {
    housekeeping: { name: 'Room quality inspection', nameTh: 'ตรวจคุณภาพห้อง', department: 'housekeeping', steps: ['Confirm room access and guest privacy', 'Inspect linen, bathroom, amenities and surfaces', 'Test lights, air conditioning and room equipment', 'Record defects or a clear pass result', 'Request independent supervisor review'] },
    engineering: { name: 'Engineering inspection', nameTh: 'ตรวจวิศวกรรม', department: 'engineering', steps: ['Confirm the asset and safe inspection scope', 'Inspect condition and record measured readings', 'Check previous defects and preventive schedule', 'Record findings and corrective work required', 'Request independent engineering review'] },
    sales: { name: 'Sales / event inspection', nameTh: 'ตรวจงานขายและอีเวนต์', department: 'commercial', steps: ['Check agreed client brief and promised deliverables', 'Inspect room or venue suitability against the brief', 'Verify rate, inclusions and billing instructions', 'Record gaps and responsible departments', 'Request independent commercial review'] },
    food: { name: 'F&B service inspection', nameTh: 'ตรวจบริการอาหาร', department: 'food', steps: ['Confirm service period and outlet scope', 'Check service presentation and labelled allergens', 'Record any relevant temperature or condition checks', 'Record stock or service exceptions', 'Request independent F&B supervisor review'] },
    security: { name: 'Public-area inspection', nameTh: 'ตรวจพื้นที่ส่วนกลาง', department: 'security', steps: ['Confirm approved public-area route', 'Check access paths and visible hazards', 'Review reported incidents and unresolved actions', 'Record findings without guest-room imagery', 'Request independent security review'] }
  };
  const makeTask = (id, propertyId, code, title, description, assignee, reviewer, dueAt, opts = {}) => ({
    id, number: id, propertyId, departmentId: propertyId + '-' + code, departmentCode: code, title, description,
    type: opts.type || 'coordinated_work', category: opts.category || 'Department handover', location: opts.location || 'Hotel operations',
    assigneeId: assignee.id, ownerId: assignee.id, reviewerId: reviewer.id, responsibleManagerId: reviewer.id,
    requesterId: opts.requesterId || actor()?.id || 'owner-preview', priority: opts.priority || 'medium', status: 'open', stage: 'open', progress: 0,
    dueAt, dueDate: dueAt.slice(0, 10), createdAt: A.now(), estimateMinutes: 30,
    checklist: (opts.steps || ['Confirm the brief and prerequisites', 'Complete the department work', 'Record findings and evidence', 'Request independent review']).map((text, i) => ({ id: id + '-STEP-' + (i + 1), text, required: true, done: false })),
    acceptanceCriteria: ['Every required check is recorded', 'Unresolved issues are escalated with an owner', 'The named independent reviewer accepts the recorded result'],
    evidenceRequired: ['work_log'], evidence: [], comments: [], blockers: [], dependencies: opts.dependencies || [], relatedRecords: opts.relatedRecords || [],
    history: [], acceptance: { required: true, status: 'not_submitted', reviewerId: reviewer.id }, isDemo: true, sourceId: 'LOCAL-OPS-' + id, ...opts.extra
  });
  O.caseState = row => {
    const tasks = (row.taskIds || []).map(id => A.row('tasks', id)).filter(Boolean);
    if (tasks.length && tasks.every(x => ['completed', 'done'].includes(A.taskStatus(x)) && x.qualityAccepted === true)) return 'accepted';
    if (tasks.some(x => x.status === 'blocked')) return 'blocked';
    if (tasks.some(x => x.acceptance?.status === 'changes_requested')) return 'rework';
    if (tasks.some(x => x.status === 'review')) return 'review';
    if (tasks.some(x => x.status === 'in_progress' || x.status === 'completed')) return 'in_progress';
    return 'open';
  };
  O.inspectionState = row => { const x = A.row('tasks', row.taskId); return !x ? 'pending' : x.status === 'completed' && x.qualityAccepted === true && x.reviewerId !== x.assigneeId ? 'accepted' : x.acceptance?.status === 'changes_requested' ? 'rework' : x.status; };
  O.createCase = values => {
    const c = context(), template = O.caseTemplates[values.template], propertyId = String(values.propertyId || ''), title = String(values.title || '').trim(), brief = String(values.brief || '').trim(), dueAt = String(values.dueAt || ''), owner = A.person(values.coordinatorId), reservation = values.reservationId ? A.row('reservations', values.reservationId) : null;
    const problems = [];
    if (!template || !createAllowed(propertyId, c)) problems.push(t('Choose a hotel and workflow available to this manager.', 'เลือกโรงแรมและขั้นตอนที่ผู้จัดการเข้าถึงได้'));
    if (title.length < 5 || brief.length < 20) problems.push(t('Enter a title and a useful brief of at least 20 characters.', 'ระบุชื่อและรายละเอียดอย่างน้อย 20 ตัวอักษร'));
    if (!Number.isFinite(Date.parse(dueAt)) || dueAt.slice(0, 10) < A.today()) problems.push(t('Choose a valid due date from the operating date onward.', 'เลือกกำหนดตั้งแต่วันที่ดำเนินงานเป็นต้นไป'));
    if (!owner || !isManager(owner) || !A.personAssigned(owner, propertyId)) problems.push(t('Choose a coordinator assigned to this hotel.', 'เลือกผู้ประสานงานประจำโรงแรมนี้'));
    if (values.reservationId && (!reservation || reservation.propertyId !== propertyId)) problems.push(t('The linked stay must belong to the same hotel.', 'รายการเข้าพักต้องเป็นโรงแรมเดียวกัน'));
    if (problems.length) return { ok: false, errors: problems };
    const id = A.uid('CASE'), dueMillis = Date.parse(dueAt), tasks = [];
    for (let i = 0; i < template.tasks.length; i++) {
      const [code, taskTitle, description, preference, depends] = template.tasks[i], assignee = workerFor(propertyId, code, preference), reviewer = reviewerFor(propertyId, assignee?.id, code);
      if (!assignee || !reviewer) return { ok: false, errors: [t('Every department needs an assigned person and independent reviewer.', 'ทุกแผนกต้องมีผู้รับผิดชอบและผู้ตรวจคนละคน')] };
      const task = makeTask(id + '-TASK-' + (i + 1), propertyId, code, taskTitle + ' · ' + title, description + '\n\n' + brief, assignee, reviewer, new Date(dueMillis).toISOString(), {
        location: values.location || title, requesterId: c.person?.id || 'owner-preview', dependencies: depends.map(n => ({ type: 'task', id: id + '-TASK-' + (n + 1), blocking: true })),
        relatedRecords: [{ type: 'coordinationCases', id, label: title }, ...(reservation ? [{ type: 'reservations', id: reservation.id, label: 'Linked stay' }] : [])], extra: { coordinationCaseId: id }
      }); tasks.push(task);
    }
    const record = { id, propertyId, title, brief, template: values.template, coordinatorId: owner.id, dueAt, location: values.location || title, reservationId: reservation?.id || null, taskIds: tasks.map(x => x.id), createdAt: A.now(), history: [historyEntry('created', 'Coordinated workflow created with assigned department work and independent reviewers.')], isDemo: true, sourceId: 'LOCAL-CASE-' + id };
    const ok = A.atomic(() => { A.add('coordinationCases', record); tasks.forEach(x => { x.history.push(historyEntry('created', 'Assigned from the coordinated workflow.')); A.add('tasks', x); }); A.log('Created coordinated workflow: ' + title, id, propertyId); });
    return { ok, id, record, tasks, errors: ok ? [] : [t('The workflow could not be saved.', 'ไม่สามารถบันทึกขั้นตอน')] };
  };
  O.createInspection = values => {
    const c = context(), template = O.inspectionTemplates[values.template], propertyId = String(values.propertyId || ''), location = String(values.location || '').trim(), assignee = A.person(values.assigneeId), reviewer = A.person(values.reviewerId), room = values.roomId ? A.row('rooms', values.roomId) : null, dueAt = String(values.dueAt || ''), problems = [];
    if (!template || !createAllowed(propertyId, c)) problems.push(t('Choose an inspection and hotel available to this manager.', 'เลือกการตรวจและโรงแรมที่ผู้จัดการเข้าถึงได้'));
    if (location.length < 3) problems.push(t('Name the room, asset or service area to inspect.', 'ระบุห้อง อุปกรณ์ หรือพื้นที่ที่จะตรวจ'));
    if (!assignee || !A.personAssigned(assignee, propertyId) || assignee.departmentCode !== template?.department) problems.push(t('Choose an inspector from the relevant department.', 'เลือกผู้ตรวจจากแผนกที่เกี่ยวข้อง'));
    if (!reviewer || reviewer.id === assignee?.id || !managerLevels.has(reviewer.level) || !A.personAssigned(reviewer, propertyId)) problems.push(t('Choose a separate supervisor to accept the inspection.', 'เลือกหัวหน้าอีกคนเพื่อตรวจรับผล'));
    if (c.person && !c.team.has(assignee?.id)) problems.push(t('Assign the inspection within your reporting team.', 'มอบหมายภายในทีมที่คุณดูแล'));
    if (!Number.isFinite(Date.parse(dueAt)) || dueAt.slice(0, 10) < A.today()) problems.push(t('Choose a valid due date.', 'เลือกกำหนดวันที่ถูกต้อง'));
    if (values.roomId && (!room || room.propertyId !== propertyId)) problems.push(t('The linked room must belong to this hotel.', 'ห้องที่เชื่อมต้องเป็นโรงแรมนี้'));
    if (problems.length) return { ok: false, errors: problems };
    const id = A.uid('INSPECT'), taskId = id + '-WORK', name = template.name + ' · ' + location;
    const record = { id, propertyId, title: name, template: values.template, departmentCode: template.department, departmentId: propertyId + '-' + template.department, assigneeId: assignee.id, reviewerId: reviewer.id, location, roomId: room?.id || null, dueAt, taskId, createdAt: A.now(), isDemo: true, sourceId: 'LOCAL-INSPECTION-' + id };
    const task = makeTask(taskId, propertyId, template.department, name, 'Inspect the stated scope and record each required checkpoint. Record observations and any defects in the result note. Completion is submitted to the named independent reviewer; it does not automatically release a room or operating hold.', assignee, reviewer, dueAt, { type: 'quality_inspection', category: 'Quality inspection', location, steps: template.steps, relatedRecords: [{ type: 'inspectionRecords', id, label: name }, ...(room ? [{ type: 'rooms', id: room.id, label: 'Room to inspect' }] : [])], extra: { inspectionId: id, subjectRoomId: room?.id || null } });
    const ok = A.atomic(() => { A.add('inspectionRecords', record); task.history.push(historyEntry('created', 'Inspection assigned with independent acceptance.')); A.add('tasks', task); A.log('Scheduled inspection: ' + name, id, propertyId); });
    return { ok, id, taskId, record, errors: ok ? [] : [t('The inspection could not be saved.', 'ไม่สามารถบันทึกการตรวจ')] };
  };

  A.v5CoordinationView = inputContext => {
    const c = context(inputContext), cases = A.scoped('coordinationCases', c.scope).filter(x => canSee(x, c)), state = q().opsState || 'active', rows = cases.filter(x => state === 'all' || state === 'active' && O.caseState(x) !== 'accepted' || O.caseState(x) === state), pg = pageItems(rows, 6);
    const counts = { active: cases.filter(x => O.caseState(x) !== 'accepted').length, waiting: cases.filter(x => ['blocked', 'rework'].includes(O.caseState(x))).length, review: cases.filter(x => O.caseState(x) === 'review').length, accepted: cases.filter(x => O.caseState(x) === 'accepted').length };
    return `<div class="ops-workspace">${heading(t('Department coordination', 'ประสานงานระหว่างแผนก'), t('One brief, named owners and clear handovers across the hotel.', 'รายละเอียดเดียว ผู้รับผิดชอบชัดเจน และส่งมอบข้ามแผนก'), !c.person || c.manager ? b(t('Create workflow', 'สร้างขั้นตอนงาน'), 'v5-case-new', { kind: 'primary', icon: 'plus' }) : '')}<div class="ops-metrics">${metric(t('Active cases', 'งานที่เปิด'), counts.active)}${metric(t('Blocked / corrections', 'ติดขัดหรือแก้ไข'), counts.waiting)}${metric(t('Awaiting acceptance', 'รอตรวจรับ'), counts.review)}${metric(t('Accepted cases', 'ตรวจรับแล้ว'), counts.accepted)}</div><div class="ops-filterbar">${select('opsState', [['active', t('Active', 'กำลังดำเนินการ')], ['review', t('Needs review', 'รอตรวจ')], ['blocked', t('Blocked', 'ติดขัด')], ['rework', t('Corrections', 'ต้องแก้ไข')], ['accepted', t('Accepted', 'ตรวจรับแล้ว')], ['all', t('All cases', 'งานทั้งหมด')]], state, t('Workflow status', 'สถานะขั้นตอน'))}</div><div class="ops-record-grid">${pg.items.map(row => { const tasks = row.taskIds.map(id => A.row('tasks', id)).filter(Boolean), complete = tasks.filter(x => x.status === 'completed' && x.qualityAccepted === true).length; return `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(row.title)}</strong><small>${e(A.scopeName(row.propertyId))} · ${e(t(O.caseTemplates[row.template]?.name, O.caseTemplates[row.template]?.nameTh))}</small></div>${badge(O.caseState(row))}</div><p>${e(row.brief)}</p><div class="ops-progress"><span>${complete} / ${tasks.length} ${t('department tasks accepted', 'งานแผนกที่ตรวจรับ')}</span><progress value="${complete}" max="${Math.max(1, tasks.length)}">${complete}/${tasks.length}</progress></div><div class="ops-record-foot"><span>${e(A.personName(row.coordinatorId))}<small>${A.date(row.dueAt)} · ${A.time(row.dueAt)} ICT</small></span>${b(t('Open handover', 'เปิดการส่งมอบ'), 'v5-case-open', { id: row.id })}</div></article>`; }).join('') || empty(t('No workflows match this role and filter.', 'ไม่มีงานตรงกับบทบาทและตัวกรอง'))}</div>${pg.html}</div>`;
  };
  A.v5InspectionsView = inputContext => {
    const c = context(inputContext), all = A.scoped('inspectionRecords', c.scope).filter(x => canSee(x, c)), state = q().opsState || 'active', type = q().opsType || '', rows = all.filter(x => (!type || x.template === type) && (state === 'all' || state === 'active' && O.inspectionState(x) !== 'accepted' || O.inspectionState(x) === state)), pg = pageItems(rows);
    return `<div class="ops-workspace">${heading(t('Inspections & quality', 'การตรวจและคุณภาพ'), t('Record the work, submit the evidence, then obtain independent acceptance.', 'บันทึกงาน ส่งหลักฐาน และให้ผู้ตรวจอิสระตรวจรับ'), !c.person || c.manager ? b(t('Schedule inspection', 'นัดหมายการตรวจ'), 'v5-inspection-new', { kind: 'primary', icon: 'plus' }) : '')}<div class="ops-metrics">${metric(t('Open inspections', 'งานตรวจที่เปิด'), all.filter(x => ['open', 'in_progress', 'pending', 'blocked'].includes(O.inspectionState(x))).length)}${metric(t('Awaiting review', 'รอตรวจรับ'), all.filter(x => O.inspectionState(x) === 'review').length)}${metric(t('Needs correction', 'ต้องแก้ไข'), all.filter(x => O.inspectionState(x) === 'rework').length)}${metric(t('Accepted', 'ตรวจรับแล้ว'), all.filter(x => O.inspectionState(x) === 'accepted').length)}</div><div class="ops-filterbar">${select('opsState', [['active', t('Active inspections', 'งานตรวจที่เปิด')], ['review', t('Needs review', 'รอตรวจ')], ['rework', t('Needs correction', 'ต้องแก้ไข')], ['accepted', t('Accepted', 'ตรวจรับแล้ว')], ['all', t('All inspections', 'การตรวจทั้งหมด')]], state, t('Inspection state', 'สถานะตรวจ'))}${select('opsType', [['', t('All inspection types', 'ทุกประเภท')], ...Object.entries(O.inspectionTemplates).map(([id, v]) => [id, t(v.name, v.nameTh)])], type, t('Inspection type', 'ประเภทการตรวจ'))}</div><div class="ops-record-grid">${pg.items.map(x => { const task = A.row('tasks', x.taskId), done = (task?.checklist || []).filter(s => s.done).length, total = task?.checklist?.length || 0; return `<article class="ops-record"><div class="ops-record-top"><div><strong>${e(x.title)}</strong><small>${e(A.scopeName(x.propertyId))} · ${e(x.location)}</small></div>${badge(O.inspectionState(x))}</div><div class="ops-progress"><span>${done} / ${total} ${t('checks recorded', 'จุดตรวจที่บันทึก')}</span><progress value="${done}" max="${Math.max(1, total)}">${done}/${total}</progress></div><dl class="ops-inline-facts"><div><dt>${t('Inspector', 'ผู้ปฏิบัติงาน')}</dt><dd>${e(A.personName(task?.assigneeId || x.assigneeId))}</dd></div><div><dt>${t('Independent reviewer', 'ผู้ตรวจรับ')}</dt><dd>${e(A.personName(task?.reviewerId || x.reviewerId))}</dd></div></dl><div class="ops-record-foot"><span>${A.date(x.dueAt)} · ${A.time(x.dueAt)} ICT</span>${b(t('Open checklist', 'เปิดเช็กลิสต์'), 'v5-inspection-open', { id: x.id })}</div></article>`; }).join('') || empty(t('No inspections in this selection.', 'ไม่มีการตรวจในรายการนี้'))}</div>${pg.html}<p class="ops-note">${t('Checking the last box does not accept an inspection. The named reviewer must record a decision. Room release remains a separate front-office action.', 'เช็กครบไม่ได้แปลว่าตรวจรับ ผู้ตรวจที่ระบุต้องบันทึกการตัดสินใจ การปล่อยห้องเป็นขั้นตอนแยกของส่วนหน้า')}</p></div>`;
  };

  O.createTrace = values => {
    const c = context(), reservation = A.row('reservations', values.reservationId), person = A.person(values.assigneeId), title = String(values.title || '').trim(), detail = String(values.detail || '').trim(), dueAt = String(values.dueAt || ''), problems = [];
    if (!reservation || !propertyAllowed(reservation.propertyId, c) || !reservationAllowed(c)) problems.push(t('Choose a stay available to this role.', 'เลือกรายการเข้าพักที่บทบาทนี้เข้าถึงได้'));
    if (!person || person.propertyId !== reservation?.propertyId || person.departmentCode !== values.departmentCode) problems.push(t('Choose the receiving department and an assigned team member.', 'เลือกแผนกผู้รับและสมาชิกที่ได้รับมอบหมาย'));
    if (title.length < 5 || detail.length < 15) problems.push(t('Enter a clear title and at least 15 characters of handover detail.', 'ระบุชื่อและรายละเอียดส่งมอบอย่างน้อย 15 ตัวอักษร'));
    if (!Number.isFinite(Date.parse(dueAt))) problems.push(t('Enter a valid due date and time.', 'ระบุวันและเวลากำหนดที่ถูกต้อง'));
    if (problems.length) return { ok: false, errors: problems };
    const id = A.uid('TRACE'), record = { id, propertyId: reservation.propertyId, reservationId: reservation.id, departmentCode: values.departmentCode, departmentId: reservation.propertyId + '-' + values.departmentCode, assigneeId: person.id, reviewerId: reviewerFor(reservation.propertyId, person.id, values.departmentCode)?.id || null, title, detail, dueAt, status: 'open', createdAt: A.now(), createdById: actor()?.id || 'owner-preview', history: [historyEntry('created', detail)], isDemo: true, sourceId: 'LOCAL-TRACE-' + id };
    const ok = A.atomic(() => { A.add('reservationTraces', record); A.log('Created department trace: ' + title, id, reservation.propertyId); });
    return { ok, id, record, errors: ok ? [] : [t('The trace could not be saved.', 'ไม่สามารถบันทึกงานติดตาม')] };
  };
  O.transitionTrace = (id, state, note) => {
    const row = A.row('reservationTraces', id), c = context(), problems = [];
    if (!row || !canSee(row, c)) return { ok: false, errors: [t('This trace is outside the selected role.', 'งานติดตามอยู่นอกบทบาทนี้')] };
    if (c.person && c.person.id !== row.assigneeId) problems.push(t('The named person must update this trace.', 'ผู้รับผิดชอบที่ระบุต้องอัปเดตงานนี้'));
    if (!({ open: ['in_progress', 'cancelled'], in_progress: ['completed', 'cancelled'], completed: ['open'], cancelled: ['open'] }[row.status] || []).includes(state)) problems.push(t('The trace changed. Reopen its latest state.', 'สถานะเปลี่ยนแล้ว โปรดเปิดรายการล่าสุด'));
    if (String(note || '').trim().length < 10) problems.push(t('Record the result or reason in at least 10 characters.', 'บันทึกผลหรือเหตุผลอย่างน้อย 10 ตัวอักษร'));
    if (problems.length) return { ok: false, errors: problems };
    const ok = A.atomic(() => { A.patch('reservationTraces', id, { status: state, resultNote: String(note).trim(), completedAt: state === 'completed' ? A.now() : null, completedById: state === 'completed' ? c.person?.id || 'owner-preview' : null, history: [...(row.history || []), historyEntry(state, String(note).trim())] }); A.log('Updated department trace: ' + row.title, id, row.propertyId); });
    return { ok, errors: ok ? [] : [t('The change could not be saved.', 'ไม่สามารถบันทึกการเปลี่ยนแปลง')] };
  };
  O.openTrace = id => {
    const row = A.row('reservationTraces', id), c = context(); if (!canSee(row, c)) return;
    const mayUpdate = !c.person || c.person.id === row.assigneeId, next = { open: 'in_progress', in_progress: 'completed', completed: 'open', cancelled: 'open' }[row.status];
    A.dialog(row.title, `<div class="ops-workspace"><div class="ops-record-top"><span>${e(A.scopeName(row.propertyId))}</span>${badge(row.status)}</div><p class="ops-detail-copy">${e(row.detail)}</p><dl class="ops-room-facets"><div><dt>${t('Stay', 'การเข้าพัก')}</dt><dd>${e(reservationName(A.row('reservations', row.reservationId)))}</dd></div><div><dt>${t('Department', 'แผนก')}</dt><dd>${e(A.deptName(row.departmentId))}</dd></div><div><dt>${t('Responsible', 'ผู้รับผิดชอบ')}</dt><dd>${e(A.personName(row.assigneeId))}</dd></div><div><dt>${t('Due', 'กำหนด')}</dt><dd>${A.date(row.dueAt)} · ${A.time(row.dueAt)} ICT</dd></div></dl>${mayUpdate ? `<form id="ops-trace-state" data-id="${e(id)}" data-next="${e(next)}"><div class="field"><label>${t('Result / handover note', 'ผลและบันทึกส่งมอบ')}</label><textarea name="note" rows="3" required minlength="10"></textarea></div><div class="form-error" id="ops-trace-state-error"></div></form>` : `<p class="ops-note">${t('The named person updates this trace. Managers can follow its history.', 'ผู้รับผิดชอบอัปเดตงาน ผู้จัดการติดตามประวัติได้')}</p>`}<details class="ops-details"><summary>${t('Trace history', 'ประวัติติดตาม')}</summary>${(row.history || []).slice().reverse().map(x => `<div class="ops-history"><strong>${e(label(x.type))} · ${A.date(x.at)} ${A.time(x.at)}</strong><p>${e(x.text)}</p><small>${e(x.actorName)}</small></div>`).join('')}</details></div>`, (reservationAllowed(c) ? b(t('Open linked stay', 'เปิดการเข้าพัก'), 'v5-stay-open', { id: row.reservationId }) : '') + (mayUpdate ? b(next === 'in_progress' ? t('Start trace', 'เริ่มติดตาม') : next === 'completed' ? t('Record completion', 'บันทึกเสร็จสิ้น') : t('Reopen trace', 'เปิดติดตามอีกครั้ง'), 'v5-trace-transition', { kind: 'primary' }) : ''), { type: 'v5-trace', id, size: 'wide' });
  };
  O.traceForm = () => {
    const c = context(); if (!reservationAllowed(c)) return;
    const propertyId = chooseProperty(), stays = A.scoped('reservations', propertyId).filter(activeStay), departments = A.get('departments').filter(d => d.propertyId === propertyId);
    A.dialog(t('New department trace', 'สร้างงานติดตามแผนก'), `<form id="ops-trace-form"><div class="field-grid"><div class="field"><label>${t('Hotel', 'โรงแรม')}</label><select name="propertyId" data-ops-form="trace-property">${propertyOptions(propertyId)}</select></div><div class="field"><label>${t('Stay', 'รายการเข้าพัก')}</label><select name="reservationId" required>${stays.map(x => `<option value="${e(x.id)}">${e(reservationName(x))} · ${e(x.roomNumber || '')}</option>`).join('')}</select></div><div class="field"><label>${t('Receiving department', 'แผนกผู้รับ')}</label><select name="departmentCode" data-ops-form="trace-department">${departments.map(d => `<option value="${d.code}">${e(A.deptName(d.id))}</option>`).join('')}</select></div><div class="field"><label>${t('Responsible person', 'ผู้รับผิดชอบ')}</label><select name="assigneeId" required></select></div><div class="field full"><label>${t('Trace title', 'ชื่องานติดตาม')}</label><input name="title" minlength="5" maxlength="120" required></div><div class="field full"><label>${t('Handover details', 'รายละเอียดส่งมอบ')}</label><textarea name="detail" minlength="15" required rows="3"></textarea></div><div class="field full"><label>${t('Due date and time · ICT', 'วันและเวลาที่กำหนด · ไทย')}</label><input type="datetime-local" name="due" value="${A.today()}T15:00" required></div></div><div class="form-error" id="ops-trace-error"></div></form>`, b(t('Save trace', 'บันทึกติดตาม'), 'v5-trace-save', { kind: 'primary', icon: 'save' }), { type: 'v5-trace-form', size: 'wide' });
    updateTraceForm();
  };
  function updateTraceForm(propertyChanged = false) {
    const f = document.getElementById('ops-trace-form'); if (!f) return;
    const p = f.elements.propertyId.value;
    if (propertyChanged) { f.elements.reservationId.innerHTML = A.scoped('reservations', p).filter(activeStay).map(x => `<option value="${e(x.id)}">${e(reservationName(x))}</option>`).join(''); f.elements.departmentCode.innerHTML = A.get('departments').filter(d => d.propertyId === p).map(d => `<option value="${d.code}">${e(A.deptName(d.id))}</option>`).join(''); }
    f.elements.assigneeId.innerHTML = peopleFor(p, f.elements.departmentCode.value).map(x => `<option value="${e(x.id)}">${e(A.personName(x.id))} · ${e(x.role)}</option>`).join('');
  }
  O.openCase = id => {
    const row = A.row('coordinationCases', id), c = context(); if (!canSee(row, c)) return;
    const tasks = row.taskIds.map(id => A.row('tasks', id)).filter(Boolean);
    A.dialog(row.title, `<div class="ops-workspace"><div class="ops-record-top"><span>${e(A.scopeName(row.propertyId))}</span>${badge(O.caseState(row))}</div><p class="ops-detail-copy">${e(row.brief)}</p><p class="ops-note">${t('Coordinator', 'ผู้ประสานงาน')}: ${e(A.personName(row.coordinatorId))} · ${t('Due', 'กำหนด')} ${A.date(row.dueAt)} ${A.time(row.dueAt)} ICT</p><ol class="ops-handover-flow">${tasks.map(task => { const dependencies = A.taskDependencies(task), visible = canSee(task, c), state = task.status === 'completed' && task.qualityAccepted ? 'accepted' : task.acceptance?.status === 'changes_requested' ? 'rework' : task.status; return `<li><div class="ops-record-top"><strong>${e(A.deptName(task.departmentId))}</strong>${badge(state)}</div><h3>${e(task.title.split(' · ')[0])}</h3><p>${e(A.personName(task.assigneeId))} · ${t('Reviewer', 'ผู้ตรวจรับ')} ${e(A.personName(task.reviewerId))}</p>${dependencies.length ? `<small>${t('Prerequisites', 'งานก่อนหน้า')}: ${dependencies.map(x => `${x.complete ? '✓ ' : ''}${e(x.title.split(' · ')[0])}`).join(' · ')}</small>` : `<small>${t('Ready to start once the brief is confirmed.', 'เริ่มได้เมื่อยืนยันรายละเอียด')}</small>`}${visible ? b(t('Open department task', 'เปิดงานแผนก'), 'v5-ops-task', { id: task.id }) : `<small>${t('Handled by the named department.', 'ดำเนินการโดยแผนกที่ระบุ')}</small>`}</li>`; }).join('')}</ol><p class="ops-note">${t('A case closes when every linked department task has independent acceptance. Dependent work stays blocked until its prerequisites are accepted.', 'ปิดเรื่องเมื่อทุกงานแผนกได้รับตรวจรับ งานที่มีเงื่อนไขต้องรอให้งานก่อนหน้าตรวจรับแล้ว')}</p></div>`, row.reservationId && reservationAllowed(c) ? b(t('Open linked stay', 'เปิดการเข้าพัก'), 'v5-stay-open', { id: row.reservationId }) : '', { type: 'v5-case', id, size: 'wide' });
  };
  O.caseForm = () => {
    const c = context(); if (c.person && !c.manager) return;
    const propertyId = chooseProperty();
    A.dialog(t('Create coordinated workflow', 'สร้างงานประสานแผนก'), `<form id="ops-case-form"><div class="field-grid"><div class="field"><label>${t('Hotel', 'โรงแรม')}</label><select name="propertyId" data-ops-form="case-property">${propertyOptions(propertyId)}</select></div><div class="field"><label>${t('Workflow', 'รูปแบบงาน')}</label><select name="template" data-ops-form="case-template">${Object.entries(O.caseTemplates).map(([id, v]) => `<option value="${id}">${e(t(v.name, v.nameTh))}</option>`).join('')}</select></div><div class="field full"><label>${t('Case title', 'ชื่อเรื่อง')}</label><input name="title" required minlength="5" maxlength="120"></div><div class="field full"><label>${t('Shared brief and commitments', 'รายละเอียดและข้อตกลงร่วม')}</label><textarea name="brief" rows="4" minlength="20" required></textarea></div><div class="field"><label>${t('Coordinator', 'ผู้ประสานงาน')}</label><select name="coordinatorId" required></select></div><div class="field"><label>${t('Due date and time · ICT', 'วันและเวลาที่กำหนด · ไทย')}</label><input type="datetime-local" name="due" value="${day(A.today(), 1)}T17:00" required></div><div class="field full"><label>${t('Linked stay (optional)', 'การเข้าพักที่เกี่ยวข้อง (ถ้ามี)')}</label><select name="reservationId"></select></div></div><div class="ops-form-preview" id="ops-case-preview"></div><div class="form-error" id="ops-case-error"></div></form>`, b(t('Create assigned workflow', 'สร้างและมอบหมายงาน'), 'v5-case-save', { kind: 'primary', icon: 'plus' }), { type: 'v5-case-form', size: 'wide' });
    updateCaseForm(true);
  };
  function updateCaseForm(propertyChanged = false) {
    const f = document.getElementById('ops-case-form'); if (!f) return;
    const p = f.elements.propertyId.value, template = O.caseTemplates[f.elements.template.value];
    if (propertyChanged) { f.elements.coordinatorId.innerHTML = peopleFor(p).filter(isManager).map(x => `<option value="${x.id}">${e(A.personName(x.id))} · ${e(x.role)}</option>`).join(''); f.elements.reservationId.innerHTML = `<option value="">${t('No linked stay', 'ไม่เชื่อมรายการเข้าพัก')}</option>` + A.scoped('reservations', p).filter(activeStay).map(x => `<option value="${e(x.id)}">${e(reservationName(x))}</option>`).join(''); }
    const lead = leadFor(p, template.owner); if (lead) f.elements.coordinatorId.value = lead.id;
    document.getElementById('ops-case-preview').innerHTML = `<strong>${t('Work created for each department', 'งานที่จะสร้างแต่ละแผนก')}</strong><ul>${template.tasks.map(([code, title, description, preference]) => { const person = workerFor(p, code, preference), reviewer = reviewerFor(p, person?.id, code); return `<li><strong>${e(A.deptName(p + '-' + code))}</strong> · ${e(title)}<small>${e(A.personName(person?.id))} · ${t('Reviewed by', 'ตรวจรับโดย')} ${e(A.personName(reviewer?.id))}</small></li>`; }).join('')}</ul>`;
  }
  O.inspectionForm = () => {
    const c = context(); if (c.person && !c.manager) return;
    const propertyId = chooseProperty();
    A.dialog(t('Schedule inspection', 'นัดหมายการตรวจ'), `<form id="ops-inspection-form"><div class="field-grid"><div class="field"><label>${t('Hotel', 'โรงแรม')}</label><select name="propertyId" data-ops-form="inspection-property">${propertyOptions(propertyId)}</select></div><div class="field"><label>${t('Inspection type', 'ประเภทการตรวจ')}</label><select name="template" data-ops-form="inspection-template">${Object.entries(O.inspectionTemplates).map(([id, x]) => `<option value="${id}">${e(t(x.name, x.nameTh))}</option>`).join('')}</select></div><div class="field full"><label>${t('Room, asset or service area', 'ห้อง อุปกรณ์ หรือพื้นที่บริการ')}</label><input name="location" minlength="3" required></div><div class="field"><label>${t('Inspector', 'ผู้ปฏิบัติงาน')}</label><select name="assigneeId" required data-ops-form="inspection-assignee"></select></div><div class="field"><label>${t('Independent reviewer', 'ผู้ตรวจรับอิสระ')}</label><select name="reviewerId" required></select></div><div class="field"><label>${t('Due date and time · ICT', 'วันและเวลาที่กำหนด · ไทย')}</label><input type="datetime-local" name="due" value="${A.today()}T16:00" required></div><div class="field"><label>${t('Linked room (optional)', 'ห้องที่เกี่ยวข้อง (ถ้ามี)')}</label><select name="roomId"></select></div></div><div class="ops-form-preview" id="ops-inspection-preview"></div><div class="form-error" id="ops-inspection-error"></div></form>`, b(t('Assign inspection', 'มอบหมายการตรวจ'), 'v5-inspection-save', { kind: 'primary', icon: 'plus' }), { type: 'v5-inspection-form', size: 'wide' });
    if (c.person) { const key = Object.keys(O.inspectionTemplates).find(k => O.inspectionTemplates[k].department === c.person.departmentCode); if (key) fSet('ops-inspection-form', 'template', key); }
    updateInspectionForm(true);
  };
  const fSet = (id, name, value) => { const f = document.getElementById(id); if (f?.elements[name]) f.elements[name].value = value; };
  function updateInspectionForm(propertyChanged = false, onlyReviewer = false) {
    const f = document.getElementById('ops-inspection-form'); if (!f) return;
    const c = context(), p = f.elements.propertyId.value, template = O.inspectionTemplates[f.elements.template.value];
    if (!onlyReviewer) f.elements.assigneeId.innerHTML = peopleFor(p, template.department).filter(x => !c.person || c.team.has(x.id)).map(x => `<option value="${x.id}">${e(A.personName(x.id))} · ${e(x.role)}</option>`).join('');
    const assigneeId = f.elements.assigneeId.value;
    f.elements.reviewerId.innerHTML = A.taskReviewers({ propertyId: p, assigneeId }).map(x => `<option value="${x.id}">${e(A.personName(x.id))} · ${e(x.role)}</option>`).join('');
    const reviewer = reviewerFor(p, assigneeId, template.department); if (reviewer) f.elements.reviewerId.value = reviewer.id;
    if (propertyChanged) f.elements.roomId.innerHTML = `<option value="">${t('No linked room', 'ไม่เชื่อมห้อง')}</option>` + A.scoped('rooms', p).map(x => `<option value="${x.id}">${e(x.number)} · ${e(x.type)}</option>`).join('');
    document.getElementById('ops-inspection-preview').innerHTML = `<strong>${t('Required checks', 'จุดตรวจที่จำเป็น')}</strong><ul>${template.steps.map(x => `<li>${e(x)}</li>`).join('')}</ul><p>${t('The final room release is recorded separately after inspection acceptance.', 'บันทึกการปล่อยห้องแยกภายหลังตรวจรับ')}</p>`;
  }

  O.requestComplimentary = values => {
    const c = context(), stay = A.row('reservations', values.reservationId), requesterId = c.person?.id || 'owner-preview', reason = String(values.reason || '').trim(), approverId = String(values.approverId || ''), problems = [];
    if (!stay || !activeStay(stay) || !propertyAllowed(stay.propertyId, c) || !reservationAllowed(c)) problems.push(t('Choose an active stay available to this reservations role.', 'เลือกการเข้าพักที่เปิดอยู่และบทบาทนี้เข้าถึงได้'));
    if (!stay || !Number.isFinite(Number(stay.nightlyRate)) || Number(stay.nightlyRate) <= 0 || A.frontOffice.balance(stay).charges <= 0) problems.push(t('The stay must currently have a positive room charge.', 'การเข้าพักต้องมีค่าห้องมากกว่าศูนย์'));
    if (reason.length < 15 || reason.length > 2000) problems.push(t('Record the business reason in 15–2,000 characters.', 'บันทึกเหตุผลทางธุรกิจ 15–2,000 ตัวอักษร'));
    if (!O.complimentaryApprovers(stay?.propertyId, requesterId).some(p => p.id === approverId)) problems.push(t('Choose an independent general manager or front-office head assigned to this hotel.', 'เลือกผู้จัดการทั่วไปหรือหัวหน้าส่วนหน้าอีกคนที่ได้รับมอบหมายในโรงแรมนี้'));
    if (stay && A.get('complimentaryRequests').some(x => x.reservationId === stay.id && x.status === 'pending')) problems.push(t('This stay already has a pending request. Review that request first.', 'การเข้าพักนี้มีคำขอรออนุมัติแล้ว โปรดตรวจรายการเดิมก่อน'));
    if (problems.length) return { ok: false, errors: problems };
    const snapshot = O.complimentarySnapshot(stay), id = A.uid('COMP'), record = { id, propertyId: stay.propertyId, reservationId: stay.id, title: 'Complimentary request · ' + reservationName(stay), requesterId, ownerId: requesterId, approverId, status: 'pending', reason, snapshot, originalNightlyRate: snapshot.nightlyRate, originalRoomValue: snapshot.totalRoomValue, amountToWaive: snapshot.totalRoomValue, currency: 'THB', requestedAt: A.now(), paidAtRequest: A.frontOffice.balance(stay).paid, history: [historyEntry('requested', reason, { amountToWaive: snapshot.totalRoomValue, nightlyRateBefore: snapshot.nightlyRate, roomValueBefore: snapshot.totalRoomValue, roomValueRequested: 0 })], isDemo: true, sourceId: 'LOCAL-COMP-' + id, financialPosting: 'not_posted_to_operating_ledger' };
    const ok = A.atomic(() => { A.add('complimentaryRequests', record); A.log('Requested complimentary room charge: ' + reservationName(stay), id, stay.propertyId); });
    return { ok, id, record, errors: ok ? [] : [t('The request could not be saved.', 'ไม่สามารถบันทึกคำขอ')] };
  };
  O.decideComplimentary = (id, decision, note) => {
    const row = A.row('complimentaryRequests', id), c = context(), reason = String(note || '').trim(), problems = [];
    if (!O.canReviewComplimentary(row, c)) return { ok: false, errors: [t('Only the named independent approver can decide this pending request.', 'เฉพาะผู้อนุมัติอิสระที่ระบุเท่านั้นที่ตัดสินคำขอนี้ได้')] };
    if (!['approve', 'reject'].includes(decision)) problems.push(t('Choose approval or rejection.', 'เลือกอนุมัติหรือไม่อนุมัติ'));
    if (reason.length < 10 || reason.length > 2000) problems.push(t('Record the decision reason in 10–2,000 characters.', 'บันทึกเหตุผลการตัดสินใจ 10–2,000 ตัวอักษร'));
    const stay = A.row('reservations', row.reservationId), balance = A.frontOffice.balance(stay);
    if (decision === 'approve') {
      if (!stay || !activeStay(stay) || stay.propertyId !== row.propertyId) problems.push(t('The stay has closed or changed hotel. Reject this request and review the current stay.', 'การเข้าพักปิดหรือเปลี่ยนโรงแรมแล้ว โปรดไม่อนุมัติคำขอนี้และตรวจข้อมูลล่าสุด'));
      if (stay && JSON.stringify(O.complimentarySnapshot(stay)) !== JSON.stringify(row.snapshot)) problems.push(t('The guest, dates, allocation or room charge changed after the request. Reject it and submit a fresh request for the current details.', 'แขก วันที่ ห้อง หรือราคาเปลี่ยนหลังส่งคำขอ โปรดไม่อนุมัติแล้วส่งคำขอใหม่ตามข้อมูลปัจจุบัน'));
      if (!Number.isFinite(balance.paid) || Math.abs(balance.paid) > 0.005) problems.push(t('Recorded payments remain on this stay. Record the agreed refund through the existing receipt workflow before approving the waiver.', 'ยังมีเงินรับในรายการเข้าพัก ให้บันทึกคืนเงินที่ตกลงผ่านขั้นตอนใบรับเดิมก่อนอนุมัติยกเว้นค่าห้อง'));
      if (!(Number(row.amountToWaive) > 0) || row.currency !== 'THB' || Number(row.amountToWaive) !== Number(row.snapshot?.totalRoomValue) || Number(row.originalRoomValue) !== Number(row.snapshot?.totalRoomValue) || Number(row.originalNightlyRate) !== Number(row.snapshot?.nightlyRate)) problems.push(t('Review the requested waiver amount and currency against the original room charge.', 'ตรวจสอบยอดยกเว้นและสกุลเงินเทียบกับค่าห้องเดิม'));
    }
    if (problems.length) return { ok: false, errors: problems };
    let validationErrors = [];
    const status = decision === 'approve' ? 'approved' : 'rejected', at = A.now(), decisionById = row.approverId;
    const ok = A.atomic(() => {
      const decisionRecord = { status, decisionAt: at, decisionById, decisionActorId: c.person?.id || 'owner-preview', decisionReason: reason, history: [...(row.history || []), historyEntry(status, reason, { actorId: decisionById, actorName: A.personName(decisionById), recordedById: c.person?.id || 'owner-preview', amountWaived: decision === 'approve' ? row.amountToWaive : 0, roomValueBefore: row.originalRoomValue, roomValueAfter: decision === 'approve' ? 0 : stay ? balance.charges : row.originalRoomValue })] };
      if (decision === 'approve') decisionRecord.approvedScope = { propertyId: stay.propertyId, reservationId: stay.id, guestAlias: String(stay.guestAlias || '').trim(), guestCount: Number(stay.guestCount), arrivalDate: stay.arrivalDate, departureDate: stay.departureDate };
      A.patch('complimentaryRequests', id, decisionRecord);
      if (decision === 'approve') {
        A.patch('reservations', stay.id, { nightlyRate: 0, totalRoomValue: 0, ratePlan: 'Complimentary', rateClassification: 'complimentary', complimentaryApprovalId: id, complimentaryOriginalNightlyRate: row.originalNightlyRate, complimentaryOriginalRoomValue: row.originalRoomValue, history: A.frontOffice.history(stay, 'Complimentary room charge approved by ' + A.personName(decisionById) + '. ' + reason, 'complimentary_approved', { approvalId: id, approverId: decisionById, requesterId: row.requesterId, roomValueBefore: row.originalRoomValue, roomValueAfter: 0, nightlyRateBefore: row.originalNightlyRate, nightlyRateAfter: 0, amountWaived: row.amountToWaive, financialPosting: 'not_posted_to_operating_ledger' }) });
        const changed = A.row('reservations', stay.id), values = { ...O.complimentarySnapshot(changed), nightlyRate: 0, ratePlan: 'Complimentary', notes: changed.notes || '', bookingGroupId: changed.bookingGroupId || null };
        const validation = A.frontOffice.validateReservation(values, stay.id);
        if (!validation.valid) { validationErrors = validation.errors; throw new Error(validation.errors.join(' ')); }
        A.frontOffice.refreshBalance(stay.id);
      }
      A.log((decision === 'approve' ? 'Approved' : 'Rejected') + ' complimentary request ' + id, id, row.propertyId);
    });
    return { ok, id, status, errors: ok ? [] : validationErrors.length ? validationErrors : [t('The decision could not be saved; the original charge is unchanged.', 'บันทึกการตัดสินใจไม่ได้ ค่าห้องเดิมยังไม่เปลี่ยน')] };
  };
  O.openComplimentary = id => {
    const row = A.row('complimentaryRequests', id), c = context(); if (!O.canSeeComplimentary(row, c)) return;
    const stay = A.row('reservations', row.reservationId), review = O.canReviewComplimentary(row, c), balance = A.frontOffice.balance(stay);
    A.dialog(t('Complimentary room approval', 'อนุมัติห้องอภินันทนาการ'), `<div class="ops-workspace"><div class="ops-record-top"><div><strong>${e(reservationName(stay))}</strong><small>${e(A.scopeName(row.propertyId))} · ${e(row.id)}</small></div>${compBadge(row.status)}</div><dl class="ops-room-facets"><div><dt>${t('Approved scope requested', 'ขอบเขตที่ขออนุมัติ')}</dt><dd>${A.date(row.snapshot.arrivalDate)} – ${A.date(row.snapshot.departureDate)} · ${row.snapshot.nights} ${t('nights', 'คืน')}</dd></div><div><dt>${t('Requested room charge', 'ค่าห้องที่ขอ')}</dt><dd>${A.money(row.originalRoomValue)} ${t('to', 'เหลือ')} ฿0</dd></div><div><dt>${t('Requested by', 'ผู้ขอ')}</dt><dd>${e(A.personName(row.requesterId))}</dd></div><div><dt>${t('Independent approver', 'ผู้อนุมัติอิสระ')}</dt><dd>${e(A.personName(row.approverId))}</dd></div></dl><p class="ops-detail-copy">${e(row.reason)}</p>${balance.paid > 0 && row.status === 'pending' ? `<div class="progress-notice blocked"><span>${t('Refund required before approval', 'ต้องคืนเงินก่อนอนุมัติ')}: ${A.money(balance.paid)}</span></div>` : ''}${row.decisionReason ? `<p class="ops-detail-copy"><strong>${e(compLabel(row.status))}</strong><br>${e(row.decisionReason)}<br><small>${e(A.personName(row.decisionById))} · ${A.date(row.decisionAt)} ${A.time(row.decisionAt)} ICT</small></p>` : ''}${review ? `<form id="ops-comp-decision" data-id="${e(id)}"><div class="field"><label>${t('Decision reason / approval reference', 'เหตุผลหรืออ้างอิงการตัดสินใจ')}</label><textarea name="note" rows="3" required minlength="10" maxlength="2000"></textarea></div><p class="ops-note">${c.person ? t('You are the named approver.', 'คุณเป็นผู้อนุมัติที่ระบุ') : t('Owner preview records the decision as the named approver above.', 'มุมมองเจ้าของบันทึกการตัดสินใจในชื่อผู้อนุมัติที่ระบุข้างต้น')}</p><div id="ops-comp-decision-error" class="form-error"></div></form>` : row.status === 'pending' ? `<p class="ops-note">${t('Waiting for the named approver. The room charge is unchanged until approval.', 'รอผู้อนุมัติที่ระบุ ค่าห้องจะไม่เปลี่ยนก่อนอนุมัติ')}</p>` : ''}<details class="ops-details"><summary>${t('Amount and decision audit', 'ประวัติยอดและการตัดสินใจ')}</summary>${(row.history || []).map(x => `<div class="ops-history"><strong>${e(compLabel(x.type))} · ${A.date(x.at)} ${A.time(x.at)}</strong><p>${e(x.text)}</p><small>${e(x.actorName)}${x.roomValueBefore != null ? ' · ' + A.money(x.roomValueBefore) + ' / ' + A.money(x.roomValueAfter ?? x.roomValueRequested ?? x.roomValueBefore) : ''}</small></div>`).join('')}</details><p class="ops-note">${t('This changes the local room folio only. No refund, external payment, or historical revenue entry is created.', 'เปลี่ยนเฉพาะบัญชีห้องในเครื่อง ไม่คืนเงินจริง ไม่ชำระเงินภายนอก และไม่ลงรายได้ย้อนหลัง')}</p></div>`, b(t('Open stay', 'เปิดการเข้าพัก'), 'v5-stay-open', { id: row.reservationId }) + (review ? b(t('Reject request', 'ไม่อนุมัติ'), 'v5-comp-decide', { attrs: 'data-decision="reject"' }) + b(t('Approve complimentary', 'อนุมัติอภินันทนาการ'), 'v5-comp-decide', { kind: 'primary', attrs: 'data-decision="approve"' }) : ''), { type: 'v5-complimentary', id, size: 'wide' });
  };
  O.complimentaryForm = reservationId => {
    const c = context(); if (!reservationAllowed(c)) return;
    const stay = reservationId ? A.row('reservations', reservationId) : null, propertyId = stay?.propertyId || chooseProperty();
    if (!propertyAllowed(propertyId, c) || stay && !activeStay(stay)) return;
    A.dialog(t('Request complimentary stay', 'ขอห้องอภินันทนาการ'), `<form id="ops-comp-form" class="ops-workspace"><div class="field-grid"><div class="field"><label>${t('Hotel', 'โรงแรม')}</label><select name="propertyId" data-ops-form="comp-property" ${stay ? 'disabled' : ''}>${propertyOptions(propertyId)}</select></div><div class="field"><label>${t('Existing stay', 'การเข้าพักที่มีอยู่')}</label><select name="reservationId" required data-ops-form="comp-stay" ${stay ? 'disabled' : ''}></select></div><div class="field full"><label>${t('Independent approver', 'ผู้อนุมัติอิสระ')}</label><select name="approverId" required></select></div><div class="field full"><label>${t('Business reason and reference', 'เหตุผลทางธุรกิจและอ้างอิง')}</label><textarea name="reason" rows="4" required minlength="15" maxlength="2000" placeholder="${t('Explain the agreed purpose, beneficiary and reference for the waiver.', 'อธิบายวัตถุประสงค์ ผู้รับสิทธิ์ และอ้างอิงการยกเว้นค่าห้อง')}"></textarea></div></div><div id="ops-comp-preview" class="ops-form-preview"></div><div id="ops-comp-error" class="form-error"></div></form>`, b(t('Submit approval request', 'ส่งคำขออนุมัติ'), 'v5-comp-save', { kind: 'primary', icon: 'save' }), { type: 'v5-complimentary-form', size: 'wide' });
    updateComplimentaryForm(true, reservationId);
  };
  function updateComplimentaryForm(propertyChanged = false, reservationId = null) {
    const f = document.getElementById('ops-comp-form'); if (!f) return;
    const propertyId = f.elements.propertyId.value, c = context();
    if (propertyChanged) f.elements.reservationId.innerHTML = `<option value="">${t('Choose an active paid stay', 'เลือกการเข้าพักที่มีค่าห้อง')}</option>` + A.scoped('reservations', propertyId).filter(x => activeStay(x) && Number(x.nightlyRate) > 0).map(x => `<option value="${e(x.id)}">${e(reservationName(x))} · ${A.date(x.arrivalDate)}</option>`).join('');
    if (reservationId) f.elements.reservationId.value = reservationId;
    f.elements.approverId.innerHTML = O.complimentaryApprovers(propertyId, c.person?.id || 'owner-preview').map(x => `<option value="${x.id}">${e(A.personName(x.id))} · ${e(x.role)}</option>`).join('');
    const stay = A.row('reservations', f.elements.reservationId.value), preview = document.getElementById('ops-comp-preview');
    if (!stay) { preview.innerHTML = `<p>${t('Choose a stay to see its room charge and approval scope.', 'เลือกการเข้าพักเพื่อดูค่าห้องและขอบเขตการอนุมัติ')}</p>`; return; }
    const balance = A.frontOffice.balance(stay), pending = A.get('complimentaryRequests').find(x => x.reservationId === stay.id && x.status === 'pending');
    preview.innerHTML = `<strong>${A.money(balance.charges)} ${t('room charge requested to become', 'ค่าห้องที่ขอยกเว้นเหลือ')} ฿0</strong><p>${A.date(stay.arrivalDate)} – ${A.date(stay.departureDate)} · ${e(reservationName(stay))}</p>${balance.paid > 0 ? `<p>${t('Recorded payment', 'เงินรับที่บันทึก')}: ${A.money(balance.paid)}. ${t('Record the agreed refund before the request can be approved.', 'ต้องบันทึกคืนเงินที่ตกลงก่อนอนุมัติ')}</p>` : ''}${pending ? `<p>${t('An approval request is already pending for this stay.', 'การเข้าพักนี้มีคำขอรออนุมัติแล้ว')}</p>` : ''}<p>${t('The existing rate stays in place until the named independent manager approves.', 'ราคาเดิมคงอยู่จนกว่าผู้จัดการอิสระที่ระบุจะอนุมัติ')}</p>`;
  }
  const complimentaryStaySection = stay => {
    const c = context(), requests = A.get('complimentaryRequests').filter(x => x.reservationId === stay.id && O.canSeeComplimentary(x, c)).sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt))), current = requests[0], canRequest = activeStay(stay) && Number(stay.nightlyRate) > 0 && reservationAllowed(c) && !requests.some(x => x.status === 'pending');
    return `<section class="detail-section ops-workspace"><div class="ops-panel-heading"><h2>${t('Room-rate exception', 'ข้อยกเว้นราคาห้อง')}</h2>${canRequest ? b(t('Request complimentary', 'ขออภินันทนาการ'), 'v5-comp-new', { id: stay.id, icon: 'plus' }) : ''}</div>${current ? `<div class="ops-record-top"><div><strong>${e(compLabel(current.status))}</strong><small>${t('Requested waiver', 'ยอดยกเว้นที่ขอ')} ${A.money(current.amountToWaive)} · ${e(A.personName(current.approverId))}</small></div>${b(t('Open approval', 'เปิดอนุมัติ'), 'v5-comp-open', { id: current.id })}</div>` : `<p class="ops-note">${t('A complimentary room needs a recorded reason and independent manager approval.', 'ห้องอภินันทนาการต้องมีเหตุผลและการอนุมัติจากผู้จัดการอีกคน')}</p>`}</section>`;
  };

  const defaultTerms = [
    ['VC', 'Vacant clean', 'Room occupancy + cleaning shorthand. A separate inspection and operating hold can still apply.'],
    ['VD', 'Vacant dirty', 'Vacant room that needs cleaning.'],
    ['OOO', 'Out of order', 'Operating hold; availability is controlled separately from cleaning.'],
    ['COMP', 'Complimentary', 'Approved reservation rate classification; never a room-cleanliness status.'],
    ['FO', 'Front office', 'Guest arrival, departure, folio and room-release coordination.'],
    ['RSVN', 'Reservations', 'Booking, inventory allocation, stay changes and department traces.'],
    ['MKT', 'Marketing', 'Campaigns, content, audience channels and visit deliverables.'],
    ['F&B', 'Food & beverage', 'Dining, banquets, service orders and food operations.']
  ];
  O.terms = propertyId => defaultTerms.map(([code, name, note]) => { const saved = A.row('hotelTerminology', propertyId + '-term-' + code); return { code, name: saved?.name || name, note: saved?.note || note }; });
  O.termsDialog = () => {
    const propertyId = chooseProperty(), c = context(), editable = createAllowed(propertyId, c);
    A.dialog(t('Hotel terminology', 'คำศัพท์โรงแรม'), `<div class="ops-workspace"><p class="ops-detail-copy">${e(A.scopeName(propertyId))} · ${t('Local meanings can be changed without changing the underlying room or reservation data.', 'แก้ความหมายเฉพาะโรงแรมได้โดยไม่เปลี่ยนสถานะห้องหรือการจอง')}</p><form id="ops-terms-form" data-property="${propertyId}">${O.terms(propertyId).map(x => `<div class="ops-term"><strong>${e(x.code)}</strong><div>${editable ? `<label>${t('Local name', 'ชื่อที่ใช้')}<input name="${e(x.code)}" value="${e(x.name)}" maxlength="80" required></label>` : `<h3>${e(x.name)}</h3>`}<p>${e(x.note)}</p></div></div>`).join('')}<div id="ops-terms-error" class="form-error"></div></form></div>`, editable ? b(t('Save hotel terms', 'บันทึกคำศัพท์โรงแรม'), 'v5-terms-save', { kind: 'primary', icon: 'save' }) : '', { type: 'v5-terms', size: 'wide' });
  };

  // Deterministic fictional samples. Each record names its source and retains real relationships.
  function seedSamples() {
    const S = A.seed; for (const key of ['reservationTraces', 'coordinationCases', 'inspectionRecords', 'hotelTerminology', 'groupBookings', 'complimentaryRequests']) S[key] ||= [];
    for (const property of A.properties()) {
      const propertyId = property.id, stays = A.scoped('reservations', propertyId).filter(activeStay), rooms = A.scoped('rooms', propertyId);
      const compId = propertyId + '-sample-comp-request';
      if (!S.complimentaryRequests.some(x => x.id === compId)) {
        const candidate = [...stays].sort((a, b) => Number(a.status === 'in_house') - Number(b.status === 'in_house')).find(r => Number(r.nightlyRate) > 0 && A.frontOffice.balance(r).paid === 0 && A.frontOffice.validateReservation({ ...O.complimentarySnapshot(r), notes: r.notes || '', bookingGroupId: r.bookingGroupId || null }, r.id).valid);
        const requester = workerFor(propertyId, 'rooms', 'reservation'), approver = O.complimentaryApprovers(propertyId, requester?.id)[0];
        if (candidate && requester && approver) {
          const snapshot = O.complimentarySnapshot(candidate), at = A.today() + 'T09:20:00+07:00', reason = 'Fictional familiarization visit: request a complimentary room for the named guest and dates, subject to independent manager approval.';
          S.complimentaryRequests.push({ id: compId, propertyId, reservationId: candidate.id, title: 'Complimentary request · ' + reservationName(candidate), requesterId: requester.id, ownerId: requester.id, approverId: approver.id, status: 'pending', reason, snapshot, originalNightlyRate: snapshot.nightlyRate, originalRoomValue: snapshot.totalRoomValue, amountToWaive: snapshot.totalRoomValue, currency: 'THB', requestedAt: at, paidAtRequest: 0, history: [{ at, actorId: requester.id, actorName: 'Fictional sample', type: 'requested', text: reason, amountToWaive: snapshot.totalRoomValue, nightlyRateBefore: snapshot.nightlyRate, roomValueBefore: snapshot.totalRoomValue, roomValueRequested: 0 }], isDemo: true, sourceId: 'SIM-V5-COMP-' + propertyId, financialPosting: 'not_posted_to_operating_ledger' });
        }
      }
      const groupId = propertyId + '-sample-group-draft';
      if (!S.groupBookings.some(x => x.id === groupId)) {
        const count = { city: 3, azure: 8, grand: 12 }[propertyId] || 3;
        S.groupBookings.push({ id: groupId, propertyId, name: ({ city: 'Agency workshop', azure: 'Family celebration', grand: 'Regional sales meeting' })[propertyId], groupReference: 'DEMO-' + property.code + '-GROUP-01', arrivalDate: day(A.today(), 7), departureDate: day(A.today(), 9), requestedRooms: count, requestedRoomType: '', roomType: 'Mixed available', nightlyRate: property.baseAdr, guestCount: 2, nights: 2, quotedRoomValue: property.baseAdr * count * 2, currency: 'THB', notes: 'Fictional planning request. Confirm dates, room availability and guest names before allocating inventory.', status: 'draft', inventoryHeld: false, reservationIds: [], roomIds: [], revision: 1, ownerId: leadFor(propertyId, 'rooms')?.id, createdAt: A.today() + 'T08:00:00+07:00', history: [{ at: A.today() + 'T08:00:00+07:00', type: 'draft_created', actorName: 'Fictional sample', text: 'Illustrative group draft. No rooms held and no revenue booked.' }], isDemo: true, sourceId: 'SIM-V5-GROUP-' + propertyId });
      }
      for (const [i, data] of [['rooms', 'Confirm arrival details', 'Verify the expected arrival time and confirm the recorded room preference with front office.'], ['food', 'Confirm dietary handover', 'Confirm the recorded dietary request and the responsible dining outlet before the expected service.'], ['housekeeping', 'Confirm arrival room inspection', 'Coordinate the room inspection window with front office and report any unresolved preparation issue.']].entries()) {
        const id = propertyId + '-sample-trace-' + (i + 1); if (S.reservationTraces.some(x => x.id === id) || !stays[i]) continue;
        const [code, title, detail] = data, assignee = workerFor(propertyId, code), reviewer = reviewerFor(propertyId, assignee?.id, code); if (!assignee || !reviewer) continue;
        S.reservationTraces.push({ id, propertyId, reservationId: stays[i].id, departmentCode: code, departmentId: propertyId + '-' + code, assigneeId: assignee.id, reviewerId: reviewer.id, title, detail, dueAt: A.today() + 'T' + (i === 0 ? '10:00' : i === 1 ? '13:00' : '14:00') + ':00+07:00', status: i === 1 ? 'in_progress' : 'open', createdAt: A.today() + 'T08:00:00+07:00', history: [{ at: A.today() + 'T08:00:00+07:00', actorName: 'Fictional sample', type: 'created', text: 'Illustrative department handover linked to this sample stay.' }], isDemo: true, sourceId: 'SIM-V5-TRACE-' + id });
      }
      Object.entries(O.caseTemplates).forEach(([key, template], caseIndex) => {
        const id = propertyId + '-sample-case-' + key; if (S.coordinationCases.some(x => x.id === id)) return;
        const owner = leadFor(propertyId, template.owner), taskIds = [], title = template.name + ' · ' + property.name;
        template.tasks.forEach(([code, shortTitle, description, preference, dependencies], i) => {
          const assignee = workerFor(propertyId, code, preference), reviewer = reviewerFor(propertyId, assignee?.id, code); if (!assignee || !reviewer) return;
          const taskId = id + '-TASK-' + (i + 1), dueAt = day(A.today(), caseIndex + 1) + 'T16:00:00+07:00';
          const task = makeTask(taskId, propertyId, code, shortTitle + ' · ' + property.name, description, assignee, reviewer, dueAt, { location: property.name + ' · ' + template.name, dependencies: dependencies.map(n => ({ type: 'task', id: id + '-TASK-' + (n + 1), blocking: true })), relatedRecords: [{ type: 'coordinationCases', id, label: title }], extra: { coordinationCaseId: id, createdAt: A.today() + 'T08:15:00+07:00', sourceId: 'SIM-V5-CASE-TASK-' + taskId } });
          task.history = [{ at: task.createdAt, actorName: 'Fictional sample', type: 'created', text: 'Illustrative assigned department work. No real service was requested.' }];
          const sampleState = caseIndex === 4 ? 'completed' : caseIndex < 3 && i === 0 ? 'completed' : caseIndex === 0 && i === 1 || caseIndex === 1 && i === 2 ? 'in_progress' : (caseIndex === 1 || caseIndex === 2) && i === 1 ? 'review' : caseIndex === 3 && i === 0 ? 'blocked' : 'open';
          task.status = task.stage = sampleState;
          if (sampleState === 'in_progress') { task.startedAt = A.today() + 'T09:00:00+07:00'; task.checklist[0].done = true; task.progress = 25; }
          if (sampleState === 'blocked') { task.holdReason = 'Fictional sample: awaiting the agreed guest contact time.'; task.blockers = [{ id: taskId + '-BLOCK', description: task.holdReason, resolved: false }]; }
          if (sampleState === 'review' || sampleState === 'completed') {
            task.checklist.forEach(s => { s.done = true; s.completedById = assignee.id; s.completedAt = A.today() + 'T09:00:00+07:00'; });
            task.progress = 100; task.resolutionNote = 'Fictional sample handover: the listed checks and commitments were recorded. This example does not represent a real guest visit or service.';
            task.submittedAt = A.today() + 'T09:05:00+07:00'; task.acceptance = { required: true, reviewerId: reviewer.id, status: sampleState === 'completed' ? 'accepted' : 'pending_review', submittedAt: task.submittedAt };
          }
          if (sampleState === 'completed') {
            task.qualityAccepted = true; task.completedAt = A.today() + 'T09:10:00+07:00'; task.reviewedAt = task.completedAt; task.acceptance.reviewedAt = task.completedAt;
            task.acceptance.note = 'Fictional independent acceptance of the recorded department handover.'; task.completionNote = task.acceptance.note;
            task.acceptanceHistory = [{ id: taskId + '-ACCEPT', at: task.completedAt, assigneeId: assignee.id, reviewerId: reviewer.id, dueAt, completedAt: task.completedAt, checklist: A.clone(task.checklist), note: task.acceptance.note }];
          }
          if (sampleState !== 'open') task.history.push({ at: A.today() + 'T09:10:00+07:00', actorName: 'Fictional sample', actorId: sampleState === 'completed' ? reviewer.id : assignee.id, type: sampleState, text: 'Illustrative ' + sampleState.replace(/_/g, ' ') + ' state for this sample workflow.' });
          if (!S.tasks.some(x => x.id === taskId)) S.tasks.push(task); taskIds.push(taskId);
        });
        S.coordinationCases.push({ id, propertyId, title, template: key, brief: 'Fictional ' + template.name.toLowerCase() + ' scenario. Departments share the brief, record their own checks and obtain independent acceptance before the next handover.', coordinatorId: owner?.id, dueAt: day(A.today(), caseIndex + 1) + 'T17:00:00+07:00', taskIds, reservationId: key === 'blogger' || key === 'complaint' ? stays[caseIndex]?.id || null : null, createdAt: A.today() + 'T08:15:00+07:00', isDemo: true, sourceId: 'SIM-V5-CASE-' + id });
      });
      Object.entries(O.inspectionTemplates).forEach(([key, template], i) => {
        const id = propertyId + '-sample-inspection-' + key; if (S.inspectionRecords.some(x => x.id === id)) return;
        const assignee = workerFor(propertyId, template.department), reviewer = reviewerFor(propertyId, assignee?.id, template.department); if (!assignee || !reviewer) return;
        const taskId = id + '-WORK', location = key === 'housekeeping' ? 'Room ' + (rooms.find(r => r.status === 'inspection')?.number || rooms[0]?.number) : ({ engineering: 'Plant equipment inspection', sales: 'Guest visit and event brief', food: property.outlets?.[0]?.name || 'Dining service', security: 'Public lobby and circulation' })[key], room = key === 'housekeeping' ? rooms.find(r => r.number === location.slice(5)) : null;
        const task = makeTask(taskId, propertyId, template.department, template.name + ' · ' + location, 'Fictional inspection example. Record the required checkpoints and the actual finding for each check. The named independent reviewer accepts the result. Room release remains separate.', assignee, reviewer, A.today() + 'T16:00:00+07:00', { type: 'quality_inspection', category: 'Quality inspection', location, steps: template.steps, relatedRecords: [{ type: 'inspectionRecords', id, label: template.name }], extra: { inspectionId: id, subjectRoomId: room?.id || null, createdAt: A.today() + 'T08:00:00+07:00', sourceId: 'SIM-V5-INSPECTION-TASK-' + taskId } });
        if (i === 1) { task.status = task.stage = 'in_progress'; task.checklist[0].done = true; task.progress = 20; }
        if (i === 2 || i === 3) { task.checklist.forEach(s => { s.done = true; s.completedById = assignee.id; s.completedAt = A.today() + 'T09:10:00+07:00'; }); task.progress = 100; task.status = task.stage = i === 2 ? 'review' : 'completed'; task.resolutionNote = 'Fictional sample result: the listed checks were recorded without an outstanding defect. This is demonstration data, not evidence of a real inspection.'; task.submittedAt = A.today() + 'T09:15:00+07:00'; task.acceptance = { required: true, status: i === 2 ? 'pending_review' : 'accepted', reviewerId: reviewer.id, submittedAt: task.submittedAt }; }
        if (i === 3) { task.qualityAccepted = true; task.completedAt = A.today() + 'T10:00:00+07:00'; task.reviewedAt = task.completedAt; task.acceptance.reviewedAt = task.completedAt; task.acceptance.note = 'Fictional supervisor acceptance for the sample service inspection.'; task.completionNote = task.acceptance.note; }
        if (i === 4) { task.status = task.stage = 'in_progress'; task.acceptance.status = 'changes_requested'; task.acceptance.note = 'Fictional example: recheck the public-area access path and record the correction.'; task.correctionNote = task.acceptance.note; }
        task.history = [{ at: task.createdAt, actorName: 'Fictional sample', type: 'created', text: 'Illustrative inspection record. Status and any result notes are fictional examples.' }];
        if (!S.tasks.some(x => x.id === taskId)) S.tasks.push(task);
        S.inspectionRecords.push({ id, propertyId, title: task.title, template: key, departmentCode: template.department, departmentId: propertyId + '-' + template.department, assigneeId: assignee.id, reviewerId: reviewer.id, location, roomId: room?.id || null, dueAt: task.dueAt, taskId, createdAt: task.createdAt, isDemo: true, sourceId: 'SIM-V5-INSPECTION-' + id });
      });
    }
  }
  A.withReadCache(seedSamples);

  const previousFilter = A.filter;
  A.filter = (key, value) => {
    if (!key.startsWith('ops') || key === 'opsPage') return previousFilter(key, value);
    const r = A.ui.route, query = { ...r.q }; delete query.opsPage;
    if (key === 'opsTab') ['opsState', 'opsSearch', 'opsType', 'opsTraceView'].forEach(k => delete query[k]);
    if (key === 'opsTraceView') delete query.opsState;
    if (value) query[key] = value; else delete query[key];
    A.navigate(r.scope, r.page, r.sub, query, { replace: true, restore: true });
  };
  const previousSpecial = A.openSpecialRecord;
  A.openSpecialRecord = (collection, id, returnTask, detail) => {
    if (collection === 'coordinationCases') { O.openCase(id); return true; }
    if (collection === 'reservationTraces') { O.openTrace(id); return true; }
    if (collection === 'inspectionRecords') { const record = A.row(collection, id); if (canSee(record)) A.openTask(record.taskId); return true; }
    if (collection === 'complimentaryRequests') { O.openComplimentary(id); return true; }
    return previousSpecial ? previousSpecial(collection, id, returnTask, detail) : false;
  };
  // A stay opens its own departmental handovers without making users search the whole queue.
  const previousStay = A.frontOffice.openReservation;
  A.frontOffice.openReservation = (id, detail) => {
    const previousDialog = A.dialog;
    A.dialog = (title, body, footer, options) => {
      if (options?.type === 'fo-reservation') {
        const c = context(), rows = A.get('reservationTraces').filter(x => x.reservationId === id && canSee(x, c));
        body += `<section class="detail-section ops-workspace"><h2>${t('Department handovers', 'การส่งมอบแผนก')}</h2><div class="ops-stack">${rows.length ? traceCards(rows) : empty(t('No department traces for this stay.', 'ไม่มีงานติดตามแผนกสำหรับการเข้าพักนี้'))}</div></section>`;
        body += complimentaryStaySection(A.row('reservations', id));
        if (reservationAllowed(c) && activeStay(A.row('reservations', id) || {})) footer += b(t('Add department trace', 'เพิ่มงานติดตามแผนก'), 'v5-stay-trace-new', { id, icon: 'plus' });
      }
      return previousDialog(title, body, footer, options);
    };
    try { return previousStay(id, detail); } finally { A.dialog = previousDialog; }
  };

  H['v5-ops-tab'] = node => { const r = A.ui.route, next = { ...r.q, opsTab: node.dataset.id }; ['opsState', 'opsSearch', 'opsPage', 'opsType', 'opsTraceView'].forEach(k => delete next[k]); A.navigate(r.scope, r.page, r.sub, next); return true; };
  H['v5-ops-page'] = node => { A.filter('opsPage', node.dataset.id); return true; };
  H['v5-stay-open'] = node => { const r = A.row('reservations', node.dataset.id), c = context(); if (r && propertyAllowed(r.propertyId, c) && reservationAllowed(c)) A.frontOffice.openReservation(r.id); return true; };
  H['v5-stay-new'] = () => { if (reservationAllowed(context())) A.frontOffice.bookingForm(null, { propertyId: chooseProperty() }); return true; };
  H['v5-room-open'] = node => { const room = A.row('rooms', node.dataset.id); if (room && propertyAllowed(room.propertyId) && reservationAllowed(context())) A.openRecord('rooms', room.id); return true; };
  H['v5-trace-new'] = () => { O.traceForm(); return true; };
  H['v5-stay-trace-new'] = node => { const stay = A.row('reservations', node.dataset.id); if (!stay || !propertyAllowed(stay.propertyId) || !reservationAllowed(context())) return true; O.traceForm(); fSet('ops-trace-form', 'propertyId', stay.propertyId); updateTraceForm(true); fSet('ops-trace-form', 'reservationId', stay.id); return true; };
  H['v5-trace-open'] = node => { O.openTrace(node.dataset.id); return true; };
  H['v5-trace-save'] = () => { const f = document.getElementById('ops-trace-form'); if (!f) return true; const values = Object.fromEntries(new FormData(f)), result = O.createTrace({ ...values, dueAt: values.due + ':00+07:00' }); if (!result.ok) errors('ops-trace-error', result.errors); else { A.refreshBackground?.(); O.openTrace(result.id); A.toast(t('Department trace saved.', 'บันทึกงานติดตามแล้ว')); } return true; };
  H['v5-trace-transition'] = () => { const f = document.getElementById('ops-trace-state'); if (!f) return true; const result = O.transitionTrace(f.dataset.id, f.dataset.next, new FormData(f).get('note')); if (!result.ok) errors('ops-trace-state-error', result.errors); else { const id = f.dataset.id; A.refreshBackground?.(); O.openTrace(id); A.toast(t('Trace updated.', 'อัปเดตงานติดตามแล้ว')); } return true; };
  H['v5-comp-new'] = node => { O.complimentaryForm(node?.dataset?.id); return true; };
  H['v5-comp-open'] = node => { O.openComplimentary(node.dataset.id); return true; };
  H['v5-comp-save'] = () => { const f = document.getElementById('ops-comp-form'); if (!f) return true; const values = Object.fromEntries(new FormData(f)); values.reservationId = f.elements.reservationId.value; const result = O.requestComplimentary(values); if (!result.ok) errors('ops-comp-error', result.errors); else { A.refreshBackground?.(); O.openComplimentary(result.id); A.toast(t('Complimentary request saved for independent review.', 'บันทึกคำขออภินันทนาการเพื่อตรวจอิสระแล้ว')); } return true; };
  H['v5-comp-decide'] = node => { const f = document.getElementById('ops-comp-decision'); if (!f) return true; const result = O.decideComplimentary(f.dataset.id, node.dataset.decision, new FormData(f).get('note')); if (!result.ok) errors('ops-comp-decision-error', result.errors); else { const id = f.dataset.id; A.refreshBackground?.(); O.openComplimentary(id); A.toast(result.status === 'approved' ? t('Complimentary charge approved and recorded in the local folio.', 'อนุมัติอภินันทนาการและบันทึกในบัญชีห้องแล้ว') : t('Request rejected. The room charge is unchanged.', 'ไม่อนุมัติคำขอ ค่าห้องไม่เปลี่ยน')); } return true; };
  H['v5-case-new'] = () => { O.caseForm(); return true; };
  H['v5-case-open'] = node => { O.openCase(node.dataset.id); return true; };
  H['v5-case-save'] = () => { const f = document.getElementById('ops-case-form'); if (!f) return true; const values = Object.fromEntries(new FormData(f)), result = O.createCase({ ...values, dueAt: values.due + ':00+07:00' }); if (!result.ok) errors('ops-case-error', result.errors); else { A.refreshBackground?.(); O.openCase(result.id); A.toast(t('Department tasks and dependencies created.', 'สร้างงานแผนกและเงื่อนไขเรียบร้อย')); } return true; };
  H['v5-inspection-new'] = () => { O.inspectionForm(); return true; };
  H['v5-inspection-save'] = () => { const f = document.getElementById('ops-inspection-form'); if (!f) return true; const values = Object.fromEntries(new FormData(f)), result = O.createInspection({ ...values, dueAt: values.due + ':00+07:00' }); if (!result.ok) errors('ops-inspection-error', result.errors); else { A.render(); A.openTask(result.taskId); A.toast(t('Inspection assigned with an independent reviewer.', 'มอบหมายการตรวจพร้อมผู้ตรวจรับอิสระแล้ว')); } return true; };
  H['v5-inspection-open'] = node => { const row = A.row('inspectionRecords', node.dataset.id); if (canSee(row)) A.openTask(row.taskId); return true; };
  H['v5-ops-task'] = node => { const row = A.row('tasks', node.dataset.id); if (canSee(row)) A.openTask(row.id); return true; };
  H['v5-terms'] = () => { O.termsDialog(); return true; };
  H['v5-terms-save'] = () => {
    const f = document.getElementById('ops-terms-form'); if (!f || !createAllowed(f.dataset.property)) return true;
    const values = Object.fromEntries(new FormData(f)), problems = defaultTerms.filter(([code]) => String(values[code] || '').trim().length < 2);
    if (problems.length) { errors('ops-terms-error', [t('Every term needs a name of at least two characters.', 'ทุกคำต้องมีชื่ออย่างน้อยสองตัวอักษร')]); return true; }
    if (A.atomic(() => defaultTerms.forEach(([code, name, note]) => { const id = f.dataset.property + '-term-' + code, row = { id, propertyId: f.dataset.property, code, name: String(values[code]).trim().slice(0, 80), note, updatedById: actor()?.id || 'owner-preview', isDemo: true }; if (A.row('hotelTerminology', id)) A.patch('hotelTerminology', id, row); else A.add('hotelTerminology', row); }))) A.toast(t('Hotel terminology saved.', 'บันทึกคำศัพท์โรงแรมแล้ว'));
    return true;
  };
  document.addEventListener('change', event => {
    const key = event.target?.dataset?.opsForm;
    if (key === 'trace-property') updateTraceForm(true);
    if (key === 'trace-department') updateTraceForm();
    if (key === 'case-property' || key === 'case-template') updateCaseForm(key === 'case-property');
    if (key === 'inspection-property' || key === 'inspection-template' || key === 'inspection-assignee') updateInspectionForm(key === 'inspection-property', key === 'inspection-assignee');
    if (key === 'comp-property' || key === 'comp-stay') updateComplimentaryForm(key === 'comp-property');
  });
  document.addEventListener('submit', event => { const mapping = { 'ops-trace-form': 'v5-trace-save', 'ops-trace-state': 'v5-trace-transition', 'ops-case-form': 'v5-case-save', 'ops-inspection-form': 'v5-inspection-save', 'ops-terms-form': 'v5-terms-save', 'ops-comp-form': 'v5-comp-save' }; const action = mapping[event.target.id]; if (action) { event.preventDefault(); H[action](); } if (event.target.id === 'ops-comp-decision') event.preventDefault(); });
})();
