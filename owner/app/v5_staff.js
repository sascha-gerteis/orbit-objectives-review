/* ORBIT 5.0 staff experience. All counts and reporting relationships use the shared records. */
(function () {
  'use strict';
  const A = window.Orbit, S = A.staff, e = A.e, t = A.t, H = A.actionHandlers;
  const q = () => A.ui.route.q || {};
  const active = x => !['completed', 'done', 'cancelled', 'closed'].includes(A.taskStatus(x));
  const completed = x => ['completed', 'done'].includes(A.taskStatus(x));
  const current = () => S.person();
  const people = () => A.get('people');
  const role = p => t(p.role, p.roleTh);
  const dateISO = (d, delta) => new Date(Date.parse(d + 'T12:00:00Z') + delta * 86400000).toISOString().slice(0, 10);
  const button = (label, action, opts = {}) => A.button(label, action, opts);
  const tabButton = (label, tab, icon) => button(label, 'staff-tab', { id: tab, ...(icon ? { icon } : {}) });
  const pageTitle = (title, sub = '') => `<div class="staff-title"><h1>${e(title)}</h1>${sub ? `<p>${e(sub)}</p>` : ''}</div>`;
  const nothing = msg => `<div class="staff-empty">${A.icon('check')}<p>${e(msg)}</p></div>`;
  const panel = (heading, body, action = '', sub = '') => `<section class="staff-panel"><div class="staff-section-head"><div><h2>${e(heading)}</h2>${sub ? `<p>${e(sub)}</p>` : ''}</div>${action}</div>${body}</section>`;

  A.v5StaffContext = p => ({
    scope: p.propertyId, propertyId: p.propertyId, person: p, personId: p.id,
    isManager: S.isManager(p), manager: S.isManager(p), reportIds: S.reports(p).map(x => x.id), staff: true
  });
  const reservationsRole = p => ['management', 'rooms', 'commercial', 'guest'].includes(p.departmentCode);
  const inspectionRole = p => S.isManager(p) || ['housekeeping', 'engineering', 'security', 'food', 'rooms', 'commercial'].includes(p.departmentCode);
  A.staffLinks = p => [
    ['today', t('Today', 'วันนี้'), 'home'],
    ['work', t('My work', 'งานของฉัน'), 'work'],
    ['operations', t('Department', 'แผนก'), 'grid'],
    ['org', t('People & org chart', 'บุคลากรและผังองค์กร'), 'people'],
    ['schedule', t('My schedule', 'ตารางงาน'), 'calendar'],
    ...(S.isManager(p) ? [['team', t('Team workload', 'ภาระงานทีม'), 'people'], ['approvals', t('Reviews & approvals', 'ตรวจและอนุมัติ'), 'check']] : []),
    ...(reservationsRole(p) ? [['reservations', t('Reservations', 'การจอง'), 'bed']] : []),
    ['coordination', t('Shared cases', 'งานประสานงาน'), 'message'],
    ...(inspectionRole(p) ? [['inspections', t('Inspections', 'การตรวจงาน'), 'check']] : []),
    ['requests', t('My requests', 'คำขอของฉัน'), 'message'],
    ['assistant', 'ORBIT AI', 'spark']
  ];

  // The assistant, reservations and case modules share one record context.
  A.staffViews.assistant = p => A.v5AssistantView ? A.v5AssistantView(A.v5StaffContext(p)) : S.assistant(p);
  A.staffViews.reservations = p => reservationsRole(p) && A.v5ReservationsView ? A.v5ReservationsView(A.v5StaffContext(p)) : S.operations(p);
  A.staffViews.coordination = p => A.v5CoordinationView ? A.v5CoordinationView(A.v5StaffContext(p)) : S.work(p);
  A.staffViews.inspections = p => inspectionRole(p) && A.v5InspectionsView ? A.v5InspectionsView(A.v5StaffContext(p)) : S.work(p);

  function workBuckets(tasks) {
    const rows = [
      ['open', t('To do', 'รอทำ'), '#94a9a4'],
      ['in_progress', t('In progress', 'กำลังทำ'), '#256f69'],
      ['review', t('In review', 'รอตรวจ'), '#5576a5'],
      ['blocked', t('On hold', 'พักงาน'), '#bd7c25'],
      ['completed', t('Accepted', 'ตรวจรับแล้ว'), '#44865d']
    ].map(([key, label, color]) => ({ key, label, color, value: tasks.filter(x => key === 'completed' ? completed(x) : A.taskStatus(x) === key).length }));
    const recognized = new Set(['open', 'in_progress', 'review', 'blocked', 'completed', 'done', 'cancelled', 'closed']);
    const other = tasks.filter(x => !recognized.has(A.taskStatus(x))).length;
    if (other) rows.push({ key: 'other', label: t('Other active', 'สถานะอื่น'), color: '#817e95', value: other });
    return rows;
  }
  A.v5StaffWorkBuckets = workBuckets;

  function workloadChart(tasks, label) {
    const rows = workBuckets(tasks), total = rows.reduce((n, x) => n + x.value, 0);
    return `<div class="v5-work-summary"><div class="v5-work-total"><strong>${A.n(total)}</strong><span>${e(label)}</span></div><div class="v5-work-stack" role="img" aria-label="${e(rows.map(x => `${x.label}: ${x.value}`).join(', '))}">${rows.filter(x => x.value).map(x => `<span style="width:${x.value / Math.max(1, total) * 100}%;background:${x.color}"></span>`).join('')}</div><div class="v5-work-legend">${rows.map(x => `<div><i style="background:${x.color}" aria-hidden="true"></i><span>${e(x.label)}</span><strong>${A.n(x.value)}</strong></div>`).join('')}</div>${!total ? `<p class="staff-count">${t('No assigned work records in this view.', 'ไม่มีงานที่ได้รับมอบหมายในมุมมองนี้')}</p>` : ''}</div>`;
  }
  A.v5StaffWorkloadChart = workloadChart;

  function coverageChart(p) {
    const ids = new Set(S.reports(p).map(x => x.id));
    const dates = Array.from({ length: 7 }, (_, i) => dateISO(A.today(), i));
    const roster = A.get('roster').filter(x => ids.has(x.personId));
    const rows = dates.map(date => ({ date, count: new Set(roster.filter(x => x.date === date && S.validShift(x)).map(x => x.personId)).size }));
    const max = Math.max(1, ...rows.map(x => x.count));
    return `<div class="v5-coverage-chart" role="img" aria-label="${e(t('Published team shifts for the next seven days: ', 'กะทีมที่ประกาศเจ็ดวัน: ') + rows.map(x => `${x.date}: ${x.count}`).join(', '))}">${rows.map(x => `<div class="v5-coverage-day"><strong>${A.n(x.count)}</strong><div class="v5-coverage-track"><i style="height:${x.count / max * 100}%"></i></div><span>${e(A.date(x.date, { weekday: 'short' }))}</span><small>${e(A.date(x.date, { day: 'numeric', month: 'short' }))}</small></div>`).join('')}</div><p class="v5-chart-note">${t('Unique team members with a published shift. Attendance is recorded separately.', 'จำนวนสมาชิกทีมที่มีกะประกาศ การลงเวลาทำงานแสดงแยกต่างหาก')}</p>`;
  }

  function personalProgress(tasks) {
    const eligible = tasks.filter(x => !['cancelled', 'closed'].includes(A.taskStatus(x)));
    const done = eligible.filter(completed).length;
    const pending = eligible.filter(x => A.taskStatus(x) === 'review').length;
    const percent = eligible.length ? Math.round(done / eligible.length * 100) : 0;
    const circumference = 251.327;
    return `<div class="v5-progress-layout"><svg class="v5-progress-ring" viewBox="0 0 100 100" role="img" aria-label="${e(`${done} ${t('accepted tasks out of', 'งานตรวจรับแล้วจาก')} ${eligible.length}`)}"><circle cx="50" cy="50" r="40" fill="none" stroke="#e5ede9" stroke-width="9"/><circle cx="50" cy="50" r="40" fill="none" stroke="#256f69" stroke-width="9" stroke-linecap="round" stroke-dasharray="${percent / 100 * circumference} ${circumference}" transform="rotate(-90 50 50)"/><text x="50" y="53" text-anchor="middle" class="v5-ring-value">${eligible.length ? percent + '%' : '—'}</text></svg><div><strong>${done} / ${eligible.length} ${t('accepted', 'ตรวจรับแล้ว')}</strong><p>${pending} ${t('awaiting independent review', 'งานรอผู้ตรวจรับ')}</p><small>${t('Counts your current assigned records. Completing a checklist does not mean the work is accepted.', 'นับจากงานที่มอบหมาย การทำเช็กลิสต์ครบไม่ใช่การตรวจรับงาน')}</small></div></div>`;
  }

  function compactTasks(tasks, showOwner, limit = 3) {
    return tasks.length ? `<div class="staff-task-list v5-priority-list">${tasks.slice(0, limit).map(x => {
      const checklist = (x.checklist || []).filter(z => z.required !== false);
      const checked = checklist.filter(z => z.done).length;
      return `<button class="staff-task" data-action="staff-task" data-id="${e(x.id)}"><div class="staff-task-main"><div class="staff-task-meta">${A.badge(A.statusLabel(A.taskStatus(x)), A.statusTone(A.taskStatus(x)))}${['critical', 'urgent', 'high'].includes(x.priority) ? A.badge(t('Priority', 'สำคัญ'), 'amber') : ''}</div><h3>${e(t(x.title, x.titleTh))}</h3><small>${showOwner ? e(A.personName(x.assigneeId)) + ' · ' : ''}${t('Due', 'กำหนด')} ${A.date(x.dueAt || x.dueDate)} ${x.dueAt ? A.time(x.dueAt) : ''}</small>${checklist.length ? `<div class="v5-task-progress"><span>${checked}/${checklist.length} ${t('steps', 'ขั้นตอน')}</span><progress value="${checked}" max="${checklist.length}" aria-label="${e(t('Required checklist steps completed', 'ขั้นตอนที่ทำครบ'))}"></progress></div>` : ''}</div>${A.icon('chevron')}</button>`;
    }).join('')}</div>` : nothing(t('No open work in this queue.', 'ไม่มีงานที่เปิดในคิวนี้'));
  }

  A.staffViews.today = p => {
    const mine = S.ownTasks(p), manager = S.isManager(p), team = manager ? S.teamTasks(p) : [];
    const reviews = S.reviewTasks(p), shifts = S.shiftToday(p), counts = S.taskCounts(mine);
    const leaves = manager ? S.teamLeaves(p) : [], purchases = manager ? S.purchaseApprovals(p) : [];
    const priorities = mine.filter(active).sort(A.taskSort);
    const teamDue = team.filter(x => active(x) && (x.dueDate || String(x.dueAt).slice(0, 10)) < A.today()).length;
    const cards = manager
      ? [[t('My open work', 'งานของฉัน'), counts.open, 'work'], [t('Team open work', 'งานทีมที่เปิด'), S.taskCounts(team).open, 'people'], [t('My reviews', 'งานรอตรวจของฉัน'), reviews.length, 'check'], [t('Team overdue', 'งานทีมเกินกำหนด'), teamDue, 'clock']]
      : [[t('My open work', 'งานที่เปิด'), counts.open, 'work'], [t('In progress', 'กำลังทำ'), counts.doing, 'clock'], [t('In review', 'รอตรวจ'), counts.review, 'check'], [t('Accepted', 'ตรวจรับแล้ว'), counts.done, 'check']];
    const tools = [
      [t('Department', 'แผนก'), 'operations', 'grid'],
      [t('Org chart', 'ผังองค์กร'), 'org', 'people'],
      [t('Shared cases', 'งานประสาน'), 'coordination', 'message'],
      ...(inspectionRole(p) ? [[t('Inspections', 'ตรวจงาน'), 'inspections', 'check']] : [[t('My requests', 'คำขอ'), 'requests', 'calendar']])
    ];
    return `<div class="staff-title staff-greeting"><div><span class="eyebrow">${e(A.scopeName(p.propertyId))} · ${e(A.date(A.today(), { weekday: 'long', day: 'numeric', month: 'long' }))}</span><h1>${t('Hello', 'สวัสดี')}, ${e(S.personName(p).split(' ')[0])}</h1><p>${e(role(p))}</p></div>${A.avatar(p.id, 'xlarge')}</div><div class="v5-shift-strip"><div>${A.icon('calendar')}<span><small>${t('Your shift', 'กะของคุณ')}</small><strong>${e(shifts.length ? shifts.map(S.shiftLabel).join(' · ') : t('No published shift', 'ยังไม่มีกะประกาศ'))}</strong></span></div>${tabButton(t('Schedule', 'ตาราง'), 'schedule')}</div><div class="staff-metrics">${cards.map(([label, value, icon]) => S.metric(label, A.n(value), '', icon)).join('')}</div><div class="v5-staff-summary">${panel(manager ? t('Team work summary', 'สรุปงานทีม') : t('My work progress', 'ความคืบหน้างานของฉัน'), manager ? workloadChart(team, t('assigned records', 'รายการมอบหมาย')) : personalProgress(mine), tabButton(manager ? t('View team', 'ดูทีม') : t('View work', 'ดูงาน'), manager ? 'team' : 'work'))}${manager ? panel(t('Team coverage', 'กำลังคนทีม'), coverageChart(p), tabButton(t('Roster', 'ตารางทีม'), 'team'), t('Published shifts · next seven days', 'กะที่ประกาศ · เจ็ดวันถัดไป')) : ''}</div>${manager && (reviews.length || leaves.length || purchases.length) ? panel(t('Waiting for your decision', 'รอการตัดสินใจของคุณ'), reviews.length ? compactTasks(reviews, true, 2) : `<div class="v5-decision-counts"><span><strong>${leaves.length}</strong> ${t('leave requests', 'คำขอลา')}</span><span><strong>${purchases.length}</strong> ${t('purchase approvals', 'อนุมัติซื้อ')}</span></div>`, tabButton(t('Open reviews', 'เปิดงานรอตรวจ'), 'approvals')) : ''}${panel(t('My priorities', 'งานสำคัญของฉัน'), compactTasks(priorities, false), tabButton(t('All my work', 'งานทั้งหมด'), 'work'), t('Your assignments, ordered by priority.', 'งานของคุณ เรียงตามความสำคัญ'))}<nav class="v5-staff-shortcuts" aria-label="${t('Quick tools', 'เครื่องมือด่วน')}">${tools.map(([label, tab, icon]) => tabButton(label, tab, icon)).join('')}</nav>`;
  };

  // A lightweight directory keeps the selector usable on a phone without removing people.
  A.staffViews.select = () => {
    const all = people(), hotel = q().hotel || '', department = q().dept || '', mode = q().mode || '', term = (q().search || '').trim().toLowerCase();
    const managers = new Set(A.get('positions').map(x => x.reportsToPositionId));
    const isManager = p => ['group_executive', 'general_manager', 'director', 'department_manager', 'assistant_manager', 'supervisor', 'shared_director', 'shared_manager'].includes(p.level) || managers.has(p.positionId || p.primaryPositionId);
    const rows = all.filter(p => (!hotel || p.propertyId === hotel) && (!department || p.departmentCode === department) && (!mode || (mode === 'manager') === isManager(p)) && (!term || [p.name, p.nameTh, p.role, p.roleTh, p.employeeCode, p.teamName].join(' ').toLowerCase().includes(term)));
    const mobile = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
    const pg = S.pager(rows.length, mobile ? 8 : 12);
    const featuredHotel = hotel && hotel !== 'group' ? hotel : 'azure';
    const featured = [all.find(x => x.propertyId === featuredHotel && x.level === 'general_manager'), all.find(x => x.propertyId === featuredHotel && x.roleCode === 'room_attendant')].filter(Boolean);
    return `${pageTitle(t('Choose your workspace', 'เลือกพื้นที่ทำงาน'), t('Every person has a dashboard for their role, shift and assigned work.', 'ทุกคนมีแดชบอร์ดตามบทบาท กะ และงานที่ได้รับมอบหมาย'))}${!term && !department && !mode ? `<div class="v5-featured-roles">${featured.map(p => `<button class="v5-featured-role" data-action="staff-open" data-id="${e(p.id)}">${A.avatar(p.id, 'large')}<span><small>${isManager(p) ? t('Manager view', 'มุมมองผู้จัดการ') : t('Employee view', 'มุมมองพนักงาน')}</small><strong>${e(S.personName(p))}</strong><span>${e(role(p))}</span><small>${e(A.scopeName(p.propertyId))}</small></span>${A.icon('chevron')}</button>`).join('')}</div>` : ''}${panel(t('Team directory', 'รายชื่อทีม'), `<div class="staff-filterbar">${S.search('staff-search', 'search', t('Name, role or employee number', 'ชื่อ ตำแหน่ง หรือรหัสพนักงาน'), q().search)}${S.select('hotel', [['', t('All hotels', 'ทุกโรงแรม')], ['group', t('Shared group', 'ส่วนกลาง')], ...A.properties().map(p => [p.id, t(p.name, p.nameTh)])], hotel, t('Hotel', 'โรงแรม'))}<details class="v5-directory-filters" ${department || mode ? 'open' : ''}><summary>${t('Filter roles and departments', 'กรองตำแหน่งและแผนก')}</summary><div>${S.select('mode', [['', t('All roles', 'ทุกบทบาท')], ['manager', t('Managers', 'ผู้จัดการ')], ['employee', t('Employees', 'พนักงาน')]], mode, t('Role', 'บทบาท'))}${S.select('dept', [['', t('All departments', 'ทุกแผนก')], ...A.seed.departmentDefinitions.map(d => [d.code, t(d.name, d.nameTh)])], department, t('Department', 'แผนก'))}</div></details></div><p class="staff-count" role="status">${A.n(rows.length)} ${t('people', 'คน')} · ${t('Select a person to open their dashboard.', 'เลือกบุคคลเพื่อเปิดแดชบอร์ด')}</p><div class="staff-directory">${pg.items(rows).map(p => `<button class="staff-person-row" data-action="staff-open" data-id="${e(p.id)}">${A.avatar(p.id, 'large')}<span><strong>${e(S.personName(p))}</strong><small>${e(role(p))}</small><small>${e(A.scopeName(p.propertyId))} · ${isManager(p) ? t('Manager', 'ผู้จัดการ') : t('Employee', 'พนักงาน')}</small></span>${A.icon('chevron')}</button>`).join('') || nothing(t('No matching people. Clear a filter to broaden the search.', 'ไม่พบบุคคล ล้างตัวกรองเพื่อค้นหาเพิ่ม'))}</div>${pg.html}`)}`;
  };

  // Department home prioritizes work and the relevant linked processes; guidance is a disclosure.
  A.staffViews.operations = p => {
    let body = S.operations(p);
    const tools = [
      ...(reservationsRole(p) ? [[t('Reservations desk', 'งานสำรองห้อง'), 'reservations', 'bed']] : []),
      [t('Event plans', 'แผนอีเวนต์'), 'coordination', 'message'],
      ...(inspectionRole(p) ? [[t('Inspections', 'การตรวจงาน'), 'inspections', 'check']] : [])
    ];
    const guides = /<section class="staff-panel"><div class="staff-section-head"><div><h2>(Role focus|หน้าที่หลัก)<\/h2>[\s\S]*?<\/section>/;
    body = body.replace(guides, match => `<details class="v5-role-guide"><summary>${t('Role guide & checklist', 'คู่มือหน้าที่และเช็กลิสต์')}</summary>${match}</details>`);
    const titleEnd = body.indexOf('<div class="staff-metrics">');
    if (titleEnd !== -1) body = body.slice(0, titleEnd) + `<nav class="v5-staff-shortcuts v5-dept-shortcuts" aria-label="${t('Department tools', 'เครื่องมือแผนก')}">${tools.map(([label, tab, icon]) => tabButton(label, tab, icon)).join('')}</nav>` + body.slice(titleEnd);
    return body;
  };

  function hierarchy() {
    const positions = A.get('positions'), byPosition = new Map(positions.map(x => [x.id, x]));
    const personPosition = new Map(), children = new Map();
    for (const row of positions) {
      if (row.personId) personPosition.set(row.personId, row);
      if (row.reportsToPositionId) {
        if (!children.has(row.reportsToPositionId)) children.set(row.reportsToPositionId, []);
        children.get(row.reportsToPositionId).push(row);
      }
    }
    const parent = person => A.person(byPosition.get(personPosition.get(person.id)?.reportsToPositionId)?.personId);
    const direct = person => (children.get(personPosition.get(person.id)?.id) || []).map(x => A.person(x.personId)).filter(Boolean);
    const ancestors = person => {
      const out = [], seen = new Set([person.id]);
      for (let x = parent(person); x && !seen.has(x.id); x = parent(x)) { out.unshift(x); seen.add(x.id); }
      return out;
    };
    return { byPosition, personPosition, parent, direct, ancestors };
  }
  A.v5StaffHierarchy = hierarchy;
  const orgProfileButton = (person, self = false) => `<button class="v5-org-person ${self ? 'v5-org-current' : ''}" data-action="v5-org-person" data-id="${e(person.id)}">${A.avatar(person.id, 'large')}<span><strong>${e(S.personName(person))}${self ? `<em>${t('You', 'คุณ')}</em>` : ''}</strong><small>${e(role(person))}</small><small>${e(A.scopeName(person.propertyId))}</small></span>${A.icon('chevron')}</button>`;
  function orgScope(context, graph) {
    const person = context.person || A.person(context.personId);
    const scope = context.scope || person?.propertyId || A.ui.route.scope;
    const ownHotel = people().filter(x => scope === 'group' || x.propertyId === scope);
    const ancestors = new Set();
    for (const x of ownHotel.filter(x => x.level === 'general_manager')) graph.ancestors(x).forEach(z => ancestors.add(z.id));
    if (person) graph.ancestors(person).forEach(z => ancestors.add(z.id));
    return { person, scope, pool: people().filter(x => scope === 'group' || x.propertyId === scope || ancestors.has(x.id)) };
  }

  A.v5OrgView = (context = {}) => {
    const graph = hierarchy(), { person, scope, pool } = orgScope(context, graph), query = context.query || q();
    const isManager = !!person && S.isManager(person), mode = query.orgMode || (person ? isManager ? 'branch' : 'line' : 'hotel');
    const term = String(query.orgSearch || '').trim().toLowerCase(), department = query.orgDept || '';
    const allowed = new Set(pool.map(x => x.id));
    const hotelHead = pool.find(x => x.propertyId === scope && x.level === 'general_manager');
    const groupRoot = pool.find(x => !graph.parent(x)) || pool[0];
    const selected = A.person(query.orgFocus);
    const focus = selected && allowed.has(selected.id) ? selected : mode === 'branch' && person ? person : hotelHead || groupRoot;
    const hits = pool.filter(x => (!department || x.departmentCode === department) && (!term || [x.name, x.nameTh, x.role, x.roleTh, x.employeeCode, x.teamName].join(' ').toLowerCase().includes(term)));
    const filtered = !!term || !!department;
    const page = Math.max(1, Math.min(Number(query.orgPage) || 1, Math.max(1, Math.ceil(hits.length / 10))));
    const tabs = person ? [[isManager ? 'branch' : 'line', isManager ? t('My branch', 'ทีมของฉัน') : t('My line', 'สายของฉัน')], ['hotel', scope === 'group' ? t('Group chart', 'ผังกลุ่ม') : t('Hotel chart', 'ผังโรงแรม')]] : [];
    const modeControls = tabs.length ? `<div class="v5-org-mode" role="group" aria-label="${t('Organization view', 'มุมมองผังองค์กร')}">${tabs.map(([id, label]) => button(label, 'v5-org-mode', { id, kind: mode === id ? 'primary' : 'secondary', attrs: `aria-pressed="${mode === id}"` })).join('')}</div>` : '';
    const filter = `<div class="v5-org-filter"><input type="search" class="input" id="v5-org-search" data-filter="orgSearch" value="${e(query.orgSearch || '')}" placeholder="${t('Find a person or role', 'ค้นหาบุคคลหรือตำแหน่ง')}" aria-label="${t('Search organization', 'ค้นหาในผังองค์กร')}"><select class="input" data-filter="orgDept" aria-label="${t('Filter department', 'กรองแผนก')}"><option value="">${t('All departments', 'ทุกแผนก')}</option>${A.seed.departmentDefinitions.filter(d => pool.some(x => x.departmentCode === d.code)).map(d => `<option value="${e(d.code)}" ${department === d.code ? 'selected' : ''}>${e(t(d.name, d.nameTh))}</option>`).join('')}</select></div>`;
    let content;
    if (filtered) {
      content = `<p class="staff-count" role="status">${A.n(hits.length)} ${t('matching people', 'คนที่ตรงกัน')}</p><div class="v5-org-results">${hits.slice((page - 1) * 10, page * 10).map(x => `<div>${orgProfileButton(x, x.id === person?.id)}${button(t('Show in chart', 'แสดงในผัง'), 'v5-org-focus', { id: x.id, class: 'small' })}</div>`).join('') || nothing(t('No matching people. Clear the search or department filter.', 'ไม่พบบุคคล ล้างคำค้นหาหรือตัวกรองแผนก'))}</div>${hits.length > 10 ? `<div class="staff-pagination"><span>${(page - 1) * 10 + 1}–${Math.min(page * 10, hits.length)} / ${hits.length}</span><div>${button(t('Previous', 'ก่อนหน้า'), 'filter', { attrs: `data-key="orgPage" data-value="${page - 1}" ${page === 1 ? 'disabled' : ''}` })}${button(t('Next', 'ถัดไป'), 'filter', { attrs: `data-key="orgPage" data-value="${page + 1}" ${page * 10 >= hits.length ? 'disabled' : ''}` })}</div></div>` : ''}`;
    } else if (mode === 'line' && person) {
      const chain = [...graph.ancestors(person), person];
      content = `<ol class="v5-org-chain" aria-label="${t('Reporting line from leadership to you', 'สายบังคับบัญชาจากผู้บริหารถึงคุณ')}">${chain.map((x, i) => `<li>${i ? `<span class="v5-org-relation">${t('Reports to the person above', 'รายงานต่อบุคคลด้านบน')}</span>` : ''}${orgProfileButton(x, x.id === person.id)}</li>`).join('')}</ol>${panel(t('Explore your hotel team', 'สำรวจทีมในโรงแรม'), `<p class="v5-chart-note">${t('Open the hotel chart to find department heads, colleagues and reporting branches.', 'เปิดผังโรงแรมเพื่อค้นหาหัวหน้าแผนก เพื่อนร่วมงาน และสายบังคับบัญชา')}</p>`, button(t('Hotel chart', 'ผังโรงแรม'), 'v5-org-mode', { id: 'hotel' }))}`;
    } else if (focus) {
      const ancestors = graph.ancestors(focus).filter(x => allowed.has(x.id)), direct = graph.direct(focus).filter(x => allowed.has(x.id));
      const branch = x => {
        const child = graph.direct(x).filter(z => allowed.has(z.id));
        if (!child.length) return `<li class="v5-org-leaf">${orgProfileButton(x, x.id === person?.id)}</li>`;
        return `<li><details class="v5-org-branch" data-viewport-key="org-${e(x.id)}"><summary><span class="v5-org-summary-title">${A.avatar(x.id)}<span><strong>${e(S.personName(x))}</strong><small>${e(role(x))}</small></span></span><span class="v5-org-child-count">${child.length} ${t('reports', 'คน')}</span>${A.icon('down')}</summary><div class="v5-org-branch-content">${button(t('View profile', 'ดูประวัติ'), 'v5-org-person', { id: x.id, class: 'small' })}<ul class="v5-org-children">${child.slice(0, 8).map(z => `<li>${orgProfileButton(z, z.id === person?.id)}${graph.direct(z).length ? button(t('Explore reporting branch', 'ดูสายบังคับบัญชา'), 'v5-org-focus', { id: z.id, class: 'small' }) : ''}</li>`).join('')}</ul>${child.length > 8 ? `<p class="staff-count">${t('Showing', 'แสดง')} 8 / ${child.length} ${t('direct reports.', 'ผู้รายงานตรง')}</p>` : ''}${button(t('Focus this branch', 'โฟกัสสายนี้'), 'v5-org-focus', { id: x.id })}</div></details></li>`;
      };
      content = `${ancestors.length ? `<nav class="v5-org-breadcrumb" aria-label="${t('Reporting ancestors', 'ผู้บังคับบัญชาตามลำดับ')}">${ancestors.map(x => button(S.personName(x), 'v5-org-focus', { id: x.id, class: 'small' })).join('')}</nav>` : ''}<div class="v5-org-root">${orgProfileButton(focus, focus.id === person?.id)}<span class="v5-org-root-caption">${direct.length} ${t('direct reports', 'ผู้รายงานตรง')}</span></div>${direct.length ? `<p class="v5-org-relation">${t('Reports directly to', 'รายงานตรงต่อ')} ${e(S.personName(focus))}</p><ul class="v5-org-tree">${direct.map(branch).join('')}</ul>` : nothing(t('No direct reports are recorded for this person.', 'ไม่มีผู้รายงานตรงสำหรับบุคคลนี้'))}`;
    } else content = nothing(t('No reporting positions are recorded in this scope.', 'ไม่มีตำแหน่งในขอบเขตนี้'));
    return `<div class="v5-org-page">${context.showTitle === false ? '' : pageTitle(t('People & org chart', 'บุคลากรและผังองค์กร'))}${modeControls}${panel(t('Reporting lines', 'สายบังคับบัญชา'), filter + content + `<details class="v5-org-help"><summary>${t('How to read the chart', 'วิธีอ่านผัง')}</summary><p>${t('Each team reports to the person above it. Expand a team or focus a branch. Search finds everyone in this scope.', 'แต่ละทีมรายงานต่อบุคคลด้านบน ขยายทีมหรือเลือกสายบังคับบัญชา ค้นหาได้ทุกคนในขอบเขตนี้')}</p></details>`)}</div>`;
  };
  A.staffViews.org = p => A.v5OrgView(A.v5StaffContext(p));

  // Main and staff use the same reporting hierarchy. The other People tabs keep their existing views.
  const previousOrganizationView = A.organizationView, previousPeopleView = A.people;
  A.organizationView = () => {
    const route = A.ui.route;
    if (route.page !== 'people' || (q().tab || 'organization') !== 'organization') return previousOrganizationView();
    const query = { ...q() };
    if (!query.orgFocus && query.focus) query.orgFocus = A.row('positions', query.focus)?.personId;
    if (!query.orgSearch && query.search) query.orgSearch = query.search;
    if (!query.orgDept && query.dept) query.orgDept = query.dept;
    return A.v5OrgView({ scope: route.scope, showTitle: false, query }) + `<div class="v5-main-org-tools">${button(t('Edit organization', 'แก้ไของค์กร'), 'org-admin-open', { icon: 'edit' })}${route.scope === 'group' ? '' : button(t('Shared teams', 'ทีมส่วนกลาง'), 'filter', { icon: 'people', attrs: 'data-key="tab" data-value="shared"' })}</div>`;
  };
  A.people = () => {
    let html = previousPeopleView();
    if ((q().tab || 'organization') === 'organization') {
      html = html.replace(/<div class="filters"><div class="search-field">[\s\S]*?<input[^>]+id="people-search"[^>]*><\/div><\/div>/, '');
    }
    return `<div class="v5-main-people">${html}</div>`;
  };

  H['v5-org-mode'] = node => {
    const r = A.ui.route, next = { ...q(), orgMode: node.dataset.id };
    for (const key of ['orgFocus', 'orgSearch', 'orgDept', 'orgPage']) delete next[key];
    A.navigate(r.scope, r.page, r.sub, next);
    return true;
  };
  H['v5-org-focus'] = node => {
    const r = A.ui.route, p = current();
    const context = r.page === 'staff' && p ? A.v5StaffContext(p) : { scope: r.scope };
    if (!orgScope(context, hierarchy()).pool.some(x => x.id === node.dataset.id)) return true;
    const next = { ...q(), orgFocus: node.dataset.id, orgMode: 'hotel' };
    for (const key of ['orgSearch', 'orgDept', 'orgPage', 'search', 'dept', 'team', 'focus', 'view', 'p']) delete next[key];
    A.navigate(r.scope, r.page, r.sub, next);
    return true;
  };
  H['v5-org-person'] = node => {
    const p = current(), graph = hierarchy(), context = A.ui.route.page === 'staff' && p ? A.v5StaffContext(p) : { scope: A.ui.route.scope };
    const person = orgScope(context, graph).pool.find(x => x.id === node.dataset.id);
    if (!person) return true;
    const lead = graph.parent(person), direct = graph.direct(person);
    const canPreviewWorkspace = window.ORBIT_BUILD?.mode === 'main' && A.ui.route.page !== 'staff';
    const actions = button(t('Show in chart', 'แสดงในผัง'), 'v5-org-focus', { id: person.id }) + (canPreviewWorkspace ? button(t('Open staff dashboard', 'เปิดแดชบอร์ดพนักงาน'), 'staff-open', { id: person.id, kind: 'primary', icon: 'arrow' }) : '');
    A.dialog(S.personName(person), `<div class="staff-profile-detail">${A.avatar(person.id, 'xlarge')}<div><strong>${e(role(person))}</strong><p>${e(S.team(person))}</p></div></div><div class="record-grid"><div class="record-field"><label>${t('Hotel', 'โรงแรม')}</label><span>${e(A.scopeName(person.propertyId))}</span></div><div class="record-field"><label>${t('Department', 'แผนก')}</label><span>${e(S.dept(person))}</span></div><div class="record-field"><label>${t('Reports to', 'ผู้บังคับบัญชา')}</label><span>${lead ? e(S.personName(lead)) + ' · ' + e(role(lead)) : t('Group leadership', 'ผู้บริหารกลุ่ม')}</span></div><div class="record-field"><label>${t('Direct reports', 'ผู้รายงานตรง')}</label><span>${direct.length}</span></div></div>`, actions, { type: 'v5-org-person' });
    return true;
  };

  // Staff search includes only current role tasks, its department registers and basic directory profiles.
  const searchRows = (p, term) => {
    const match = text => String(text || '').toLowerCase().includes(term.toLowerCase());
    if (!term.trim()) return [];
    const tasks = S.allTasks(p).filter(x => match([x.id, x.title, x.description].join(' '))).map(x => ({ type: 'task', id: x.id, title: t(x.title, x.titleTh), sub: A.statusLabel(A.taskStatus(x)) }));
    const records = S.menuFor(p).flatMap(([key]) => S.register(p, key).filter(x => match([x.id, S.recordTitle(key, x), S.recordSub(key, x)].join(' '))).map(x => ({ type: key === 'tasks' ? 'task' : 'record', key, id: x.id, title: S.recordTitle(key, x), sub: S.recordSub(key, x) })));
    const peopleRows = orgScope(A.v5StaffContext(p), hierarchy()).pool.filter(x => match([x.name, x.nameTh, x.role, x.roleTh, x.employeeCode].join(' '))).map(x => ({ type: 'person', id: x.id, title: S.personName(x), sub: role(x) }));
    return [...new Map([...tasks, ...records, ...peopleRows].map(x => [x.type + '|' + (x.key || '') + '|' + x.id, x])).values()];
  };
  A.v5StaffSearchRows = searchRows;
  const fillSearch = text => {
    const p = current(), target = document.getElementById('v5-staff-search-results');
    if (!p || !target) return;
    const rows = searchRows(p, text);
    target.innerHTML = !text.trim() ? `<div class="staff-more-list">${tabButton(t('My work', 'งานของฉัน'), 'work', 'work')}${tabButton(t('Org chart', 'ผังองค์กร'), 'org', 'people')}${tabButton(t('Department', 'แผนก'), 'operations', 'grid')}</div>` : `<p class="staff-count">${rows.length} ${t('matches in this role', 'รายการในบทบาทนี้')}</p><div class="staff-register-list">${rows.slice(0, 10).map(x => `<button class="staff-register-row" data-action="${x.type === 'task' ? 'staff-task' : x.type === 'person' ? 'v5-org-person' : 'staff-record'}" data-id="${e(x.id)}" ${x.key ? `data-collection="${e(x.key)}"` : ''}><span><strong>${e(x.title)}</strong><small>${e(x.sub)}</small></span>${A.icon('chevron')}</button>`).join('') || nothing(t('No matching work or people.', 'ไม่พบงานหรือบุคคล'))}</div>${rows.length > 10 ? `<p class="staff-count">${t('Showing the first 10. Add a name, role or record number to narrow the search.', 'แสดง 10 รายการแรก เพิ่มชื่อ ตำแหน่ง หรือรหัสเพื่อจำกัดคำค้น')}</p>` : ''}`;
  };
  H['v5-staff-search'] = () => {
    if (!current()) return true;
    A.dialog(t('Search your workspace', 'ค้นหาในพื้นที่ทำงาน'), `<div class="field"><label for="v5-staff-search-input">${t('Your work, department records or people', 'งานของคุณ ข้อมูลแผนก หรือบุคคล')}</label><input type="search" class="input" id="v5-staff-search-input" autofocus placeholder="${t('Search name or work…', 'ค้นหาชื่อหรืองาน…')}"></div><div id="v5-staff-search-results" style="margin-top:18px"></div>`, '', { type: 'staff-search', size: 'wide' });
    fillSearch(''); return true;
  };
  document.addEventListener('input', event => { if (event.target.id === 'v5-staff-search-input') fillSearch(event.target.value); });
  document.addEventListener('keydown', event => {
    if (A.ui.route?.page === 'staff' && current() && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault(); event.stopImmediatePropagation(); H['v5-staff-search']();
    }
  }, true);

  // A changed organization filter starts at its first result page.
  const priorFilter = A.filter;
  A.filter = (key, value) => {
    if (['orgSearch', 'orgDept'].includes(key) && A.ui.route?.q) {
      delete A.ui.route.q.orgPage;
      if (A.ui.route.page === 'people') {
        if (key === 'orgSearch') delete A.ui.route.q.search;
        if (key === 'orgDept') { delete A.ui.route.q.dept; delete A.ui.route.q.team; }
      }
    }
    return priorFilter(key, value);
  };

  // Preserve the role on all view switches, and reset page/filter state when the view changes.
  H['staff-tab'] = node => {
    const person = current(), tab = node.dataset.id;
    if (person && A.staffLinks(person).some(x => x[0] === tab)) S.nav(tab, person);
    return true;
  };
  H['v5-staff-about'] = () => {
    const p = current(), canTransfer = !!p && S.isManager(p);
    const transfer = canTransfer ? `<section class="v5-staff-backup"><h2>${t('Save or move your workspace', 'สำรองหรือย้ายพื้นที่ทำงาน')}</h2><p>${t('Use a full workspace backup to move saved work between the two websites. Import replaces local changes after you review and confirm it.', 'ใช้สำรองข้อมูลทั้งพื้นที่ทำงานเพื่อย้ายงานระหว่างสองเว็บไซต์ การนำเข้าจะแทนที่การแก้ไขในเครื่องหลังตรวจสอบและยืนยัน')}</p><div class="v5-staff-backup-actions">${button(t('Export backup', 'ส่งออกสำรอง'), 'export-backup', { icon: 'download' })}${button(t('Import backup', 'นำเข้าสำรอง'), 'import-backup', { icon: 'upload' })}</div></section>` : '';
    A.dialog(t('About this workspace', 'เกี่ยวกับพื้นที่ทำงาน'), `<div class="staff-record-detail"><p>${t('Fictional hotel records. Changes are saved in this browser; separate websites and devices do not synchronize automatically.', 'ข้อมูลโรงแรมสมมติ การแก้ไขบันทึกในเบราว์เซอร์นี้ เว็บไซต์และอุปกรณ์แยกกันไม่ซิงก์อัตโนมัติ')}</p>${transfer}<details class="v5-org-help"><summary>${t('Demo and connection details', 'รายละเอียดการสาธิตและการเชื่อมต่อ')}</summary><p>${t('Switch person previews a role; it is not a secure sign-in. No live hotel, payroll, payment or social account is connected.', 'การเปลี่ยนพนักงานเป็นตัวอย่างบทบาท ไม่ใช่การลงชื่อเข้าระบบที่ปลอดภัย ไม่มีการเชื่อมต่อระบบโรงแรม เงินเดือน การชำระเงิน หรือโซเชียลจริง')}</p></details></div>`, '', { type: 'staff-about' }); return true;
  };
  H['staff-more'] = () => {
    const p = current();
    if (!p) return true;
    A.dialog(t('Workspace tools', 'เครื่องมือทำงาน'), `<div class="staff-more-list">${button(t('Search your workspace', 'ค้นหาในพื้นที่ทำงาน'), 'v5-staff-search', { icon: 'search' })}${A.staffLinks(p).filter(x => !['today', 'work', 'operations', 'org'].includes(x[0])).map(([id, label, icon]) => tabButton(label, id, icon)).join('')}${window.ORBIT_BUILD?.mode === 'main' ? button(t('Executive overview', 'ภาพรวมผู้บริหาร'), 'staff-owner', { icon: 'building' }) : ''}${button(t('Switch person', 'เปลี่ยนพนักงาน'), 'staff-select', { icon: 'people' })}${button(t('About this workspace', 'เกี่ยวกับพื้นที่ทำงาน'), 'v5-staff-about', { icon: 'info' })}</div>`);
    return true;
  };
})();
