/* ORBIT guest service and night audit.
 * Load after frontoffice.js and before app.js. All changes remain local.
 * Guest entries are booking aliases, not an identity/contact database.
 * Night review never posts ledger revenue, receipts or room charges.
 */
(function () {
  'use strict';
  const A = window.Orbit;
  if (!A || A.guestOps) return;
  const G = A.guestOps = { version: 1, auditDrafts: new Map(Object.values(A.saved.guestAuditDrafts || {}).filter(draft => draft && draft.token && draft.propertyId).map(draft => [draft.token,draft])) };
  G.savedState = A.saved;
  G.syncAuditDrafts = () => {
    if (G.savedState === A.saved) return;
    G.auditDrafts = new Map(Object.values(A.saved.guestAuditDrafts || {}).filter(draft => draft && draft.token && draft.propertyId).map(draft => [draft.token,draft]));
    G.savedState = A.saved;
  };
  const e = A.e, t = A.t;
  const originalGet = A.get;
  const closed = new Set(['completed', 'cancelled']);
  const activeStays = new Set(['confirmed', 'arrival_due', 'in_house']);
  const supervisory = new Set(['general_manager', 'director', 'department_manager', 'assistant_manager', 'supervisor']);
  const localDate = value => String(value || '').slice(0, 10);
  const validDateTime = value => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(value)) && Number.isFinite(Date.parse(value + ':00+07:00'));
  const shortHash = value => { let n = 2166136261; for (const c of String(value)) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return (n >>> 0).toString(36).slice(-5).toUpperCase(); };
  const propCode = id => ({city:'HC',azure:'AB',grand:'GM'})[id] || id.toUpperCase();
  const textOf = value => typeof value === 'object' ? value[A.lang()] || value.en : value;
  const people = propertyId => originalGet('people').filter(p => p.propertyId === propertyId && p.status !== 'inactive');
  const reviewers = propertyId => people(propertyId).filter(p => supervisory.has(p.level));
  const options = (rows, selected, label = row => A.personName(row.id) + ' · ' + row.role) => '<option value="">' + t('Choose…','เลือก…') + '</option>' + rows.map(row => `<option value="${e(row.id)}" ${row.id === selected ? 'selected' : ''}>${e(label(row))}</option>`).join('');
  const source = (collection, row, label) => ({collection, id:row.id, label:label || row.name || row.title || row.number || row.id});
  G.stayLabel = status => ({confirmed:t('Confirmed','ยืนยันแล้ว'),arrival_due:t('Arrival due','รอเช็กอิน'),in_house:t('In house','เข้าพัก'),checked_out:t('Checked out','เช็กเอาต์แล้ว'),cancelled:t('Cancelled','ยกเลิก')})[status] || String(status || '').replace(/_/g,' ');
  G.auditLabel = status => status === 'acknowledged' ? t('Incoming shift acknowledged','กะถัดไปรับทราบแล้ว') : t('Awaiting incoming acknowledgement','รอกะถัดไปรับทราบ');
  const requestMatches = task => task.type === 'concierge' || task.departmentId?.endsWith('-guest');
  const issue = (id, label, refs) => ({id,label,refs});
  const formValues = form => Object.fromEntries(new FormData(form));
  G.commit = work => A.frontOffice.transaction(work);

  G.directoryRows = () => {
    const roomIndex = new Map(originalGet('rooms').map(room => [room.id,room]));
    const tasks = originalGet('tasks');
    return originalGet('reservations').map(stay => {
    const room = roomIndex.get(stay.roomId);
    const safeAlias = /^Demo guest [A-Z]{2,3}-\d{3,4}$/.test(stay.guestAlias || '') ? stay.guestAlias : 'Demo guest ' + propCode(stay.propertyId) + '-' + shortHash(stay.id);
    return {id:'guest:' + stay.id, propertyId:stay.propertyId, name:safeAlias, reservationId:stay.id, roomId:stay.roomId,
      roomNumber:room?.number || stay.roomNumber || '—', arrivalDate:stay.arrivalDate, departureDate:stay.departureDate,
      status:stay.status, guestCount:stay.guestCount, channel:stay.channel,
      requestCount:tasks.filter(task => task.reservationId === stay.id || (task.relatedRecords || []).some(link => link.id === stay.id)).length,
      description:'A booking-linked guest service entry using a demonstration alias. Open the stay for its reservation and balance, or create an accountable concierge request.',
      isDemo:true, sourceId:stay.id};
    });
  };
  A.get = collection => {
    if (collection === 'guestDirectory') return G.directoryRows();
    if (collection === 'conciergeRequests') return originalGet('tasks').filter(requestMatches);
    if (collection === 'nightAuditDrafts') { G.syncAuditDrafts(); return [...G.auditDrafts.values()].map(draft => ({id:draft.token,propertyId:draft.propertyId,name:t('Night audit review','การตรวจรอบกลางคืน'),date:draft.snapshot.date})); }
    return originalGet(collection);
  };
  const previousCollectionName = A.collectionName;
  A.collectionName = key => ({guestDirectory:t('Guest directory','รายชื่อแขก'),conciergeRequests:t('Concierge requests','คำขอคอนเซียร์จ'),nightAudits:t('Night audit reviews','การตรวจรอบกลางคืน')})[key] || previousCollectionName(key);

  G.directoryView = () => {
    const q = A.ui.route.q, search = (q.guestSearch || '').toLowerCase(), state = q.guestState || 'active';
    const rows = A.scoped('guestDirectory').filter(row => (state === 'all' || state === 'active' && activeStays.has(row.status) || state === row.status) && (!search || [row.name,row.roomNumber,row.reservationId].join(' ').toLowerCase().includes(search)));
    const pages = Math.max(1,Math.ceil(rows.length/25)), page = Math.max(1,Math.min(pages,Number(q.guestPage) || 1));
    return `<div class="toolbar"><div><h2>${t('Guest directory','รายชื่อแขก')}</h2><p class="caption">${t('One anonymous entry per booking. Contact details and identity documents are not stored here.','หนึ่งนามแฝงต่อการจอง หน้านี้ไม่เก็บข้อมูลติดต่อหรือเอกสารยืนยันตัวตน')}</p></div>${A.button(t('New concierge request','สร้างคำขอคอนเซียร์จ'),'guest-request-new',{kind:'primary',icon:'plus'})}</div><div class="toolbar"><div class="filters"><input class="input" type="search" data-filter="guestSearch" value="${e(q.guestSearch || '')}" placeholder="${t('Alias, room or booking reference…','นามแฝง ห้อง หรือเลขจอง…')}"><select class="filter-select" data-filter="guestState" aria-label="${t('Stay status','สถานะการเข้าพัก')}">${[['active','Active stays','การเข้าพักที่ยังใช้งาน'],['all','All bookings','ทุกการจอง'],['in_house','In house','เข้าพัก'],['confirmed','Confirmed','ยืนยัน'],['checked_out','Checked out','เช็กเอาต์แล้ว'],['cancelled','Cancelled','ยกเลิก']].map(([key,en,th]) => `<option value="${key}" ${state === key ? 'selected' : ''}>${t(en,th)}</option>`).join('')}</select></div><span class="data-count">${rows.length} ${t('booking aliases','นามแฝงการจอง')}</span></div>${A.recordsTable('guestDirectory',rows.slice((page-1)*25,page*25).map(row => ({...row,statusDisplay:G.stayLabel(row.status)})),{columns:[['name',t('Guest alias','นามแฝงแขก')],['roomNumber',t('Room','ห้อง')],['arrivalDate',t('Arrival','เช็กอิน')],['departureDate',t('Departure','เช็กเอาต์')],['statusDisplay',t('Stay state','สถานะการเข้าพัก')],['requestCount',t('Linked requests','คำขอที่เชื่อม')]]})}<div class="page-pagination"><span>${t('Page','หน้า')} ${page} / ${pages} · ${rows.length} ${t('bookings','การจอง')}</span><div>${A.button(t('Previous','ก่อนหน้า'),'filter',{attrs:`data-key="guestPage" data-value="${page-1}" ${page===1?'disabled':''}`})}${A.button(t('Next','ถัดไป'),'filter',{attrs:`data-key="guestPage" data-value="${page+1}" ${page===pages?'disabled':''}`})}</div></div>`;
  };

  G.openGuest = (id,context={}) => {
    const guest = A.row('guestDirectory',id); if (!guest) return;
    const stay = A.row('reservations',guest.reservationId), balance = A.frontOffice.balance(stay);
    const requests = A.scoped('tasks',guest.propertyId).filter(task => task.reservationId === stay.id || (task.relatedRecords || []).some(link => link.id === stay.id));
    A.dialog(guest.name,`<div class="task-labels"><span class="scope-pill">${e(A.scopeName(guest.propertyId))}</span>${A.badge(G.stayLabel(guest.status),'neutral')}</div><p class="record-description">${t('This booking alias connects the stay with its service requests. Separate bookings remain separate entries; names are not used to merge people.','นามแฝงนี้เชื่อมการเข้าพักกับคำขอบริการ แยกแต่ละการจองเป็นคนละรายการ และไม่ใช้ชื่อรวมประวัติบุคคล')}</p><div class="record-grid">${[[t('Room','ห้อง'),guest.roomNumber],[t('Stay dates','วันเข้าพัก'),A.date(guest.arrivalDate)+' → '+A.date(guest.departureDate)],[t('Guests','จำนวนแขก'),guest.guestCount],[t('Booking channel','ช่องทางจอง'),guest.channel],[t('Room charge','ค่าห้องพัก'),A.money(balance.charges)],[t('Current balance due','ยอดคงเหลือ'),A.money(balance.due)]].map(([label,value]) => `<div class="record-field"><label>${e(label)}</label><span>${e(value)}</span></div>`).join('')}</div><p class="caption">${t('Booking balances are local reservation records; they are not new ledger revenue.','ยอดการจองเป็นข้อมูลการเข้าพักในเครื่อง ไม่ใช่การเพิ่มรายได้ในบัญชี')}</p>${stay.specialRequests?.length ? `<section class="detail-section"><h2>${t('Booking service notes','บันทึกบริการจากการจอง')}</h2>${stay.specialRequests.map(note => `<p class="record-description">${e(note)}</p>`).join('')}</section>` : ''}<section class="detail-section"><h2>${t('Linked service work','งานบริการที่เชื่อมไว้')}</h2>${requests.length ? requests.map(task => `<button class="related-item" style="width:100%;margin-bottom:8px" data-action="guest-source" data-collection="tasks" data-id="${e(task.id)}" data-parent="guestDirectory" data-parent-id="${e(guest.id)}"><span>${e(task.title)}<small style="display:block">${e(A.personName(task.assigneeId))} · ${A.date(task.dueAt)}</small></span>${A.badge(A.statusLabel(task.status),A.statusTone(task.status))}</button>`).join('') : `<p class="caption">${t('No request is linked to this booking yet.','ยังไม่มีคำขอเชื่อมกับการจองนี้')}</p>`}</section>`,A.button(t('Open stay','เปิดการเข้าพัก'),'guest-source',{id:stay.id,attrs:`data-collection="reservations" data-parent="guestDirectory" data-parent-id="${e(guest.id)}"`})+A.button(t('Create service request','สร้างคำขอบริการ'),'guest-request-new',{id:stay.id,attrs:`data-property="${e(guest.propertyId)}"`,kind:'primary'}),{type:'record',collection:'guestDirectory',id,returnTask:context.returnTask,returnRecord:context.returnRecord});
  };

  G.conciergeView = () => {
    const q = A.ui.route.q, state = q.guestRequestState || 'open', search = (q.guestSearch || '').toLowerCase();
    const all = A.scoped('conciergeRequests'), rows = all.filter(task => (state === 'all' || state === 'open' && !closed.has(task.status) || state === task.status) && (!search || (task.title+' '+task.description+' '+task.location).toLowerCase().includes(search))).sort(A.taskSort);
    const inbox = A.scoped('inbox').filter(row => !['closed','resolved','responded'].includes(row.status));
    return `<div class="toolbar"><div><h2>${t('Concierge & guest requests','คอนเซียร์จและคำขอแขก')}</h2><p class="caption">${t('Every request has an owner, due time, work brief and acceptance steps. Follow-up stays in the shared task workflow.','ทุกคำขอมีผู้รับผิดชอบ กำหนดเวลา รายละเอียดงาน และขั้นตอนตรวจรับ ติดตามผ่านระบบงานร่วมกัน')}</p></div>${A.button(t('New request','สร้างคำขอ'),'guest-request-new',{kind:'primary',icon:'plus'})}</div><div class="toolbar"><div class="filters"><input class="input" type="search" data-filter="guestSearch" value="${e(q.guestSearch || '')}" placeholder="${t('Find a service request…','ค้นหาคำขอบริการ…')}"><select class="filter-select" data-filter="guestRequestState" aria-label="${t('Request state','สถานะคำขอ')}">${[['open','Open requests','คำขอที่เปิด'],['all','All requests','ทุกคำขอ'],['completed','Completed','เสร็จแล้ว']].map(([key,en,th]) => `<option value="${key}" ${state === key ? 'selected' : ''}>${t(en,th)}</option>`).join('')}</select></div><span class="data-count">${rows.length} ${t('requests','คำขอ')}</span></div>${rows.length ? A.workList(rows) : A.empty(t('No requests in this view','ไม่มีคำขอในมุมมองนี้'),t('Create a request or choose another status.','สร้างคำขอหรือเลือกสถานะอื่น'),'smile')}<section class="section"><h2 style="margin-bottom:16px">${t('Inbox matters needing follow-through','เรื่องจากกล่องข้อความที่ต้องติดตาม')}</h2><div class="grid-2">${inbox.slice(0,8).map(row => {
      const linked = originalGet('tasks').find(task => task.sourceInboxId === row.id || (task.relatedRecords || []).some(link => link.type === 'inbox' && link.id === row.id));
      return `<article class="card card-pad"><span class="caption">${e(A.scopeName(row.propertyId))} · ${e(row.channel)}</span><h3 style="margin:9px 0">${e(row.subject || row.name)}</h3><p class="record-description">${e(row.message || row.description)}</p>${linked ? A.button(t('Open response task','เปิดงานติดตาม'),'task',{id:linked.id,kind:'secondary'}) : A.button(t('Create follow-up task','สร้างงานติดตาม'),'guest-request-inbox',{id:row.id,kind:'secondary'})}</article>`;
    }).join('') || `<p class="caption">${t('No unresolved inbox matters.','ไม่มีเรื่องค้างในกล่องข้อความ')}</p>`}</div><p class="caption" style="margin-top:14px">${t('Creating a task does not send a message or confirm a booking with an external provider.','การสร้างงานไม่ส่งข้อความหรือยืนยันการจองกับผู้ให้บริการภายนอก')}</p></section>`;
  };

  G.chooseProperty = action => A.dialog(t('Choose a hotel','เลือกโรงแรม'),`<p class="record-description">${t('Choose where this work belongs.','เลือกโรงแรมที่รับผิดชอบงานนี้')}</p><div class="stack">${A.properties().map(property => A.button(property.name,action,{attrs:`data-property="${e(property.id)}"`,kind:'secondary'})).join('')}</div>`,'',{size:'small'});
  G.requestForm = (defaults = {}) => {
    const stay = defaults.reservationId && A.row('reservations',defaults.reservationId), message = defaults.sourceInboxId && A.row('inbox',defaults.sourceInboxId);
    const propertyId = stay?.propertyId || message?.propertyId || defaults.propertyId || A.ui.route.scope;
    if (!A.prop(propertyId)) return G.chooseProperty('guest-request-new');
    if (message) { const linked = originalGet('tasks').find(task => task.sourceInboxId === message.id); if (linked) return A.openTask(linked.id); }
    const key = [propertyId,defaults.reservationId || '',defaults.sourceInboxId || ''].join('|');
    const saved = A.saved.guestOpsDrafts?.[key] || {};
    const value = {...defaults,...saved};
    const bookings = A.scoped('guestDirectory',propertyId).filter(guest => activeStays.has(guest.status));
    const chosenStay = A.row('reservations',value.reservationId || stay?.id);
    const title = value.title ?? message?.subject ?? '';
    const description = value.description ?? (message ? (message.message || message.description) + '\nConfirm the requested timing, agreed arrangements and any quote with the guest before the service is carried out. Record the result for the duty manager.' : '');
    const checklist = value.checklist ?? t('Confirm the booking, exact request and agreed time\nCheck availability, quoted cost and any required approval\nCarry out the agreed service and record what happened\nRecord the guest follow-up and ask the supervisor to review','ยืนยันการจอง คำขอ และเวลาที่ตกลง\nตรวจสอบความพร้อม ราคา และการอนุมัติที่จำเป็น\nให้บริการตามที่ตกลงและบันทึกผล\nบันทึกการติดตามแขกและส่งให้หัวหน้างานตรวจ');
    const acceptance = value.acceptanceCriteria ?? t('The agreed request is completed or an accountable exception is recorded.\nThe outcome and guest follow-up are documented and reviewed.','ดำเนินการตามคำขอแล้ว หรือบันทึกข้อยกเว้นพร้อมผู้รับผิดชอบ\nมีบันทึกผล การติดตามแขก และการตรวจรับ');
    A.dialog(t('Create a concierge request','สร้างคำขอคอนเซียร์จ'),`<form id="guest-request-form" data-key="${e(key)}" data-task-id="${e(value.taskId || A.uid(propertyId.toUpperCase()+'-GUEST'))}"><input type="hidden" name="propertyId" value="${e(propertyId)}"><input type="hidden" name="sourceInboxId" value="${e(message?.id || '')}"><p class="record-description">${e(A.scopeName(propertyId))} · ${t('Save a complete service brief. The task records local follow-through; no message is sent from this form.','บันทึกรายละเอียดบริการให้ครบ งานนี้ใช้ติดตามในเครื่อง แบบฟอร์มไม่ส่งข้อความ')}</p>${message ? `<div class="trace-box"><strong>${t('Source inbox matter','เรื่องต้นทาง')}</strong><br>${e(message.subject || message.name)}<br>${e(message.message || message.description)}</div>` : ''}<div class="field-grid"><div class="field full"><label>${t('Linked guest stay','การเข้าพักที่เกี่ยวข้อง')}</label><select name="reservationId" id="guest-request-stay">${options(bookings,'guest:'+(value.reservationId || stay?.id || ''),guest => guest.name+' · '+t('Room','ห้อง')+' '+guest.roomNumber).replace(/value="guest:/g,'value="')}</select><span class="hint">${t('Optional for a public-area or unassigned enquiry. Never guess a guest link.','ไม่จำเป็นสำหรับคำขอในพื้นที่ส่วนกลางหรือเรื่องที่ยังไม่ระบุแขก ห้ามเดาการเชื่อมโยง')}</span></div><div class="field full"><label>${t('Request title','ชื่อคำขอ')} *</label><input name="title" value="${e(title)}" minlength="5" required></div><div class="field full"><label>${t('What is needed, why and the expected outcome','สิ่งที่ต้องทำ เหตุผล และผลที่ต้องการ')} *</label><textarea name="description" rows="5" minlength="30" required>${e(description)}</textarea></div><div class="field"><label>${t('Location / collection point','สถานที่ / จุดนัดหมาย')} *</label><input name="location" value="${e(value.location || (chosenStay ? 'Room '+A.row('rooms',chosenStay.roomId)?.number : ''))}" required></div><div class="field"><label>${t('Due date and time · ICT','กำหนดวันเวลา · ICT')} *</label><input type="datetime-local" name="dueAt" value="${e(value.dueAt || A.today()+'T18:00')}" required></div><div class="field"><label>${t('Responsible person','ผู้รับผิดชอบ')} *</label><select name="assigneeId">${options(people(propertyId),value.assigneeId)}</select></div><div class="field"><label>${t('Independent supervisor','หัวหน้างานผู้ตรวจรับ')} *</label><select name="reviewerId">${options(reviewers(propertyId),value.reviewerId)}</select></div><div class="field"><label>${t('Priority','ความสำคัญ')}</label><select name="priority">${['low','medium','high','critical'].map(priority => `<option ${priority === (value.priority || 'medium') ? 'selected' : ''}>${priority}</option>`).join('')}</select></div><div class="field"><label>${t('Estimated active minutes','นาทีทำงานประมาณ')}</label><input name="estimateMinutes" type="number" min="1" max="480" value="${e(value.estimateMinutes || 30)}"></div><div class="field full"><label>${t('Work steps · one per line','ขั้นตอน · บรรทัดละหนึ่งข้อ')} *</label><textarea name="checklist" rows="5">${e(checklist)}</textarea></div><div class="field full"><label>${t('Acceptance criteria · one per line','เงื่อนไขตรวจรับ · บรรทัดละหนึ่งข้อ')} *</label><textarea name="acceptanceCriteria" rows="3">${e(acceptance)}</textarea></div></div><p class="hint">${t('A draft is kept on this device until saved.','เก็บร่างในอุปกรณ์นี้จนกว่าจะบันทึก')}</p><div class="form-error" id="guest-request-error" role="alert"></div></form>`,A.button(t('Create accountable request','สร้างคำขอพร้อมผู้รับผิดชอบ'),'guest-request-save',{kind:'primary',icon:'save'}),{type:'guest-request',returnRecord:stay ? {collection:'guestDirectory',id:'guest:'+stay.id} : null});
  };

  G.saveRequest = () => {
    const form = document.getElementById('guest-request-form'); if (!form) return;
    const data = formValues(form), propertyId = data.propertyId, stay = data.reservationId && A.row('reservations',data.reservationId), message = data.sourceInboxId && A.row('inbox',data.sourceInboxId);
    const steps = data.checklist.split('\n').map(value => value.trim()).filter(Boolean), criteria = data.acceptanceCriteria.split('\n').map(value => value.trim()).filter(Boolean);
    const errors = [];
    if (!A.prop(propertyId)) errors.push(t('Choose a hotel.','เลือกโรงแรม'));
    if (data.title.trim().length < 5 || data.description.trim().length < 30 || data.location.trim().length < 3) errors.push(t('Add a clear title, at least 30 characters of work detail and the exact location.','ระบุชื่อที่ชัดเจน รายละเอียดอย่างน้อย 30 ตัวอักษร และสถานที่'));
    if (data.reservationId && (!stay || stay.propertyId !== propertyId || !activeStays.has(stay.status) || A.row('rooms',stay.roomId)?.propertyId !== propertyId)) errors.push(t('Choose an active stay with a valid room in this hotel.','เลือกการเข้าพักที่ใช้งานและมีห้องที่ถูกต้องในโรงแรมนี้'));
    if (data.sourceInboxId && (!message || message.propertyId !== propertyId)) errors.push(t('The inbox matter must belong to this hotel.','เรื่องจากกล่องข้อความต้องอยู่ในโรงแรมนี้'));
    if (A.person(data.assigneeId)?.propertyId !== propertyId) errors.push(t('Choose a responsible person in this hotel.','เลือกผู้รับผิดชอบในโรงแรมนี้'));
    if (!reviewers(propertyId).some(person => person.id === data.reviewerId) || data.reviewerId === data.assigneeId) errors.push(t('Choose an independent supervisor in this hotel.','เลือกหัวหน้างานผู้ตรวจรับคนอื่นในโรงแรมนี้'));
    if (!validDateTime(data.dueAt)) errors.push(t('Enter a valid due date and time.','ระบุกำหนดวันเวลาที่ถูกต้อง'));
    if (steps.length < 2 || !criteria.length) errors.push(t('Add at least two work steps and one acceptance criterion.','เพิ่มอย่างน้อยสองขั้นตอนและหนึ่งเงื่อนไขตรวจรับ'));
    const minutes = Number(data.estimateMinutes); if (!Number.isFinite(minutes) || minutes < 1 || minutes > 480) errors.push(t('Use 1–480 active minutes.','ระบุเวลาทำงาน 1–480 นาที'));
    if (errors.length) { document.getElementById('guest-request-error').textContent = errors.join(' '); return; }
    const duplicate = A.row('tasks',form.dataset.taskId) || message && originalGet('tasks').find(task => task.sourceInboxId === message.id);
    if (duplicate) return A.openTask(duplicate.id);
    const now = A.now(), id = form.dataset.taskId;
    const links = [...(stay ? [source('reservations',stay,t('Linked stay','การเข้าพักที่เกี่ยวข้อง')),source('rooms',A.row('rooms',stay.roomId),t('Guest room','ห้องแขก'))] : []),...(message ? [source('inbox',message,t('Guest enquiry','เรื่องจากแขก'))] : [])];
    const task = {id,propertyId,type:'concierge',category:'guest_service',departmentId:propertyId+'-guest',departmentCode:'guest',title:data.title.trim(),description:data.description.trim(),location:data.location.trim(),reservationId:stay?.id || null,roomId:stay?.roomId || null,sourceInboxId:message?.id || null,subject:links[0] ? {type:links[0].collection,id:links[0].id,label:links[0].label} : null,relatedRecords:links.map(link => ({type:link.collection,id:link.id,label:link.label})),assigneeId:data.assigneeId,ownerId:data.assigneeId,reviewerId:data.reviewerId,responsibleManagerId:data.reviewerId,requesterId:A.saved.preferences.actorId || 'owner-preview',priority:data.priority,status:'open',stage:'open',progress:0,createdAt:now,updatedAt:now,dueAt:data.dueAt+':00+07:00',dueDate:data.dueAt.slice(0,10),estimateMinutes:minutes,checklist:steps.map(text => ({id:A.uid('CHECK'),text,done:false,required:true})),acceptanceCriteria:criteria,acceptance:{required:true,reviewerId:data.reviewerId,status:'not_submitted'},evidenceRequired:['work_log'],evidence:[],comments:[],dependencies:[],blockers:[],history:[{id:A.uid('HISTORY'),at:now,actorName:'Owner preview',type:'created',text:'Concierge request created with an explicit owner, due time, service brief and acceptance steps.'}],origin:message ? 'Guest inbox follow-up' : 'Guest service request',sourceId:'LOCAL-CONCIERGE-'+id,isDemo:true};
    if (G.commit(() => { A.add('tasks',task); if (message) A.patch('inbox',message.id,{linkedTaskId:id,followUpStatus:'assigned',ownerId:data.assigneeId}); if (A.saved.guestOpsDrafts) delete A.saved.guestOpsDrafts[form.dataset.key]; A.log('Created concierge request: '+task.title,id,propertyId); })) { A.openTask(id); A.toast(t('Request created. No external message was sent.','สร้างคำขอแล้ว ไม่มีการส่งข้อความภายนอก')); }
  };

  G.auditSnapshot = propertyId => {
    const date = A.today(), stays = A.scoped('reservations',propertyId), rooms = A.scoped('rooms',propertyId), tasks = A.scoped('tasks',propertyId), inbox = A.scoped('inbox',propertyId);
    const awaiting = stays.filter(stay => ['confirmed','arrival_due'].includes(stay.status) && stay.arrivalDate <= date && stay.departureDate > date);
    const departing = stays.filter(stay => stay.status === 'in_house' && stay.departureDate <= date);
    const occupancyIssues = [], roomRefs = [];
    for (const room of rooms) {
      const inHouse = stays.filter(stay => stay.roomId === room.id && stay.status === 'in_house');
      if ((room.occupancyStatus === 'occupied') !== (inHouse.length > 0)) { const ref = source('rooms',room,'Room '+room.number); occupancyIssues.push(issue('occupancy-'+room.id,'Room '+room.number+': room occupancy and in-house stay records differ.',[ref,...inHouse.map(stay => source('reservations',stay,stay.id))])); roomRefs.push(ref); }
      const active = stays.filter(stay => stay.roomId === room.id && activeStays.has(stay.status));
      for (let i=0;i<active.length;i++) for (let j=i+1;j<active.length;j++) if (active[i].arrivalDate < active[j].departureDate && active[j].arrivalDate < active[i].departureDate) occupancyIssues.push(issue('overlap-'+active[i].id+'-'+active[j].id,'Room '+room.number+': overlapping active reservations.',[source('reservations',active[i]),source('reservations',active[j])]));
    }
    const receipts = A.scoped('payments',propertyId).filter(row => (row.date || localDate(row.createdAt)) === date);
    const receiptIssues = receipts.filter(row => !Number.isFinite(Number(row.amount)) || Number(row.amount) <= 0 || !A.row('reservations',row.reservationId) || A.row('reservations',row.reservationId).propertyId !== propertyId).map(row => issue('receipt-'+row.id,'Receipt amount or linked stay needs review.',[source('payments',row,row.reference || row.id)]));
    const ledgerAll = A.scoped('ledger',propertyId).filter(row => row.date <= date), lastClose = ledgerAll.map(row => row.date).sort().at(-1) || null;
    const ledger = ledgerAll.filter(row => row.date === (lastClose || date));
    const seen = new Set(), duplicateLedger = [];
    for (const row of ledger) { const key = row.sourceId || row.id; if (seen.has(key)) duplicateLedger.push(issue('ledger-'+row.id,'Repeated source in the latest closed-day ledger.',[source('ledger',row,row.description || row.id)])); seen.add(key); }
    const ledgerIssues = [...(lastClose !== date ? [issue('ledger-coverage','No posted operating close is recorded for '+date+'. Latest available close: '+(lastClose || 'none')+'. This review does not post a close.',ledger.slice(0,3).map(row => source('ledger',row,row.description || row.id)))] : []),...duplicateLedger];
    const messages = inbox.filter(row => !['closed','resolved','responded'].includes(row.status));
    const requests = tasks.filter(task => requestMatches(task) && !closed.has(task.status));
    const restrictions = rooms.filter(room => ['out_of_order','maintenance','blocked'].includes(room.status) || room.operationalStatus === 'out_of_order');
    const checks = [
      {key:'arrivals',title:{en:'Arrivals still needing a decision',th:'การเข้าพักที่ยังต้องตัดสินใจ'},summary:{en:awaiting.length+' active arrivals have not checked in by the operating date.',th:'มีการจองที่ถึงวันเข้าพักแล้วยังไม่เช็กอิน '+awaiting.length+' รายการ'},findings:awaiting.map(stay => issue(stay.id,'Room '+(A.row('rooms',stay.roomId)?.number || 'unassigned')+' · '+stay.status+' · '+stay.arrivalDate,[source('reservations',stay,stay.id)])),sources:awaiting.map(stay => source('reservations',stay,stay.id))},
      {key:'departures',title:{en:'Departures and outstanding balances',th:'การเช็กเอาต์และยอดคงเหลือ'},summary:{en:departing.length+' in-house stays are due to depart or overdue.',th:'มีการเข้าพักที่ถึงกำหนดเช็กเอาต์หรือเกินกำหนด '+departing.length+' รายการ'},findings:departing.map(stay => issue(stay.id,'Room '+(A.row('rooms',stay.roomId)?.number || '—')+' · balance due THB '+A.frontOffice.balance(stay).due,[source('reservations',stay,stay.id)])),sources:departing.map(stay => source('reservations',stay,stay.id))},
      {key:'rooms',title:{en:'Room / stay consistency',th:'ความสอดคล้องห้องและการเข้าพัก'},summary:{en:rooms.length+' room snapshots checked against active reservations.',th:'ตรวจสถานะห้อง '+rooms.length+' ห้องกับการจองที่ใช้งาน'},findings:occupancyIssues,sources:roomRefs},
      {key:'receipts',title:{en:'Local receipts and refunds',th:'รายการรับและคืนเงินในเครื่อง'},summary:{en:receipts.length+' local receipt/refund records dated '+date+'. Opening deposits are separate booking balances.',th:'มีบันทึกรับหรือคืนเงินวันที่ '+date+' จำนวน '+receipts.length+' รายการ เงินมัดจำตั้งต้นแยกอยู่ในยอดการจอง'},findings:receiptIssues,sources:receipts.map(row => source('payments',row,row.reference || row.id))},
      {key:'ledger',title:{en:'Posted ledger coverage and duplicates',th:'ช่วงข้อมูลบัญชีและรายการซ้ำ'},summary:{en:'Latest available posted date: '+(lastClose || 'none')+' · '+ledger.length+' source entries. No posting is made by this audit.',th:'วันที่ลงบัญชีล่าสุด '+(lastClose || 'ไม่มี')+' · '+ledger.length+' รายการต้นทาง การตรวจนี้ไม่ลงบัญชี'},findings:ledgerIssues,sources:ledger.map(row => source('ledger',row,row.description || row.id))},
      {key:'inbox',title:{en:'Guest messages awaiting follow-through',th:'เรื่องจากแขกที่ยังต้องติดตาม'},summary:{en:messages.length+' inbox matters are not closed. A saved draft is not a sent response.',th:'มีเรื่องในกล่องข้อความที่ยังไม่ปิด '+messages.length+' เรื่อง ร่างที่บันทึกไม่ใช่ข้อความที่ส่งแล้ว'},findings:messages.map(row => issue(row.id,(row.subject || row.name)+' · '+row.status,[source('inbox',row,row.subject || row.name)])),sources:messages.map(row => source('inbox',row,row.subject || row.name))},
      {key:'requests',title:{en:'Open concierge and guest work',th:'งานบริการแขกและคอนเซียร์จที่ยังเปิด'},summary:{en:requests.length+' service tasks retain their named owners and due times.',th:'มีงานบริการ '+requests.length+' งาน พร้อมผู้รับผิดชอบและกำหนดเวลา'},findings:requests.map(task => issue(task.id,task.title+' · '+A.personName(task.assigneeId)+' · '+localDate(task.dueAt),[source('tasks',task,task.title)])),sources:requests.map(task => source('tasks',task,task.title))},
      {key:'restrictions',title:{en:'Room restrictions carried to the next shift',th:'ข้อจำกัดห้องที่ต้องส่งมอบกะ'},summary:{en:restrictions.length+' rooms remain blocked or out of service. An audit acknowledgement does not release them.',th:'มีห้องที่ยังปิดใช้งาน '+restrictions.length+' ห้อง การรับทราบการตรวจไม่ปล่อยห้อง'},findings:restrictions.map(room => issue(room.id,'Room '+room.number+' · '+room.status,[source('rooms',room,'Room '+room.number)])),sources:restrictions.map(room => source('rooms',room,'Room '+room.number))}
    ];
    const ledgerSummary = {date:lastClose,entries:ledger.length,revenue:A.sum(ledger.filter(row => row.type === 'revenue'),'amount'),expense:A.sum(ledger.filter(row => row.type === 'expense'),'amount')};
    const receiptSummary = {date,entries:receipts.length,receipts:A.sum(receipts.filter(row => row.type !== 'refund'),'amount'),refunds:A.sum(receipts.filter(row => row.type === 'refund'),'amount')};
    return {propertyId,date,checks,ledgerSummary,receiptSummary,exceptionCount:checks.reduce((total,check) => total+check.findings.length,0),signature:JSON.stringify({checks,ledgerSummary,receiptSummary})};
  };

  G.sourceButtons = (refs,parent) => refs.map(ref => A.button(ref.label,'guest-source',{id:ref.id,kind:'ghost',class:'small',attrs:`data-collection="${e(ref.collection)}"${parent ? ` data-parent="${e(parent.collection)}" data-parent-id="${e(parent.id)}"` : ''}`})).join('');
  G.checkCard = (check,parent) => `<article class="card card-pad" style="margin-bottom:16px"><div class="card-head" style="padding:0 0 12px"><h3>${e(textOf(check.title))}</h3>${A.badge(check.findings.length ? check.findings.length+' '+t('to carry','เรื่องส่งต่อ') : t('No mismatch found','ไม่พบข้อแตกต่าง'),check.findings.length ? 'amber' : 'green')}</div><p class="record-description">${e(textOf(check.summary))}</p>${check.findings.length ? `<details><summary>${t('Review findings and source records','ดูข้อค้นพบและข้อมูลต้นทาง')}</summary>${check.findings.map(finding => `<div class="trace-box" style="margin-top:9px">${e(finding.label)}<div style="margin-top:6px">${G.sourceButtons(finding.refs,parent)}</div></div>`).join('')}</details>` : check.sources.length ? `<details><summary>${t('Open supporting records','เปิดรายการต้นทาง')}</summary>${G.sourceButtons(check.sources,parent)}</details>` : `<p class="caption">${t('No source exceptions were found in this check. Review the scope before recording your result.','ไม่พบข้อยกเว้นจากข้อมูลต้นทางในข้อนี้ โปรดตรวจขอบเขตก่อนบันทึกผล')}</p>`}</article>`;
  G.nightView = () => {
    const scope = A.ui.route.scope;
    if (scope === 'group') return `<div class="toolbar"><div><h2>${t('Night audit by hotel','การตรวจรอบกลางคืนแยกโรงแรม')}</h2><p class="caption">${t('Each property records its own checks and shift handover. Reviews do not post revenue.','แต่ละโรงแรมบันทึกการตรวจและส่งมอบกะแยกกัน การตรวจไม่ลงรายได้')}</p></div></div><div class="grid-3">${A.properties().map(property => `<article class="card card-pad"><h3>${e(property.name)}</h3><p class="record-description">${A.scoped('nightAudits',property.id).length} ${t('saved reviews','การตรวจที่บันทึก')}</p>${A.button(t('Open hotel review','เปิดการตรวจโรงแรม'),'guest-night-hotel',{id:property.id,kind:'primary'})}</article>`).join('')}</div>`;
    const snapshot = G.auditSnapshot(scope), existing = A.scoped('nightAudits',scope).find(row => row.date === A.today());
    const history = A.scoped('nightAudits',scope).sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return `<div class="toolbar"><div><h2>${t('Night audit & shift handover','ตรวจรอบกลางคืนและส่งมอบกะ')}</h2><p class="caption">${t('Operating date','วันที่ดำเนินงาน')} · ${A.date(A.today())} · ${t('Current records, explicit exceptions, named reviewers','ข้อมูลปัจจุบัน ข้อยกเว้นชัดเจน และผู้ตรวจที่ระบุชื่อ')}</p></div>${existing ? A.button(t('Open saved review','เปิดการตรวจที่บันทึก'),'record',{id:existing.id,attrs:'data-collection="nightAudits"',kind:'primary'}) : A.button(t('Review & hand over','ตรวจและส่งมอบ'),'guest-night-new',{attrs:`data-property="${e(scope)}"`,kind:'primary',icon:'check'})}</div><div class="scope-note">${A.icon('info')}<span>${t('These checks read the current demonstration records. The saved review is a snapshot with exceptions carried to the incoming shift. It does not close a ledger, post revenue, collect money or release rooms.','การตรวจอ่านข้อมูลสาธิตปัจจุบัน บันทึกเป็นภาพรวมพร้อมข้อยกเว้นส่งต่อกะถัดไป ไม่ปิดบัญชี ลงรายได้ รับเงิน หรือปล่อยห้อง')}</span></div><div class="grid-2">${snapshot.checks.map(check => G.checkCard(check)).join('')}</div><section class="section"><h2 style="margin-bottom:16px">${t('Saved reviews and handovers','การตรวจและส่งมอบที่บันทึก')}</h2>${history.length ? A.recordsTable('nightAudits',history.map(row => ({...row,statusDisplay:G.auditLabel(row.status)})),{columns:[['date',t('Operating date','วันที่ดำเนินงาน')],['title',t('Review','การตรวจ')],['exceptionCount',t('Findings carried','ข้อค้นพบส่งต่อ')],['reviewerId',t('Reviewer','ผู้ตรวจ')],['statusDisplay',t('Handover state','สถานะส่งมอบ')]]}) : A.empty(t('No night review saved yet','ยังไม่ได้บันทึกการตรวจกลางคืน'),t('Inspect the source records above, then record each review result and the named incoming shift.','ตรวจรายการต้นทางด้านบน แล้วบันทึกผลแต่ละข้อและผู้รับกะ'),'report')}</section>`;
  };

  G.auditForm = (propertyId,token,context={}) => {
    G.syncAuditDrafts();
    if (!A.prop(propertyId)) return G.chooseProperty('guest-night-new');
    const existing = A.scoped('nightAudits',propertyId).find(row => row.date === A.today()); if (existing) return G.openAudit(existing.id);
    token ||= [...G.auditDrafts.values()].find(draft => draft.propertyId === propertyId && draft.snapshot.date === A.today())?.token || A.uid('AUDIT-DRAFT');
    if (!G.auditDrafts.has(token)) G.auditDrafts.set(token,{token,propertyId,snapshot:G.auditSnapshot(propertyId),values:{},id:A.uid(propertyId.toUpperCase()+'-NIGHT')});
    const draft = G.auditDrafts.get(token), data = draft.values, snapshot = draft.snapshot;
    const shiftPeople = people(propertyId).filter(person => ['rooms','guest','management'].includes(person.departmentCode));
    const parent = {collection:'nightAuditDrafts',id:token};
    A.dialog(t('Review the night audit','ตรวจรอบกลางคืน'),`<form id="guest-audit-form" data-token="${e(token)}"><p class="record-description">${e(A.scopeName(propertyId))} · ${A.date(snapshot.date)}<br>${t('Review each check. Findings remain exceptions until a responsible person resolves the underlying record. Record what the incoming shift must do.','ตรวจแต่ละข้อ ข้อค้นพบยังเป็นข้อยกเว้นจนกว่าผู้รับผิดชอบจะแก้ข้อมูลต้นทาง บันทึกสิ่งที่กะถัดไปต้องดำเนินการ')}</p><div class="field-grid"><div class="field"><label>${t('Outgoing employee','พนักงานส่งกะ')} *</label><select name="outgoingId">${options(shiftPeople,data.outgoingId)}</select></div><div class="field"><label>${t('Incoming employee','พนักงานรับกะ')} *</label><select name="incomingId">${options(shiftPeople,data.incomingId)}</select></div><div class="field full"><label>${t('Reviewing supervisor','หัวหน้างานผู้ตรวจ')} *</label><select name="reviewerId">${options(reviewers(propertyId),data.reviewerId)}</select></div></div><section class="detail-section">${snapshot.checks.map(check => `${G.checkCard(check,parent)}<div class="field-grid" style="margin:-4px 0 24px"><div class="field"><label>${t('Recorded result','ผลการตรวจที่บันทึก')} *</label><select name="result-${check.key}"><option value="">${t('Choose after review','เลือกหลังตรวจ')}</option>${!check.findings.length ? `<option value="clear" ${data['result-'+check.key] === 'clear' ? 'selected' : ''}>${t('Reviewed · no unresolved exception','ตรวจแล้ว · ไม่มีข้อยกเว้นค้าง')}</option>` : ''}<option value="exception" ${data['result-'+check.key] === 'exception' ? 'selected' : ''}>${t('Carry exception to incoming shift','ส่งต่อข้อยกเว้นให้กะถัดไป')}</option></select></div><div class="field"><label>${t('Finding / follow-up note','บันทึกข้อค้นพบ / สิ่งที่ต้องติดตาม')}${check.findings.length ? ' *' : ''}</label><textarea name="note-${check.key}" rows="2">${e(data['note-'+check.key] || '')}</textarea></div></div>`).join('')}</section><div class="field"><label>${t('Supervisor notes and next-shift priorities','บันทึกหัวหน้างานและงานสำคัญของกะถัดไป')} *</label><textarea name="reviewerNotes" rows="5" minlength="30">${e(data.reviewerNotes || '')}</textarea><span class="hint">${t('At least 30 characters. State the checks reviewed, carried exceptions and who follows up.','อย่างน้อย 30 ตัวอักษร ระบุสิ่งที่ตรวจ ข้อยกเว้นที่ส่งต่อ และผู้ติดตาม')}</span></div><div class="form-error" id="guest-audit-error" role="alert"></div></form>`,A.button(t('Refresh source snapshot','อ่านข้อมูลต้นทางใหม่'),'guest-night-refresh',{id:token,kind:'secondary'})+A.button(t('Save review & handover','บันทึกการตรวจและส่งมอบ'),'guest-night-save',{kind:'primary',icon:'save'}),{type:'guest-night-form',id:token,size:'wide',returnTask:context.returnTask,returnRecord:context.returnRecord});
  };

  G.captureAuditDraft = () => { const form = document.getElementById('guest-audit-form'); if (form) { const draft = G.auditDrafts.get(form.dataset.token); if (draft) { draft.values = formValues(form); A.saved.guestAuditDrafts ||= {}; A.saved.guestAuditDrafts[draft.propertyId] = A.clone(draft); A.persist(); } } };
  G.saveAudit = () => {
    const form = document.getElementById('guest-audit-form'); if (!form) return;
    G.captureAuditDraft();
    const draft = G.auditDrafts.get(form.dataset.token), data = draft.values, snapshot = draft.snapshot, propertyId = draft.propertyId, errors = [];
    const existing = A.scoped('nightAudits',propertyId).find(row => row.date === snapshot.date); if (existing) return G.openAudit(existing.id);
    if (snapshot.date !== A.today() || G.auditSnapshot(propertyId).signature !== snapshot.signature) errors.push(t('The source records changed. Refresh the snapshot and review the checks again.','ข้อมูลต้นทางเปลี่ยนไป โปรดอ่านข้อมูลใหม่และตรวจแต่ละข้ออีกครั้ง'));
    if (A.person(data.outgoingId)?.propertyId !== propertyId || A.person(data.incomingId)?.propertyId !== propertyId || data.outgoingId === data.incomingId) errors.push(t('Choose different outgoing and incoming employees from this hotel.','เลือกพนักงานส่งและรับกะคนละคนจากโรงแรมนี้'));
    if (!reviewers(propertyId).some(person => person.id === data.reviewerId)) errors.push(t('Choose the reviewing supervisor from this hotel.','เลือกหัวหน้างานผู้ตรวจจากโรงแรมนี้'));
    for (const check of snapshot.checks) {
      const result = data['result-'+check.key], note = String(data['note-'+check.key] || '').trim();
      if (!['clear','exception'].includes(result) || check.findings.length && result !== 'exception') errors.push(textOf(check.title)+': '+t('review the result and carry unresolved findings.','ตรวจผลและส่งต่อข้อค้นพบที่ยังค้าง'));
      if (result === 'exception' && note.length < 10) errors.push(textOf(check.title)+': '+t('add a follow-up note of at least 10 characters.','เพิ่มบันทึกติดตามอย่างน้อย 10 ตัวอักษร'));
    }
    if (String(data.reviewerNotes || '').trim().length < 30) errors.push(t('Add supervisor notes of at least 30 characters.','เพิ่มบันทึกหัวหน้างานอย่างน้อย 30 ตัวอักษร'));
    if (errors.length) { document.getElementById('guest-audit-error').textContent = errors.join(' '); return; }
    const now = A.now(), handoverId = draft.id+'-HANDOVER';
    const checks = snapshot.checks.map(check => ({...check,result:data['result-'+check.key],reviewNote:String(data['note-'+check.key] || '').trim()}));
    const audit = {id:draft.id,propertyId,date:snapshot.date,title:'Night audit · '+snapshot.date,description:'Reviewed operating checks and named shift handover. Exceptions are carried to the incoming employee; no revenue or payment is posted.',status:'awaiting_acknowledgement',outgoingId:data.outgoingId,incomingId:data.incomingId,reviewerId:data.reviewerId,reviewerNotes:data.reviewerNotes.trim(),checks,exceptionCount:snapshot.exceptionCount,carriedCheckCount:checks.filter(check => check.result === 'exception').length,ledgerSummary:snapshot.ledgerSummary,receiptSummary:snapshot.receiptSummary,sourceSignature:snapshot.signature,handoverId,createdAt:now,isDemo:true,sourceId:'LOCAL-NIGHT-REVIEW-'+draft.id};
    const handover = {id:handoverId,propertyId,departmentId:propertyId+'-rooms',title:'Night audit handover · '+snapshot.date,description:audit.reviewerNotes+'\n'+checks.filter(check => check.result === 'exception').map(check => check.title.en+': '+check.reviewNote).join('\n'),date:snapshot.date,status:'awaiting_acknowledgement',ownerId:data.incomingId,outgoingId:data.outgoingId,incomingId:data.incomingId,reviewerId:data.reviewerId,auditId:audit.id,exceptionCount:snapshot.exceptionCount,createdAt:now,isDemo:true,sourceId:'LOCAL-NIGHT-HANDOVER-'+audit.id};
    if (G.commit(() => { A.add('nightAudits',audit); A.add('handovers',handover); if (A.saved.guestAuditDrafts) delete A.saved.guestAuditDrafts[propertyId]; A.log('Saved night audit and handover with '+audit.carriedCheckCount+' checks carried forward',audit.id,propertyId); })) { G.auditDrafts.delete(draft.token); G.openAudit(audit.id); A.toast(t('Review and handover saved. Ledger and payment records are unchanged.','บันทึกการตรวจและส่งมอบแล้ว บัญชีและรายการรับเงินไม่เปลี่ยน')); }
  };

  G.openAudit = (id,context={}) => {
    const row = A.row('nightAudits',id); if (!row) return;
    const handover = A.row('handovers',row.handoverId), parent = {collection:'nightAudits',id};
    A.dialog(t('Night audit review','การตรวจรอบกลางคืน'),`<div class="task-labels"><span class="scope-pill">${e(A.scopeName(row.propertyId))}</span>${A.badge(G.auditLabel(row.status),row.status === 'acknowledged' ? 'green' : 'amber')}</div><p class="record-description">${A.date(row.date)} · ${row.checks.length} ${t('checks reviewed','ข้อที่ตรวจ')} · ${row.exceptionCount} ${t('source findings carried','ข้อค้นพบจากต้นทางที่ส่งต่อ')}</p><div class="record-grid">${[[t('Outgoing employee','ผู้ส่งกะ'),A.personName(row.outgoingId)],[t('Incoming employee','ผู้รับกะ'),A.personName(row.incomingId)],[t('Reviewing supervisor','หัวหน้างานผู้ตรวจ'),A.personName(row.reviewerId)],[t('Saved','บันทึกเมื่อ'),A.date(row.createdAt)+' '+A.time(row.createdAt)]].map(([label,value]) => `<div class="record-field"><label>${e(label)}</label><span>${e(value)}</span></div>`).join('')}</div><section class="detail-section"><h2>${t('Supervisor review and next-shift priorities','ผลตรวจหัวหน้างานและงานสำคัญของกะถัดไป')}</h2><p class="record-description" style="white-space:pre-wrap">${e(row.reviewerNotes)}</p></section>${row.checks.map(check => `<section class="detail-section"><h2>${e(textOf(check.title))}</h2>${A.badge(check.result === 'exception' ? t('Carried to incoming shift','ส่งต่อกะถัดไป') : t('Reviewed clear','ตรวจแล้วไม่มีข้อค้าง'),check.result === 'exception' ? 'amber' : 'green')}<p class="record-description">${e(check.reviewNote || textOf(check.summary))}</p>${G.checkCard(check,parent)}</section>`).join('')}<section class="detail-section"><h2>${t('Shift acknowledgement','การรับทราบส่งมอบกะ')}</h2>${handover?.status === 'acknowledged' ? `<p class="record-description">${e(A.personName(handover.acknowledgedById))} · ${A.date(handover.acknowledgedAt)} ${A.time(handover.acknowledgedAt)}<br>${e(handover.acknowledgementNote)}</p>` : `<p class="record-description">${t('The named incoming employee has not acknowledged this handover. Existing exceptions remain visible.','พนักงานรับกะที่ระบุยังไม่รับทราบการส่งมอบ ข้อยกเว้นเดิมยังแสดงอยู่')}</p>`}</section><div class="trace-box">${t('Saved source snapshot. Acknowledgement does not resolve the source exception, post revenue or release a room.','ภาพรวมข้อมูลต้นทางที่บันทึก การรับทราบไม่แก้ข้อยกเว้น ไม่ลงรายได้ และไม่ปล่อยห้อง')}<br>${e(row.sourceId)}</div>`,handover?.status !== 'acknowledged' ? A.button(t('Record incoming acknowledgement','บันทึกการรับทราบของกะถัดไป'),'guest-night-ack',{id,kind:'primary'}) : '',{type:'record',collection:'nightAudits',id,size:'wide',returnTask:context.returnTask,returnRecord:context.returnRecord});
  };
  G.acknowledgeForm = id => {
    const audit = A.row('nightAudits',id), handover = audit && A.row('handovers',audit.handoverId); if (!audit || !handover) return;
    if (handover.status === 'acknowledged') return G.openAudit(id);
    A.dialog(t('Acknowledge the incoming handover','รับทราบการส่งมอบกะ'),`<form id="guest-audit-ack-form" data-id="${e(id)}"><p class="record-description">${e(A.scopeName(audit.propertyId))} · ${A.date(audit.date)}<br>${t('Incoming employee','พนักงานรับกะ')}: <strong>${e(A.personName(audit.incomingId))}</strong><br>${audit.carriedCheckCount} ${t('checks have exceptions carried forward.','ข้อมีข้อยกเว้นส่งต่อ')}</p><div class="field"><label>${t('Acknowledgement and immediate next actions','บันทึกรับทราบและสิ่งที่จะดำเนินการต่อ')} *</label><textarea name="note" rows="5" minlength="20" required></textarea><span class="hint">${t('Record the named incoming employee’s acknowledgement. This is a local demo record, not authenticated sign-in.','บันทึกการรับทราบของพนักงานรับกะที่ระบุ เป็นข้อมูลสาธิตในเครื่อง ไม่ใช่การยืนยันตัวตน')}</span></div><div class="form-error" id="guest-audit-ack-error" role="alert"></div></form>`,A.button(t('Save acknowledgement','บันทึกการรับทราบ'),'guest-night-ack-save',{kind:'primary'}),{returnRecord:{collection:'nightAudits',id}});
  };
  G.saveAcknowledgement = () => {
    const form = document.getElementById('guest-audit-ack-form'), audit = form && A.row('nightAudits',form.dataset.id); if (!audit) return;
    const note = String(new FormData(form).get('note') || '').trim(), handover = A.row('handovers',audit.handoverId);
    if (note.length < 20) { document.getElementById('guest-audit-ack-error').textContent = t('Add an acknowledgement of at least 20 characters.','เพิ่มบันทึกรับทราบอย่างน้อย 20 ตัวอักษร'); return; }
    if (handover.status === 'acknowledged') return G.openAudit(audit.id);
    const values = {status:'acknowledged',acknowledgedAt:A.now(),acknowledgedById:audit.incomingId,acknowledgementNote:note};
    if (G.commit(() => { A.patch('handovers',handover.id,values); A.patch('nightAudits',audit.id,values); A.log('Incoming night-audit handover acknowledged by '+A.personName(audit.incomingId),audit.id,audit.propertyId); })) { G.openAudit(audit.id); A.toast(t('Acknowledgement saved; source exceptions remain traceable.','บันทึกการรับทราบแล้ว ข้อยกเว้นต้นทางยังตรวจสอบได้')); }
  };

  G.openSource = node => {
    const collection = node.dataset.collection, id = node.dataset.id, current = A.ui.drawer;
    const parent = node.dataset.parent ? {collection:node.dataset.parent,id:node.dataset.parentId,returnRecord:current?.returnRecord || null,returnTask:current?.returnTask || null} : null;
    if (parent?.collection === 'nightAuditDrafts') G.captureAuditDraft();
    if (collection === 'tasks') {
      if (parent) A.ui.drawer = {type:'record',...parent};
      A.openTask(id);
      return;
    }
    if (collection === 'reservations') return A.frontOffice.openReservation(id,{returnRecord:parent});
    A.openRecord(collection,id,null,{returnRecord:parent});
  };

  const previousView = A.recordsView;
  A.recordsView = (collection,predicate) => collection === 'guestDirectory' ? G.directoryView() : collection === 'conciergeRequests' ? G.conciergeView() : collection === 'nightAudits' ? G.nightView() : previousView(collection,predicate);
  const previousSpecial = A.openSpecialRecord;
  A.openSpecialRecord = (collection,id,returnTask,context={}) => {
    if (collection === 'guestDirectory') { G.openGuest(id,{...context,returnTask}); return true; }
    if (collection === 'nightAudits') { G.openAudit(id,{...context,returnTask}); return true; }
    if (collection === 'nightAuditDrafts') { G.syncAuditDrafts(); const draft = G.auditDrafts.get(id); if (draft) G.auditForm(draft.propertyId,id,{...context,returnTask}); return true; }
    if (collection === 'handovers' && A.row('handovers',id)?.auditId) { G.openAudit(A.row('handovers',id).auditId,{...context,returnTask}); return true; }
    if (collection === 'conciergeRequests') { A.openTask(id); return true; }
    return previousSpecial ? previousSpecial(collection,id,returnTask,context) : false;
  };
  const previousDepartment = A.departmentContent;
  A.departmentContent = (code,tab) => code === 'guest' && tab === 'directory' ? G.directoryView() : code === 'guest' && (tab === 'concierge' || tab === 'requests') ? G.conciergeView() : code === 'rooms' && tab === 'night-audit' ? G.nightView() : previousDepartment(code,tab);
  for (const [code,tab] of [['guest',['directory','Guest directory','รายชื่อแขก']],['guest',['concierge','Concierge','คอนเซียร์จ']],['rooms',['night-audit','Night audit','ตรวจรอบกลางคืน']]]) if (!A.departmentTabs[code].some(item => item[0] === tab[0])) A.departmentTabs[code].push(tab);
  for (const [id,name,department] of [['guestDirectory','Guest directory','guest'],['conciergeRequests','Concierge requests','guest'],['nightAudits','Night audit reviews','rooms']]) if (!A.seed.registerCatalog.some(row => row.id === id)) A.seed.registerCatalog.push({id,name,department});

  A.actionHandlers ||= {};
  const handlers = {
    'guest-request-new': node => G.requestForm({propertyId:node.dataset.property,reservationId:node.dataset.id}),
    'guest-request-inbox': node => G.requestForm({sourceInboxId:node.dataset.id}),
    'guest-request-save': () => G.saveRequest(),
    'guest-source': node => G.openSource(node),
    'guest-night-hotel': node => A.navigate(node.dataset.id,'departments','rooms',{tab:'night-audit'}),
    'guest-night-new': node => G.auditForm(node.dataset.property || A.ui.route.scope),
    'guest-night-save': () => G.saveAudit(),
    'guest-night-refresh': node => { G.captureAuditDraft(); const draft = G.auditDrafts.get(node.dataset.id); draft.snapshot = G.auditSnapshot(draft.propertyId); for (const key of Object.keys(draft.values)) if (key.startsWith('result-')) delete draft.values[key]; G.auditForm(draft.propertyId,draft.token); },
    'guest-night-ack': node => G.acknowledgeForm(node.dataset.id),
    'guest-night-ack-save': () => G.saveAcknowledgement()
  };
  for (const [name,handler] of Object.entries(handlers)) A.actionHandlers[name] = node => { handler(node); return true; };
  const previousAccept = A.actionHandlers['handover-accept'];
  A.actionHandlers['handover-accept'] = node => { const row = A.row('handovers',node.dataset.id); if (row?.auditId) { G.acknowledgeForm(row.auditId); return true; } return previousAccept ? previousAccept(node) : false; };
  document.addEventListener('input',event => {
    const form = event.target.closest?.('#guest-request-form');
    if (form) { A.saved.guestOpsDrafts ||= {}; A.saved.guestOpsDrafts[form.dataset.key] = {...formValues(form),taskId:form.dataset.taskId}; A.persist(); }
    if (event.target.closest?.('#guest-audit-form')) G.captureAuditDraft();
  });
  document.addEventListener('change',event => {
    if (event.target.id === 'guest-request-stay') { const form = event.target.closest('form'), stay = A.row('reservations',event.target.value); if (stay) form.elements.location.value = 'Room '+A.row('rooms',stay.roomId)?.number; form.dispatchEvent(new Event('input',{bubbles:true})); }
  });
  if (A.ui.route && A.render) A.render();
})();
