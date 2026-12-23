/* ORBIT 14: direct department access and person-first reporting relationships.
 * Reuses recorded departments, people and canonical work; does not create staff,
 * change task reducers, edit organisation rules, or replace specialist tools. */
(function () {
  'use strict';
  const A = window.Orbit, R = A.release12, H = A.actionHandlers, e = A.e, t = A.t;
  const previousDepartment = A.department, previousPeople = A.people;
  const previousStaffProfile = H['v5-org-person'];
  const route = () => A.ui.route || { scope: 'group', page: 'home', sub: '', q: {} };
  const q = () => route().q || {};
  const scope = () => route().scope;
  const isStaff = () => route().page === 'staff' || A.BUILD.mode === 'staff';
  const definition = code => A.seed.departmentDefinitions.find(d => d.code === code);
  const departmentName = code => { const d = definition(code); return d ? t(d.name, d.nameTh) : code; };
  const role = p => p ? t(p.role || p.title, p.roleTh || p.titleTh) : '';
  const button = (label, action, attrs = '', kind = 'secondary') => A.button(label, action, { attrs, kind });
  const go = (label, page, sub = '', query = {}, property = scope(), kind = 'secondary') => button(label, 'v12-go', `data-page="${e(page)}" data-sub="${e(sub)}" data-scope="${e(property)}" data-query="${e(JSON.stringify(query))}"`, kind);
  const personButton = (p, extra = '', avatar = true) => p ? `<button type="button" class="r14-person-link" data-action="people-person" data-id="${e(p.id)}">${avatar ? A.avatar(p.id) : ''}<span><strong>${e(A.personName(p.id))}</strong>${extra ? `<small>${e(extra)}</small>` : ''}</span></button>` : `<span class="r14-muted">${t('No named person recorded', 'ยังไม่ระบุผู้รับผิดชอบ')}</span>`;
  const sourceNote = () => `<p class="r14-source">${t('Fictional demonstration records', 'ข้อมูลสมมติสำหรับสาธิต')} · ${e(A.date(R.DATE))} · 10:30 ${t('Bangkok', 'กรุงเทพฯ')}. ${t('Work counts are recorded obligations, not performance scores.', 'จำนวนงานคือภาระงานที่บันทึก ไม่ใช่คะแนนผลงาน')}</p>`;
  const pageHead = (eyebrow, title, description, actions = '') => `<header class="r14-page-heading"><div><span class="v9-eyebrow">${e(eyebrow)}</span><h1>${e(title)}</h1>${description ? `<p>${e(description)}</p>` : ''}</div><div class="r14-actions">${actions}</div></header>`;
  const panel = (title, body, actions = '') => `<section class="r14-panel"><header><h2>${e(title)}</h2>${actions}</header>${body}</section>`;
  const empty = (title, description) => `<div class="r14-empty"><strong>${e(title)}</strong>${description ? `<p>${e(description)}</p>` : ''}</div>`;
  const reviewState = w => ['review', 'in_review', 'awaiting_approval', 'pending'].includes(w.status);
  const blockedState = w => ['blocked', 'returned', 'waiting'].includes(w.status);
  const workLabel = w => ({ assignment: t('Assignment', 'งานมอบหมาย'), ticket: t('Operational ticket', 'ใบงานปฏิบัติการ'), 'case-step': t('Case obligation', 'ขั้นตอนของเคส'), case: t('Case', 'เคส') })[w.kind] || w.kind;
  const stateLabel = state => ({ assigned: t('To do', 'รอดำเนินการ'), returned: t('Changes requested', 'ต้องแก้ไข'), review: t('Ready for review', 'รอตรวจสอบ'), blocked: t('Needs help', 'ต้องการความช่วยเหลือ'), waiting: t('Waiting', 'รอขั้นตอนก่อนหน้า'), planned: t('Planned', 'วางแผนแล้ว'), published: t('Published', 'ประกาศแล้ว') })[state] || A.statusLabel(state);
  const normalize = value => String(value || '').toLocaleLowerCase().trim();
  const safeDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && Number.isFinite(Date.parse(value)) ? value : R.DATE;
  const workDepartment = w => w.departmentCode || w.row?.departmentCode || A.dept(w.row?.departmentId)?.code || '';
  const workAllowed = w => { const actor = R.actor(); return R.canManage(actor, w.propertyId, workDepartment(w)) || w.assigneeId === actor?.id || w.reviewerId === actor?.id; };

  function snapshot(selected = scope()) {
    const people = R.people(selected), departments = R.rows('departments', selected);
    const work = R.workIndex(selected).filter(workAllowed);
    return { scope: selected, people, departments, work, positions: R.rows('positions', selected), availability: new Map(people.map(p => [p.id, R.availability(p.id)])) };
  }

  function departmentData(code, snap = snapshot()) {
    const people = snap.people.filter(p => p.departmentCode === code), ids = new Set(people.map(p => p.id));
    const records = snap.departments.filter(d => d.code === code);
    const heads = [...new Set(records.map(d => d.managerId).filter(Boolean))].map(id => A.person(id)).filter(p => p && p.status === 'active');
    const work = snap.work.filter(w => workDepartment(w) === code);
    const open = work.filter(w => !R.closed(w));
    const onDuty = people.filter(p => { const av = snap.availability.get(p.id); return av?.state === 'on_shift' && (snap.scope === 'group' || av.observed?.propertyId === snap.scope); });
    const local = people.filter(p => snap.scope === 'group' ? p.propertyId !== 'group' : p.propertyId === snap.scope);
    return { code, definition: definition(code), records, people, ids, heads, work, open, onDuty, local, shared: people.filter(p => !local.includes(p)), review: open.filter(reviewState), blocked: open.filter(blockedState), positions: snap.positions.filter(p => p.departmentCode === code) };
  }

  function departmentList(snap = snapshot()) {
    const codes = new Set([...snap.departments.map(d => d.code), ...snap.people.map(p => p.departmentCode)]);
    return A.seed.departmentDefinitions.filter(d => codes.has(d.code)).map(d => departmentData(d.code, snap));
  }

  function departmentLink(label, code, view = 'overview', kind = 'ghost') {
    return go(label, 'departments', code, { deptView: view }, scope(), kind);
  }

  function directory() {
    if (isStaff()) return '';
    const snap = snapshot(), all = departmentList(snap), term = normalize(q().departmentSearch);
    const found = all.filter(d => !term || normalize([d.definition.name, d.definition.nameTh, d.definition.purpose, ...d.heads.flatMap(p => [p.name, p.nameTh, p.role])].join(' ')).includes(term));
    const labels = [t('Department', 'แผนก'), t('Named leads', 'หัวหน้าที่ระบุ'), t('People', 'บุคลากร'), t('Clocked in here', 'ลงเวลาในขอบเขตนี้'), t('Open work', 'งานที่เปิด'), t('Needs attention', 'ต้องติดตาม')];
    const rows = found.map(d => `<tr role="row" data-department="${e(d.code)}"><td role="cell" data-label="${e(labels[0])}"><div class="r14-department-name">${departmentLink(t(d.definition.name, d.definition.nameTh), d.code)}<small>${e(t(d.definition.purpose, d.definition.purposeTh) || '')}</small></div></td><td role="cell" data-label="${e(labels[1])}"><div class="r14-leads">${d.heads.length ? d.heads.map(p => personButton(p, p.propertyId === 'group' ? t('Group / shared service', 'ส่วนกลาง / งานร่วม') : A.scopeName(p.propertyId), false)).join('') : `<span class="r14-muted">${t('Lead not recorded', 'ยังไม่ระบุหัวหน้า')}</span>`}</div></td><td role="cell" data-label="${e(labels[2])}">${departmentLink(A.n(d.people.length), d.code, 'team')}<small>${d.local.length} ${t('local', 'ประจำ')} · ${d.shared.length} ${t('shared / group', 'ส่วนกลาง')}</small></td><td role="cell" data-label="${e(labels[3])}">${departmentLink(A.n(d.onDuty.length), d.code, 'schedule')}</td><td role="cell" data-label="${e(labels[4])}">${departmentLink(A.n(d.open.length), d.code, 'tasks')}</td><td role="cell" data-label="${e(labels[5])}"><span class="r14-attention ${d.review.length || d.blocked.length ? 'has-items' : ''}">${d.review.length} ${t('review', 'รอตรวจ')}<br>${d.blocked.length} ${t('blocked / waiting', 'ติดขัด / รอ')}</span></td></tr>`).join('');
    return `<div class="v9-owner-page r14-departments">${pageHead(t('YOUR ORGANISATION', 'องค์กรของคุณ'), t('Every department, easy to reach.', 'เข้าถึงทุกแผนกได้ง่าย'), A.scopeName(), go(t('People & reporting lines', 'บุคลากรและสายบังคับบัญชา'), 'people', '', { tab: 'organization' }) + go(t('All tasks', 'งานทั้งหมด'), 'work'))}<div class="r14-filterbar"><label><span>${t('Find a department or lead', 'ค้นหาแผนกหรือหัวหน้า')}</span><input id="r14-department-search" type="search" data-filter="departmentSearch" value="${e(q().departmentSearch || '')}" placeholder="${e(t('Engineering, Marketing, a name…', 'วิศวกรรม การตลาด หรือชื่อบุคคล…'))}"></label><p role="status">${found.length} / ${all.length} ${t('departments', 'แผนก')}<small>${t('Open any number to inspect its records.', 'เปิดตัวเลขเพื่อดูรายการที่เกี่ยวข้อง')}</small></p>${term ? go(t('Clear search', 'ล้างการค้นหา'), 'departments', '', {}, scope(), 'ghost') : ''}</div><div class="r14-table-wrap"><table class="r14-data-table r14-department-table" role="table"><caption class="sr-only">${t('Departments with their leads, people and current work', 'แผนกพร้อมหัวหน้า บุคลากร และงานปัจจุบัน')}</caption><thead role="rowgroup"><tr role="row">${labels.map(label => `<th scope="col" role="columnheader">${e(label)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${rows}</tbody></table>${!found.length ? empty(t('No matching departments', 'ไม่พบแผนกที่ตรงกัน'), t('Search by department, lead or responsibility, or clear the search.', 'ค้นหาด้วยชื่อแผนก หัวหน้า หรือหน้าที่ หรือล้างการค้นหา')) : ''}</div><div class="r14-related"><strong>${t('Related operating areas', 'พื้นที่ปฏิบัติงานที่เกี่ยวข้อง')}</strong>${go(t('Energy & water', 'พลังงานและน้ำ'), 'departments', 'energy')}${go(t('Property operations', 'การปฏิบัติงานของโรงแรม'), 'home', '', { view: 'hotels' })}${go(t('Reports & evidence', 'รายงานและหลักฐาน'), 'reports')}</div>${sourceNote()}<p class="r14-source">${t('Shared colleagues can serve several hotels. Counts are distinct people in this scope, not staffing FTE. Department leads use the saved organisation records.', 'บุคลากรส่วนกลางอาจดูแลหลายโรงแรม ตัวเลขนับคนที่ไม่ซ้ำในขอบเขตนี้ ไม่ใช่ FTE หัวหน้ามาจากข้อมูลองค์กรที่บันทึกไว้')}</p></div>`;
  }

  function compactPersonRow(person, snap, options = {}) {
    const av = snap.availability.get(person.id) || R.availability(person.id), manager = A.person(person.managerId);
    const assigned = snap.work.filter(w => w.assigneeId === person.id && !R.closed(w));
    const direct = snap.people.filter(p => p.managerId === person.id);
    return `<li class="r14-person-row">${personButton(person, role(person))}<div class="r14-person-report"><small>${t('Reports to', 'รายงานต่อ')}</small>${manager ? personButton(manager, '', false) : `<span>${t('No manager recorded', 'ไม่มีผู้บังคับบัญชาที่บันทึก')}</span>`}</div><div class="r14-person-state">${A.badge(av.label, av.tone)}<small>${assigned.length} ${t('assigned work open', 'งานมอบหมายที่เปิด')}</small></div><div class="r14-person-tools">${options.org ? button(t('Explore team', 'ดูสายทีม') + ` (${direct.length})`, 'r14-org-focus', `data-id="${e(person.id)}"`, 'ghost') : button(t('View profile', 'ดูโปรไฟล์'), 'people-person', `data-id="${e(person.id)}"`, 'ghost')}${person.positionId ? button(t('Position', 'ตำแหน่ง'), 'v12-position', `data-id="${e(person.positionId)}"`, 'ghost') : ''}</div></li>`;
  }

  function pagination(count, size) {
    const pages = Math.max(1, Math.ceil(count / size)), page = Math.max(1, Math.min(Number(q().p) || 1, pages));
    return { page, start: (page - 1) * size, end: page * size, html: pages > 1 ? `<nav class="r14-pagination" aria-label="${e(t('Result pages', 'หน้าผลลัพธ์'))}">${button(t('Previous', 'ก่อนหน้า'), 'filter', `data-key="p" data-value="${page - 1}" ${page === 1 ? 'disabled' : ''}`)}<span>${t('Page', 'หน้า')} ${page} / ${pages}</span>${button(t('Next', 'ถัดไป'), 'filter', `data-key="p" data-value="${page + 1}" ${page === pages ? 'disabled' : ''}`)}</nav>` : '' };
  }

  function workRows(work, limit = 12) {
    return `<div class="r14-work-list">${work.slice(0, limit).map(w => `<button type="button" class="r14-work-row" data-action="v12-work-open" data-kind="${e(w.kind)}" data-id="${e(w.id)}" data-case="${e(w.caseId || '')}"><span><strong>${e(w.title)}</strong><small>${e(A.personName(w.assigneeId))} · ${e(workLabel(w))} · ${e(A.scopeName(w.propertyId))}</small><small>${t('Reviewer', 'ผู้ตรวจ')}: ${w.reviewerId ? e(A.personName(w.reviewerId)) : t('Not recorded', 'ยังไม่ระบุ')}${w.dueAt ? ` · ${t('Due', 'กำหนด')} ${e(A.date(w.dueAt))}${String(w.dueAt).length > 10 ? ' ' + e(A.time(w.dueAt)) : ''}` : ''}</small></span>${A.badge(stateLabel(w.status), A.statusTone(w.status))}</button>`).join('')}</div>`;
  }

  function departmentTabs(code, selected) {
    return `<nav class="r14-section-tabs" aria-label="${e(t('Department sections', 'หัวข้อแผนก'))}">${[['overview', 'Overview', 'ภาพรวม'], ['team', 'Team', 'ทีม'], ['tasks', 'Tasks', 'งาน'], ['schedule', 'Schedule', 'ตารางงาน'], ['records', 'Records & tools', 'ข้อมูลและเครื่องมือ']].map(([id, en, th]) => `<button type="button" data-action="r14-dept-section" data-code="${e(code)}" data-view="${id}" class="${selected === id ? 'selected' : ''}" ${selected === id ? 'aria-current="page"' : ''}>${t(en, th)}</button>`).join('')}</nav>`;
  }

  function departmentOverview(d, snap) {
    const stats = [[d.people.length, t('People', 'บุคลากร'), 'team'], [d.open.length, t('Open work', 'งานที่เปิด'), 'tasks'], [d.review.length, t('Ready for review', 'รอตรวจสอบ'), 'tasks'], [d.onDuty.length, t('Clocked in here', 'ลงเวลาในขอบเขตนี้'), 'schedule']];
    const nativeTabs = A.departmentTabs[d.code] || [];
    const recentUpdates = R.rows('dailyUpdates', snap.scope).filter(x => d.ids.has(x.personId) && x.status === 'submitted').sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
    const attention = [...d.open].sort((a, b) => Number(blockedState(b) || reviewState(b)) - Number(blockedState(a) || reviewState(a))).slice(0, 6);
    return `<div class="r14-stat-strip">${stats.map(([value, label, view]) => `<button type="button" data-action="r14-dept-section" data-code="${e(d.code)}" data-view="${view}"><strong>${A.n(value)}</strong><span>${e(label)}</span></button>`).join('')}</div><div class="r14-columns">${panel(t('Responsible people', 'ผู้รับผิดชอบ'), `<div class="r14-head-list">${d.heads.map(p => `<div>${personButton(p, role(p))}<small>${e(p.propertyId === 'group' ? t('Group / shared service', 'ส่วนกลาง / งานร่วม') : A.scopeName(p.propertyId))}</small></div>`).join('') || empty(t('No department lead recorded', 'ยังไม่ระบุหัวหน้าแผนก'), t('Open the organisation record to confirm responsibility.', 'เปิดข้อมูลองค์กรเพื่อยืนยันผู้รับผิดชอบ'))}</div>`, departmentLink(t('Everyone in this team', 'ทุกคนในทีมนี้'), d.code, 'team'))}${panel(t('Tools for this department', 'เครื่องมือสำหรับแผนกนี้'), `<div class="r14-tool-links">${nativeTabs.filter(tab => tab[0] !== 'today').map(([id, en, th]) => go(t(en, th), 'departments', d.code, { deptView: 'records', tab: id })).join('')}${go(t('Open department records', 'เปิดข้อมูลแผนก'), 'departments', d.code, { deptView: 'records' })}</div>`)}</div>${panel(t('Work needing follow-through', 'งานที่ต้องดำเนินการต่อ'), attention.length ? workRows(attention) : empty(t('No open obligations recorded', 'ไม่มีภาระงานที่เปิด'), t('New assignments and operational cases will appear here when recorded.', 'งานมอบหมายและเคสปฏิบัติการใหม่จะแสดงเมื่อบันทึก')), departmentLink(t('All department tasks', 'งานทั้งหมดของแผนก'), d.code, 'tasks'))}${panel(t('Latest submitted updates', 'สรุปที่ส่งล่าสุด'), recentUpdates.length ? `<ul class="r14-update-list">${recentUpdates.map(row => `<li>${personButton(A.person(row.personId), A.date(row.date))}<p>${e(row.achieved || row.goal || t('Open the profile to read the submitted update.', 'เปิดโปรไฟล์เพื่ออ่านสรุปที่ส่ง'))}</p>${row.blocker ? `<small>${t('Needs help', 'ต้องการความช่วยเหลือ')}: ${e(row.blocker)}</small>` : ''}</li>`).join('')}</ul>` : empty(t('No submitted updates in this scope', 'ยังไม่มีสรุปที่ส่งในขอบเขตนี้'), t('Employee drafts remain private. A submitted update appears with its author and date.', 'ฉบับร่างยังเป็นส่วนตัว สรุปที่ส่งจะแสดงชื่อผู้เขียนและวันที่')))}${sourceNote()}`;
  }

  function departmentTeam(d, snap) {
    const term = normalize(q().teamSearch), found = d.people.filter(p => !term || normalize([p.name, p.nameTh, p.role, p.roleTh, p.employeeCode, A.personName(p.managerId)].join(' ')).includes(term)).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const page = pagination(found.length, 18);
    return `<div class="r14-filterbar"><label><span>${t('Find a person, role or manager', 'ค้นหาบุคคล ตำแหน่ง หรือผู้บังคับบัญชา')}</span><input id="r14-team-search" type="search" data-filter="teamSearch" value="${e(q().teamSearch || '')}"></label><p role="status">${found.length} ${t('people', 'คน')}<small>${d.local.length} ${t('local', 'ประจำ')} · ${d.shared.length} ${t('shared / group', 'ส่วนกลาง')}</small></p>${go(t('Reporting lines', 'สายบังคับบัญชา'), 'people', '', { tab: 'organization', orgDept: d.code })}</div><ul class="r14-person-list">${found.slice(page.start, page.end).map(p => compactPersonRow(p, snap)).join('')}</ul>${!found.length ? empty(t('No matching people', 'ไม่พบพนักงานที่ตรงกัน'), t('Clear the search or confirm the department assignment.', 'ล้างการค้นหาหรือตรวจสอบการสังกัดแผนก')) : ''}${page.html}${sourceNote()}`;
  }

  function departmentTasks(d) {
    const term = normalize(q().departmentWorkSearch), state = q().departmentWorkState || 'open';
    const list = d.work.filter(w => state === 'all' || state === 'review' ? (state === 'all' || reviewState(w) && !R.closed(w)) : state === 'blocked' ? blockedState(w) && !R.closed(w) : !R.closed(w)).filter(w => !term || normalize([w.title, w.id, A.personName(w.assigneeId), A.personName(w.reviewerId)].join(' ')).includes(term));
    const page = pagination(list.length, 20);
    return `<div class="r14-filterbar"><label><span>${t('Find work or a responsible person', 'ค้นหางานหรือผู้รับผิดชอบ')}</span><input id="r14-department-work-search" type="search" data-filter="departmentWorkSearch" value="${e(q().departmentWorkSearch || '')}"></label><label><span>${t('Show', 'แสดง')}</span><select data-filter="departmentWorkState">${[['open', 'Open work', 'งานที่เปิด'], ['review', 'Ready for review', 'รอตรวจสอบ'], ['blocked', 'Blocked / waiting', 'ติดขัด / รอ'], ['all', 'Include completed history', 'รวมประวัติที่เสร็จแล้ว']].map(([id, en, th]) => `<option value="${id}" ${state === id ? 'selected' : ''}>${t(en, th)}</option>`).join('')}</select></label>${go(t('Full filters & export', 'ตัวกรองและส่งออก'), 'work', '', { dept: d.code, queue: state === 'all' ? 'all' : state === 'review' ? 'review' : 'open' })}${button(t('Assign work', 'มอบหมายงาน'), 'v8-assign', '', 'primary')}</div><p class="r14-result-count" role="status">${list.length} ${t('matching obligations', 'ภาระงานที่ตรงกัน')}</p>${list.length ? workRows(list.slice(page.start, page.end), 20) : empty(t('No matching work', 'ไม่พบงานที่ตรงกัน'), t('Change the filter or open completed history. No work has been hidden or deleted.', 'เปลี่ยนตัวกรองหรือเปิดประวัติงานที่เสร็จแล้ว'))}${page.html}${sourceNote()}`;
  }

  function departmentSchedule(d, snap) {
    const date = safeDay(q().departmentDate), start = date + 'T00:00:00+07:00', end = R.day(date) + 'T00:00:00+07:00';
    const rows = R.rows('roster', snap.scope).filter(row => d.ids.has(row.personId) && row.startsAt && row.endsAt && R.overlap(row.startsAt, row.endsAt, start, end)).sort((a, b) => a.startsAt.localeCompare(b.startsAt) || A.personName(a.personId).localeCompare(A.personName(b.personId)));
    const page = pagination(rows.length, 24);
    const dueWork = d.open.filter(w => R.workDueDay(w.dueAt) === date);
    const scheduleTool = ({ commercial: ['calendar', 'Campaign calendar', 'ปฏิทินแคมเปญ'], housekeeping: ['schedule', 'Cleaning schedule', 'ตารางทำความสะอาด'], engineering: ['preventive', 'Preventive maintenance', 'แผนบำรุงรักษา'], rooms: ['reservations', 'Arrivals & departures', 'เช็กอินและเช็กเอาต์'], guest: ['events', 'Events', 'กิจกรรม'] })[d.code];
    return `<div class="r14-filterbar"><label><span>${t('Shift date · Bangkok', 'วันที่กะ · กรุงเทพฯ')}</span><input type="date" data-filter="departmentDate" value="${e(date)}"></label><p role="status">${rows.length} ${t('shift records overlapping this day', 'รายการกะที่ทับซ้อนกับวันนี้')}</p>${go(t('Full roster & leave', 'ตารางกะและการลา'), 'departments', 'people', { deptView: 'records', tab: 'roster' })}${scheduleTool ? go(t(scheduleTool[1], scheduleTool[2]), 'departments', d.code, { deptView: 'records', tab: scheduleTool[0] }) : ''}</div>${panel(t('Work due on this day', 'งานที่ครบกำหนดในวันนี้') + ' · ' + dueWork.length, dueWork.length ? workRows(dueWork) + (dueWork.length > 12 ? go(t('Every task due this day', 'ทุกงานที่ครบกำหนดวันนี้'), 'work', '', { dept: d.code, dueFrom: date, dueTo: date }) : '') : empty(t('No open dated obligations in this snapshot', 'ไม่มีภาระงานที่เปิดและครบกำหนดในวันนี้')), departmentLink(t('All department tasks', 'งานทั้งหมดของแผนก'), d.code, 'tasks'))}<p class="r14-source">${t('Planned shifts and observed attendance are different. Overnight shifts retain their exact start and end. Presence labels use the stated operating snapshot.', 'กะที่วางแผนและการลงเวลาจริงเป็นคนละข้อมูล กะข้ามคืนคงเวลาเริ่มและจบจริง สถานะบุคลากรอ้างอิงเวลาสาธิตที่ระบุ')}</p><ul class="r14-schedule-list">${rows.slice(page.start, page.end).map(row => `<li>${personButton(A.person(row.personId), A.scopeName(row.propertyId))}<div><strong>${e(A.date(row.startsAt))} ${e(A.time(row.startsAt))} – ${e(A.date(row.endsAt))} ${e(A.time(row.endsAt))}</strong><small>${e(row.name || row.shiftName || '')}</small></div><div>${A.badge(stateLabel(row.status), row.status === 'published' ? 'green' : 'neutral')}</div>${button(t('Open shift', 'เปิดกะ'), 'wf-roster-open', `data-id="${e(row.id)}"`, 'ghost')}</li>`).join('')}</ul>${!rows.length ? empty(t('No dated shifts recorded here', 'ไม่มีกะที่ลงวันที่ในส่วนนี้'), t('Choose another date or open the roster. Missing schedules are not evidence of absence.', 'เลือกวันอื่นหรือเปิดตารางกะ การไม่มีตารางไม่ได้หมายถึงขาดงาน')) : ''}${page.html}`;
  }

  function department() {
    const code = route().sub, def = definition(code);
    if (isStaff() || !def) return previousDepartment();
    const view = ['overview', 'team', 'tasks', 'schedule', 'records'].includes(q().deptView) ? q().deptView : q().tab ? 'records' : 'overview';
    const snap = snapshot(), d = departmentData(code, snap);
    const body = view === 'overview' ? departmentOverview(d, snap) : view === 'team' ? departmentTeam(d, snap) : view === 'tasks' ? departmentTasks(d) : view === 'schedule' ? departmentSchedule(d, snap) : `<div class="r14-native-records">${previousDepartment()}</div>`;
    return `<div class="v9-owner-page r14-department-workspace" data-department="${e(code)}" data-department-view="${view}"><div class="r14-breadcrumb">${go(t('All departments', 'ทุกแผนก'), 'departments', '', {}, scope(), 'ghost')}<span>${e(A.scopeName())}</span></div>${pageHead(t('DEPARTMENT', 'แผนก'), t(def.name, def.nameTh), t(def.purpose, def.purposeTh) || '', go(t('People & reporting', 'บุคลากรและสายรายงาน'), 'people', '', { tab: 'organization', orgDept: code }))}${departmentTabs(code, view)}${body}</div>`;
  }

  function personProfile(id) {
    if (isStaff()) return previousStaffProfile?.({ dataset: { id } });
    const person = A.person(id);
    if (!person) { A.toast(t('This employee record is unavailable.', 'ไม่พบข้อมูลพนักงานนี้')); return; }
    const actor = R.actor();
    if (!R.canManage(actor, person.propertyId, person.departmentCode) && actor?.id !== person.id) { A.toast(t('This profile is outside your role.', 'โปรไฟล์นี้อยู่นอกสิทธิ์ของคุณ'), 'error'); return; }
    const obligations = R.workIndex(scope(), id).filter(workAllowed), assigned = obligations.filter(w => w.assigneeId === id), reviews = obligations.filter(w => w.reviewerId === id && w.assigneeId !== id && !R.closed(w));
    const open = assigned.filter(w => !R.closed(w)), closed = assigned.filter(w => R.closed(w)), manager = A.person(person.managerId), av = R.availability(id);
    const reports = R.people(scope()).filter(p => p.managerId === id), position = A.row('positions', person.positionId || person.primaryPositionId), positionState = position ? R.positionState(position) : null;
    const updates = R.rows('dailyUpdates', scope()).filter(row => row.personId === id && row.status === 'submitted').sort((a, b) => String(b.date).localeCompare(String(a.date))), latest = updates[0];
    const shifts = R.rows('roster', scope()).filter(row => row.personId === id && row.startsAt && row.endsAt && Date.parse(row.endsAt) >= Date.parse(R.DATE + 'T00:00:00+07:00')).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 4);
    const responsibility = A.peopleDirectory?.responsibility(person) || role(person);
    const html = `<div class="r14-profile"><header>${A.avatar(id, 'xlarge')}<div><h2>${e(A.personName(id))}</h2><p>${e(role(person))} · ${e(departmentName(person.departmentCode))}</p><small>${e(A.scopeName(person.propertyId))} · ${e(person.employeeCode || '')}</small></div>${A.badge(av.label, av.tone)}</header><section><h3>${t('Responsibility', 'หน้าที่รับผิดชอบ')}</h3><p>${e(responsibility)}</p></section><div class="r14-profile-facts"><div><small>${t('Reports to', 'รายงานต่อ')}</small>${manager ? personButton(manager) : `<strong>${t('No manager recorded', 'ไม่มีผู้บังคับบัญชาที่บันทึก')}</strong>`}</div><div><small>${t('Direct reports in this scope', 'ผู้รายงานตรงในขอบเขตนี้')}</small><strong>${reports.length}</strong></div><div><small>${t('Open assigned work', 'งานที่มอบหมายและยังเปิด')}</small><strong>${open.length}</strong></div><div><small>${t('Open reviewer obligations', 'ภาระการตรวจสอบที่ยังเปิด')}</small><strong>${reviews.length}</strong></div></div>${positionState?.acting ? `<p class="r14-cover"><strong>${t('Recorded acting cover', 'ผู้ปฏิบัติหน้าที่แทนที่บันทึก')}: ${e(A.personName(positionState.acting.id))}</strong><br>${e(A.date(positionState.cover.effectiveFrom))}–${e(A.date(positionState.cover.effectiveTo))} · ${e(positionState.cover.authority)}</p>` : ''}<section><h3>${t('Current work', 'งานปัจจุบัน')} · ${open.length}</h3>${open.length ? workRows(open) : empty(t('No open assigned work recorded', 'ไม่มีงานที่มอบหมายและเปิดอยู่'))}${open.length > 12 ? go(t('See every assigned obligation', 'ดูภาระงานที่มอบหมายทั้งหมด'), 'work', '', { worker: id, queue: 'open' }) : ''}</section>${reviews.length ? `<section><h3>${t('Work this person reviews', 'งานที่บุคคลนี้ตรวจสอบ')} · ${reviews.length}</h3>${workRows(reviews)}${reviews.length > 12 ? `<details><summary>${t('More reviewer obligations', 'ภาระการตรวจสอบเพิ่มเติม')} · ${reviews.length - 12}</summary>${workRows(reviews.slice(12), reviews.length)}</details>` : ''}</section>` : ''}${closed.length ? `<details><summary>${t('Completed work history', 'ประวัติงานที่เสร็จแล้ว')} · ${closed.length}</summary>${workRows(closed)}${go(t('Full assigned history', 'ประวัติงานที่มอบหมายทั้งหมด'), 'work', '', { worker: id, queue: 'all' })}</details>` : ''}<section><h3>${t('Recorded upcoming shifts', 'กะถัดไปที่บันทึกไว้')}</h3>${shifts.length ? `<div class="r14-shift-links">${shifts.map(row => button(`${A.date(row.startsAt)} ${A.time(row.startsAt)}–${A.date(row.endsAt)} ${A.time(row.endsAt)} · ${A.scopeName(row.propertyId)}`, 'wf-roster-open', `data-id="${e(row.id)}"`, 'ghost')).join('')}</div>` : `<p>${t('No upcoming dated shift is recorded in this scope.', 'ไม่มีกะถัดไปที่ระบุวันที่ในขอบเขตนี้')}</p>`}</section><section><h3>${t('Latest submitted daily update', 'สรุปประจำวันที่ส่งล่าสุด')}</h3>${latest ? `<small>${e(A.date(latest.date))}</small>${[['goal', 'Goal', 'เป้าหมาย'], ['achieved', 'Achieved', 'สิ่งที่สำเร็จ'], ['learned', 'Learned', 'สิ่งที่เรียนรู้'], ['blocker', 'Needs help', 'ต้องการความช่วยเหลือ']].filter(([key]) => latest[key]).map(([key, en, th]) => `<p><strong>${t(en, th)}</strong><br>${e(latest[key])}</p>`).join('')}` : `<p>${t('No submitted update is available. Drafts remain with the employee.', 'ไม่มีสรุปที่ส่ง ฉบับร่างยังอยู่กับพนักงาน')}</p>`}</section>${reports.length ? `<section><h3>${t('Direct reports', 'ผู้รายงานตรง')}</h3><div class="r14-report-links">${reports.slice(0, 12).map(p => personButton(p, role(p))).join('')}</div>${button(t('Explore reporting team', 'ดูสายทีมทั้งหมด'), 'r14-org-focus', `data-id="${e(id)}"`)}</section>` : ''}${sourceNote()}</div>`;
    A.dialog(A.personName(id), html, button(t('Show reporting line', 'ดูสายรายงาน'), 'r14-org-focus', `data-id="${e(id)}"`) + (position ? button(t('Position & acting cover', 'ตำแหน่งและผู้ทำหน้าที่แทน'), 'v12-position', `data-id="${e(position.id)}"`) : '') + button(t('Close profile', 'ปิดโปรไฟล์'), 'close-overlay'), { type: 'people-profile', size: 'large' });
  }

  function orgTabs() {
    return `<nav class="people-tabs r14-people-tabs" aria-label="${e(t('People sections', 'หัวข้อบุคลากร'))}">${[['directory', 'Employees', 'พนักงาน'], ['leave', 'Leave & coverage', 'ลาและกำลังคน'], ['organization', 'Reporting lines', 'สายบังคับบัญชา'], ['workload', 'Workload', 'ภาระงาน'], ['updates', 'Daily updates', 'สรุปประจำวัน']].map(([id, en, th]) => `<button type="button" data-action="people-tab" data-tab="${id}" class="${id === 'organization' ? 'selected' : ''}" ${id === 'organization' ? 'aria-current="page"' : ''}>${t(en, th)}</button>`).join('')}</nav>`;
  }

  function organization() {
    const snap = snapshot(), people = snap.people, ids = new Set(people.map(p => p.id));
    const term = normalize(q().orgSearch), dept = q().orgDept || '', mode = q().orgView === 'list' || term ? 'list' : 'tree';
    const found = people.filter(p => (!dept || p.departmentCode === dept) && (!term || normalize([p.name, p.nameTh, p.employeeCode, role(p), A.personName(p.managerId)].join(' ')).includes(term)));
    const departmentHeads = dept ? departmentData(dept, snap).heads.filter(p => ids.has(p.id)) : [];
    const requested = people.find(p => p.id === q().orgPerson);
    const propertyHead = scope() !== 'group' ? A.person(A.prop()?.generalManagerId) : null;
    const root = requested || departmentHeads[0] || propertyHead || people.find(p => !p.managerId || !ids.has(p.managerId)) || null;
    const allPeopleById = new Map(A.get('people').map(p => [p.id, p]));
    const crumbs = [], seen = new Set(); let cursor = root;
    while (cursor && !seen.has(cursor.id) && crumbs.length < 20) { seen.add(cursor.id); crumbs.unshift(cursor); cursor = allPeopleById.get(cursor.managerId); }
    const direct = root ? people.filter(p => p.managerId === root.id) : [], page = pagination(mode === 'list' ? found.length : direct.length, 18);
    const vacancies = snap.positions.filter(p => !p.personId && !p.incumbentId && (!dept || p.departmentCode === dept));
    const controls = `<div class="r14-filterbar"><label><span>${t('Find any employee, role or manager', 'ค้นหาพนักงาน ตำแหน่ง หรือผู้บังคับบัญชา')}</span><input id="r14-org-search" type="search" data-filter="orgSearch" value="${e(q().orgSearch || '')}"></label><label><span>${t('Department', 'แผนก')}</span><select data-filter="orgDept"><option value="">${t('All departments', 'ทุกแผนก')}</option>${departmentList(snap).map(d => `<option value="${e(d.code)}" ${dept === d.code ? 'selected' : ''}>${e(departmentName(d.code))}</option>`).join('')}</select></label><div class="r14-view-switch" role="group" aria-label="${e(t('Reporting view', 'มุมมองสายรายงาน'))}">${button(t('Reporting branches', 'สายทีม'), 'r14-org-mode', 'data-mode="tree"', mode === 'tree' ? 'primary' : 'secondary')}${button(t('Employee list', 'รายชื่อพนักงาน'), 'r14-org-mode', 'data-mode="list"', mode === 'list' ? 'primary' : 'secondary')}</div>${q().orgPerson || term || dept ? go(t('Reset view', 'ล้างมุมมอง'), 'people', '', { tab: 'organization' }, scope(), 'ghost') : ''}</div>`;
    let body;
    if (mode === 'list') body = `<p class="r14-result-count" role="status">${found.length} ${t('matching people', 'คนที่ตรงกัน')}</p><ul class="r14-person-list">${found.slice(page.start, page.end).map(p => compactPersonRow(p, snap, { org: true })).join('')}</ul>${!found.length ? empty(t('No matching people', 'ไม่พบพนักงานที่ตรงกัน'), t('Try another name, manager or department.', 'ลองชื่อ ผู้บังคับบัญชา หรือแผนกอื่น')) : ''}${page.html}`;
    else if (!root) body = empty(t('No reporting records are available', 'ยังไม่มีข้อมูลสายรายงาน'), t('Use the employee list to inspect any available staff records.', 'ใช้รายชื่อพนักงานเพื่อตรวจสอบข้อมูลบุคลากรที่มี'));
    else body = `<nav class="r14-org-breadcrumbs" aria-label="${e(t('Recorded reporting chain', 'สายบังคับบัญชาที่บันทึก'))}">${crumbs.map((p, i) => `${i ? '<span aria-hidden="true">›</span>' : ''}${ids.has(p.id) ? button(A.personName(p.id), 'r14-org-focus', `data-id="${e(p.id)}"`, p.id === root.id ? 'primary' : 'ghost') : personButton(p, role(p), false)}`).join('')}</nav>${departmentHeads.length > 1 ? `<div class="r14-related"><strong>${t('Department leads by scope', 'หัวหน้าแผนกแต่ละขอบเขต')}</strong>${departmentHeads.map(p => button(A.personName(p.id) + ' · ' + A.scopeName(p.propertyId), 'r14-org-focus', `data-id="${e(p.id)}"`, 'ghost')).join('')}</div>` : ''}<div class="r14-org-root">${personButton(root, role(root))}<span>${e(A.scopeName(root.propertyId))}</span><div>${root.positionId ? button(t('Position & cover', 'ตำแหน่งและผู้ทำหน้าที่แทน'), 'v12-position', `data-id="${e(root.positionId)}"`, 'ghost') : ''}${button(t('Employee profile', 'โปรไฟล์พนักงาน'), 'people-person', `data-id="${e(root.id)}"`)}</div></div><div class="r14-org-connector" aria-hidden="true"></div>${panel(t('Direct reporting team', 'ทีมที่รายงานตรง') + ` · ${direct.length}`, direct.length ? `<ul class="r14-person-list r14-reporting-branch">${direct.slice(page.start, page.end).map(p => compactPersonRow(p, snap, { org: true })).join('')}</ul>${page.html}` : empty(t('No direct reports recorded in this scope', 'ไม่มีผู้รายงานตรงในขอบเขตนี้'), t('The employee profile still provides responsibilities, work and schedule.', 'โปรไฟล์ยังแสดงหน้าที่ งาน และตารางงาน')))}<p class="r14-source">${t('Open a name for the employee. Explore team follows the recorded manager links. Use the list or search to reach any employee directly.', 'เปิดชื่อเพื่อดูพนักงาน ดูสายทีมจะแสดงตามข้อมูลผู้บังคับบัญชา ใช้รายชื่อหรือการค้นหาเพื่อเข้าถึงพนักงานได้โดยตรง')}</p>`;
    return `<div class="v9-owner-page r14-organization">${pageHead(t('PEOPLE', 'บุคลากร'), t('People first. Clear reporting lines.', 'เห็นคนและสายบังคับบัญชาชัดเจน'), A.scopeName(), button(t('Edit reporting / allocations', 'แก้สายรายงาน / การจัดสรร'), 'org-admin-open') + go(t('Departments', 'แผนก'), 'departments'))}${orgTabs()}${controls}${body}${vacancies.length ? panel(t('Recorded vacancies', 'ตำแหน่งว่างที่บันทึก') + ` · ${vacancies.length}`, `<div class="r14-vacancy-list">${vacancies.map(p => { const state = R.positionState(p); return `<div><strong>${e(t(p.title, p.titleTh))}</strong><span>${e(A.scopeName(p.propertyId))} · ${e(departmentName(p.departmentCode))}</span>${state.acting ? personButton(state.acting, t('Acting cover', 'ปฏิบัติหน้าที่แทน')) : `<small>${t('No current acting cover recorded', 'ไม่ระบุผู้ทำหน้าที่แทนในปัจจุบัน')}</small>`}${button(t('Open position', 'เปิดตำแหน่ง'), 'v12-position', `data-id="${e(p.id)}"`, 'ghost')}</div>`; }).join('')}</div>`) : ''}${sourceNote()}<p class="r14-source">${t('Names and roles are existing fictional records. Hotel star level does not prescribe a staff count. Reporting edits keep the existing validation and change history.', 'ชื่อและตำแหน่งเป็นข้อมูลสมมติที่มีอยู่ ระดับดาวไม่ได้กำหนดจำนวนบุคลากร การแก้สายรายงานยังตรวจสอบความถูกต้องและเก็บประวัติเดิม')}</p></div>`;
  }

  A.departmentDirectory = directory;
  A.department = department;
  A.people = () => q().tab === 'organization' && !isStaff() ? organization() : previousPeople();
  H['people-person'] = node => { personProfile(node.dataset.id); return true; };
  if (A.peopleDirectory) A.peopleDirectory.openPerson = personProfile;
  H['r14-departments'] = () => { if (!isStaff()) A.navigate(scope(), 'departments'); return true; };
  H['r14-dept-section'] = node => { if (!isStaff() && definition(node.dataset.code)) A.navigate(scope(), 'departments', node.dataset.code, { deptView: node.dataset.view }); return true; };
  H['r14-org-focus'] = node => {
    if (isStaff()) return H['v5-org-focus']?.(node);
    if (!R.people(scope()).some(p => p.id === node.dataset.id)) return true;
    A.closeOverlay?.(); A.navigate(scope(), 'people', '', { tab: 'organization', orgPerson: node.dataset.id }); return true;
  };
  H['r14-org-mode'] = node => { if (!isStaff()) A.navigate(scope(), 'people', '', { tab: 'organization', orgView: node.dataset.mode, ...(q().orgDept ? { orgDept: q().orgDept } : {}) }); return true; };
  const previousFilter = A.filter;
  A.filter = (key, value) => { if (key === 'orgDept' && route().page === 'people') delete route().q.orgPerson; return previousFilter(key, value); };

  function hydrate() {
    if (isStaff()) return;
    document.querySelectorAll('.v9-sidebar > nav .nav-item,.v9-mobile-nav .nav-item').forEach(node => {
      const target = node.dataset.page;
      if (target === 'departments' && !node.dataset.sub) { const label = node.querySelector('span'); if (label) label.textContent = t('Departments', 'แผนก'); node.setAttribute('aria-label', t('Departments', 'แผนก')); }
    });
    const quick = document.querySelector('.v12-persistent');
    if (quick && !quick.querySelector('[data-action="r14-departments"]')) quick.insertAdjacentHTML('afterbegin', button(t('Departments', 'แผนก'), 'r14-departments', '', 'primary'));
  }
  const install = A.v5Install;
  A.v5Install = () => { install?.(); const render = A.render; A.render = () => { const out = render(); hydrate(); return out; }; };
  A.release14Departments = { snapshot, departmentData, departmentList, workDepartment, directory, department, organization, personProfile, hydrate };
})();
