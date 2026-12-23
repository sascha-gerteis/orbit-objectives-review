/* ORBIT 7 — a personal workspace that leads with the next useful action.
   Presentation only: all work, permissions and transitions use the existing records. */
(function () {
  'use strict';
  const A = window.Orbit, S = A.staff, e = A.e, t = A.t, H = A.actionHandlers;
  const q = () => A.ui.route?.q || {};
  const btn = (label, action, opts = {}) => A.button(label, action, opts);
  const tab = (label, id, icon, kind = 'secondary') => btn(label, 'staff-tab', { id, icon, kind });
  const active = x => !['completed','done','cancelled','closed'].includes(A.taskStatus(x));
  const accepted = x => ['completed','done'].includes(A.taskStatus(x));
  const day = (date, offset) => new Date(Date.parse(date + 'T12:00:00Z') + offset * 86400000).toISOString().slice(0,10);
  const role = p => t(p.role,p.roleTh);
  const title = (heading, body = '', action = '') => `<header class="v7-staff-page-title"><div><span class="v7-staff-eyebrow">${e(t('YOUR WORKSPACE','พื้นที่ทำงานของคุณ'))}</span><h1>${e(heading)}</h1>${body ? `<p>${e(body)}</p>` : ''}</div>${action}</header>`;
  const panel = (heading, body, action = '', sub = '', extra = '') => `<section class="v7-staff-panel ${extra}"><header><div><h2>${e(heading)}</h2>${sub ? `<p>${e(sub)}</p>` : ''}</div>${action}</header>${body}</section>`;
  const empty = (heading, body = '') => `<div class="v7-staff-empty">${A.icon('check')}<div><strong>${e(heading)}</strong>${body ? `<p>${e(body)}</p>` : ''}</div></div>`;
  const due = x => `${A.date(x.dueAt || x.dueDate)}${x.dueAt ? ' · ' + A.time(x.dueAt) : ''}`;
  const locationName = x => typeof x.location === 'object' ? x.location.label || x.location.name || '' : x.location || '';
  const status = x => A.badge(A.statusLabel(A.taskStatus(x)), A.statusTone(A.taskStatus(x)));

  function tasksList(rows, owners = false, limit = 3) {
    return rows.length ? `<div class="v7-work-list">${rows.slice(0,limit).map(x => {
      const checks = (x.checklist || []).filter(s => s.required !== false), done = checks.filter(s => s.done).length;
      return `<button type="button" class="v7-work-row" data-action="staff-task" data-id="${e(x.id)}"><span class="v7-work-marker ${e(A.taskStatus(x))}">${A.icon(A.taskStatus(x) === 'review' ? 'check' : 'work')}</span><span class="v7-work-copy"><span class="v7-work-meta">${status(x)}${['urgent','critical','high'].includes(x.priority) ? `<span class="v7-priority-label">${t('Priority','สำคัญ')}</span>` : ''}</span><strong>${e(t(x.title,x.titleTh))}</strong><small>${owners ? e(A.personName(x.assigneeId)) + ' · ' : ''}${e(locationName(x))}${locationName(x) ? ' · ' : ''}${t('Due','กำหนด')} ${due(x)}</small>${checks.length ? `<span class="v7-work-progress"><progress value="${done}" max="${checks.length}" aria-label="${e(t('Checklist completed','ขั้นตอนที่ทำครบ'))}"></progress><span>${done}/${checks.length} ${t('steps','ขั้นตอน')}</span></span>` : ''}</span>${A.icon('chevron')}</button>`;
    }).join('')}</div>` : empty(t('You are up to date','ไม่มีงานค้าง'),t('New assignments will appear here.','งานใหม่จะแสดงที่นี่'));
  }
  A.v7StaffTasksList = tasksList;

  function caseData(p) {
    const rows = A.workflow?.visibleCases({ scope:p.propertyId, actorId:p.id }) || [];
    const order = { urgent:0, critical:0, high:1, medium:2, low:3 };
    const open = rows.filter(c => !['closed','cancelled'].includes(c.status)).sort((a,b) => (order[a.priority] ?? 2) - (order[b.priority] ?? 2) || String(a.dueAt || '').localeCompare(String(b.dueAt || '')));
    const actions = open.flatMap(c => (A.workflow.nextActions(c,p.id) || []).map(action => ({ ...action, c })));
    return { rows,open,actions };
  }

  function focusCard(p, mine, cases) {
    const next = cases.actions[0];
    const runnable = mine.filter(x => active(x) && !['review','blocked'].includes(A.taskStatus(x))).sort(A.taskSort);
    const task = runnable[0] || mine.filter(x => A.taskStatus(x) === 'blocked').sort(A.taskSort)[0];
    const needsHelp = next ? ['blocked','rejected'].includes(next.step.status) : !!task && A.taskStatus(task) === 'blocked';
    const blockers = task ? (task.blockers || []).filter(x => typeof x === 'string' || !x.resolved).map(x => typeof x === 'string' ? x : x.description || x.reason || x.label).filter(Boolean).join('; ') : '';
    const heading = next ? t(next.step.title,next.step.titleTh) : task ? t(task.title,task.titleTh) : t('Your work is in a good place','งานของคุณพร้อมแล้ว');
    const sub = next ? next.c.title : task ? needsHelp ? blockers || task.holdReason || t('Review what is blocking this work and ask for help before resuming.','ตรวจอุปสรรคของงานและขอความช่วยเหลือก่อนทำต่อ') : locationName(task) || S.dept(p) : t('Check the handover or report something that needs attention.','ตรวจงานส่งมอบหรือแจ้งเรื่องที่ต้องดำเนินการ');
    const steps = next ? (next.c.steps || []).filter(x => x.status !== 'skipped') : task ? (task.checklist || []).filter(x => x.required !== false) : [];
    const count = next ? steps.filter(x => ['completed','approved'].includes(x.status)).length : steps.filter(x => x.done).length;
    const primary = next ? btn(needsHelp ? t('Review blocked step','ตรวจขั้นตอนที่ติดขัด') : t('Open this case','เปิดเคสนี้'),'v6-open-case',{id:next.c.id,kind:'primary',icon:'arrow'}) : task ? btn(needsHelp ? t('Review blocker','ตรวจอุปสรรค') : t('Open assignment','เปิดงานนี้'),'staff-task',{id:task.id,kind:'primary',icon:'arrow'}) : tab(t('View handover','ดูงานส่งมอบ'),'cases','arrow','primary');
    const label = needsHelp ? t('THIS WORK NEEDS HELP','งานนี้ต้องการความช่วยเหลือ') : next ? next.step.kind === 'approval' || next.step.kind === 'verification' ? t('READY FOR YOUR REVIEW','พร้อมให้คุณตรวจ') : t('YOUR NEXT CASE ACTION','ขั้นตอนเคสถัดไปของคุณ') : task ? t('YOUR NEXT ASSIGNMENT','งานถัดไปของคุณ') : t('READY FOR THE NEXT THING','พร้อมสำหรับงานถัดไป');
    return `<section class="v7-next-action"><div class="v7-next-orbit" aria-hidden="true"></div><div class="v7-next-top"><span class="v7-staff-eyebrow">${e(label)}</span>${next ? A.badge(t('Case','เคส'),'neutral') : task ? status(task) : A.icon('check')}</div><h2>${e(heading)}</h2><p>${e(sub)}</p>${next || task ? `<div class="v7-next-context"><span>${A.icon('clock')} ${t('Due','กำหนด')} ${due(next?.c || task)}</span>${next ? `<span>${A.icon('people')} ${e(A.personName(next.c.ownerId))}</span>` : ''}</div>` : ''}${steps.length ? `<div class="v7-next-progress"><div aria-label="${count} / ${steps.length} ${e(t('steps complete','ขั้นตอนที่เสร็จ'))}" role="img">${steps.map(x => `<i class="${(next ? ['completed','approved'].includes(x.status) : x.done) ? 'complete' : ''}"></i>`).join('')}</div><small>${count}/${steps.length} ${t('steps complete','ขั้นตอนที่เสร็จ')}${next ? ' · ' + t('across the case','ทั้งเคส') : ''}</small></div>` : ''}<footer>${primary}${tab(t('All my work','งานทั้งหมด'),'work','work')}</footer></section>`;
  }

  function shiftCard(p) {
    const shifts = S.shiftToday(p), manager = S.managerOf(p);
    return `<aside class="v7-shift-card"><div class="v7-shift-label">${A.icon('calendar')}<span>${t('Your shift today','กะของคุณวันนี้')}</span></div><strong>${e(shifts.length ? shifts.map(S.shiftLabel).join(' · ') : t('Not published','ยังไม่ประกาศ'))}</strong><span class="v7-shift-date">${A.date(A.today(),{weekday:'long',day:'numeric',month:'short'})}</span>${tab(t('Open schedule','ดูตารางงาน'),'schedule','calendar')}<div class="v7-shift-lead">${manager ? `<button data-action="v5-org-person" data-id="${e(manager.id)}">${A.avatar(manager.id,'large')}<span><small>${t('Your reporting manager','ผู้บังคับบัญชาของคุณ')}</small><strong>${e(S.personName(manager))}</strong><small>${e(role(manager))}</small></span>${A.icon('chevron')}</button>` : `<div>${A.icon('people')}<span><small>${t('Reporting line','สายบังคับบัญชา')}</small><strong>${t('Group leadership','ผู้บริหารกลุ่ม')}</strong></span></div>`}</div></aside>`;
  }

  function stateStrip(p, mine, cases) {
    const counts = S.taskCounts(mine), review = S.reviewTasks(p).length, manager = S.isManager(p);
    const items = manager ? [
      [review,t('Work to review','งานรอตรวจ'),'approvals','check'],
      [S.taskCounts(S.teamTasks(p)).blocked,t('Team work on hold','งานทีมที่พัก'),'team','clock','queue','blocked'],
      [cases.open.length,t('Open cases','เคสที่เปิด'),'cases','link']
    ] : [
      [counts.open,t('Open assignments','งานที่เปิด'),'work','work','state','active'],
      [counts.review,t('Submitted for review','ส่งให้ตรวจแล้ว'),'work','check','state','review'],
      [counts.done,t('Accepted work','งานที่ตรวจรับแล้ว'),'work','check','state','completed']
    ];
    return `<nav class="v7-staff-pulse" aria-label="${t('Work summary','สรุปงาน')}">${items.map(([n,label,id,icon,key,value]) => `<button data-action="${key?'v7-staff-open-filter':'staff-tab'}" data-id="${id}" ${key?`data-key="${key}" data-value="${value}"`:''}><span class="v7-pulse-icon">${A.icon(icon)}</span><span><strong>${A.n(n)}</strong><small>${e(label)}</small></span>${A.icon('chevron')}</button>`).join('')}</nav>`;
  }

  function coverage(p) {
    const team = S.reports(p), ids = new Set(team.map(x => x.id));
    const dates = Array.from({length:7},(_,i) => day(A.today(),i));
    const roster = A.get('roster').filter(x => ids.has(x.personId) && S.validShift(x));
    const values = dates.map(date => ({date,n:new Set(roster.filter(x => x.date === date).map(x => x.personId)).size}));
    const max = Math.max(1,...values.map(x => x.n));
    return `<div class="v7-coverage-bars" role="img" aria-label="${e(t('Published team shifts','กะทีมที่ประกาศ') + ': ' + values.map(x => x.date + ' ' + x.n).join(', '))}">${values.map((x,i) => `<div class="${i===0?'current':''}"><strong>${A.n(x.n)}</strong><div><i style="height:${x.n / max * 100}%"></i></div><span>${A.date(x.date,{weekday:'short'})}</span></div>`).join('')}</div><p class="v7-staff-note">${t('Published shifts for your reporting team. Attendance is recorded separately.','กะที่ประกาศสำหรับทีมของคุณ การลงเวลาบันทึกแยกต่างหาก')}</p>`;
  }

  function workDistribution(tasks) {
    const rows = A.v5StaffWorkBuckets(tasks), total = rows.reduce((n,x) => n + x.value,0);
    return `<div class="v7-team-distribution"><div class="v7-team-total"><strong>${A.n(total)}</strong><span>${t('assigned records','รายการงานที่มอบหมาย')}</span></div><div class="v7-distribution-bar" role="img" aria-label="${e(rows.map(x => `${x.label}: ${x.value}`).join(', '))}">${rows.filter(x => x.value).map(x => `<span style="width:${x.value / Math.max(1,total) * 100}%;background:${x.color}"></span>`).join('')}</div><div class="v7-distribution-labels">${rows.map(x => `<div><i style="background:${x.color}"></i><span>${e(x.label)}</span><strong>${A.n(x.value)}</strong></div>`).join('')}</div></div>`;
  }

  function decisionSummary(p) {
    const reviews = S.reviewTasks(p), leaves = S.teamLeaves(p), purchases = S.purchaseApprovals(p);
    if (!reviews.length && !leaves.length && !purchases.length) return '';
    return panel(t('Waiting for your decision','รอการตัดสินใจของคุณ'), `<div class="v7-decision-summary">${reviews.length ? `<button data-action="staff-tab" data-id="approvals"><span>${A.icon('check')}</span><div><strong>${reviews.length} ${t('work reviews','งานรอตรวจ')}</strong><small>${t('Evidence ready for your decision','ตรวจหลักฐานก่อนตัดสินใจ')}</small></div>${A.icon('chevron')}</button>` : ''}${leaves.length ? `<button data-action="staff-tab" data-id="approvals"><span>${A.icon('calendar')}</span><div><strong>${leaves.length} ${t('leave requests','คำขอลา')}</strong><small>${t('Check the coverage plan','ตรวจแผนกำลังคน')}</small></div>${A.icon('chevron')}</button>` : ''}${purchases.length ? `<button data-action="staff-tab" data-id="approvals"><span>${A.icon('wallet')}</span><div><strong>${purchases.length} ${t('purchase approvals','รายการจัดซื้อรออนุมัติ')}</strong><small>${t('Review value and reason','ตรวจยอดและเหตุผล')}</small></div>${A.icon('chevron')}</button>` : ''}</div>`,tab(t('View decisions','ดูรายการตัดสินใจ'),'approvals','arrow'));
  }

  A.staffViews.today = p => {
    const mine = S.ownTasks(p), cases = caseData(p), manager = S.isManager(p);
    const priorities = mine.filter(active).sort(A.taskSort);
    return `<div class="v7-staff-today"><header class="v7-staff-greeting"><div><span class="v7-staff-eyebrow">${e(A.scopeName(p.propertyId))}</span><h1>${t('Hello','สวัสดี')}, ${e(S.personName(p).split(' ')[0])}<span class="v7-greeting-dot">.</span></h1><p>${e(role(p))}</p></div>${A.avatar(p.id,'xlarge')}</header><div class="v7-staff-hero-grid">${focusCard(p,mine,cases)}${shiftCard(p)}</div>${stateStrip(p,mine,cases)}<div class="v7-staff-quick-actions">${btn(t('Report an issue','แจ้งปัญหา'),'v6-new',{kind:'primary',icon:'plus'})}${tab(t('Cases & handover','เคสและส่งมอบ'),'cases','link')}${tab(t('People & org chart','บุคลากรและผังองค์กร'),'org','people')}</div>${manager ? decisionSummary(p) : ''}${manager ? `<div class="v7-staff-insights">${panel(t('Team workload','ภาระงานทีม'),workDistribution(S.teamTasks(p)),tab(t('View team','ดูทีม'),'team','arrow'))}${panel(t('Coverage ahead','กำลังคนล่วงหน้า'),coverage(p),tab(t('Team roster','ตารางทีม'),'team','calendar'),t('Next seven days','เจ็ดวันถัดไป'))}</div>` : ''}${panel(t('My priorities','งานสำคัญของฉัน'),tasksList(priorities,false,3),tab(t('View all','ดูทั้งหมด'),'work','arrow'),t('Assigned to you, ordered by priority','งานที่มอบหมายให้คุณ เรียงตามความสำคัญ'))}<div class="v7-staff-bottom-tools"><button data-action="staff-tab" data-id="operations"><span>${A.icon(A.deptIcon(p.departmentCode))}</span><div><small>${t('YOUR DEPARTMENT','แผนกของคุณ')}</small><strong>${e(S.dept(p))}</strong></div>${A.icon('arrow')}</button><button data-action="staff-tab" data-id="assistant"><span>${A.icon('spark')}</span><div><small>${t('ASK YOUR WORKSPACE','ถามข้อมูลในพื้นที่ทำงาน')}</small><strong>${t('Ask ORBIT','ถาม ORBIT')}</strong></div>${A.icon('arrow')}</button></div></div>`;
  };

  H['v7-staff-open-filter'] = node => {
    const p = S.person(), id = node.dataset.id, key = node.dataset.key;
    if (p && (id === 'work' && key === 'state' || id === 'team' && key === 'queue' && S.isManager(p))) S.nav(id,p,{[key]:node.dataset.value});
    return true;
  };
  A.staffViews.work = p => {
    const all = S.ownTasks(p), state = q().state || 'active';
    const rows = all.filter(x => state === 'all' || state === 'active' && active(x) || state === 'completed' && accepted(x) || A.taskStatus(x) === state);
    const counts = S.taskCounts(all), pg = S.pager(rows.length,8);
    const states = [['active',t('Active','กำลังทำ')],['open',t('To do','รอทำ')],['in_progress',t('In progress','กำลังดำเนินการ')],['review',t('In review','รอตรวจ')],['blocked',t('On hold','พักงาน')],['completed',t('Accepted','ตรวจรับแล้ว')],['all',t('All','ทั้งหมด')]];
    return `<div class="v7-staff-work">${title(t('My work','งานของฉัน'),t('The brief, steps and evidence stay with every assignment.','รายละเอียด ขั้นตอน และหลักฐานอยู่กับทุกงาน'))}<div class="v7-work-overview"><span><strong>${counts.open}</strong>${t('open assignments','งานที่เปิด')}</span><span><strong>${counts.review}</strong>${t('submitted for review','ส่งให้ตรวจแล้ว')}</span><span><strong>${counts.done}</strong>${t('accepted','ตรวจรับแล้ว')}</span></div>${panel(t('Assignments','งานที่ได้รับ'),`<div class="v7-work-filters"><label for="v7-work-state">${t('Show','แสดง')}</label><select class="input" id="v7-work-state" data-filter="state">${states.map(([id,label]) => `<option value="${id}" ${id===state?'selected':''}>${e(label)}</option>`).join('')}</select><span role="status">${rows.length} ${t('assignments','งาน')}</span></div>${tasksList(pg.items(rows),false,8)}${pg.html}`)}<p class="v7-staff-note">${t('Submitted work stays in review until the named reviewer accepts it.','งานที่ส่งยังคงรอตรวจจนกว่าผู้ตรวจที่ระบุจะตรวจรับ')}</p></div>`;
  };

  A.staffViews.team = p => {
    if (!S.isManager(p)) return empty(t('No reporting team','ไม่มีทีมที่รายงาน'),t('Your assignments are in My work.','งานของคุณอยู่ในงานของฉัน'));
    const branch = S.reports(p), direct = S.direct(p), tasks = S.teamTasks(p), mode = q().teamMode || 'direct';
    const term = String(q().teamSearch || '').toLowerCase(), list = (mode === 'all' ? branch : direct).filter(x => !term || [x.name,x.nameTh,x.role,x.roleTh,x.teamName].join(' ').toLowerCase().includes(term));
    const pg = S.pager(list.length,8), byPerson = new Map();
    for (const task of tasks) {if (!byPerson.has(task.assigneeId)) byPerson.set(task.assigneeId,[]); byPerson.get(task.assigneeId).push(task);}
    const roster = A.get('roster').filter(x => x.date === A.today());
    const queue = q().queue || 'priority', work = tasks.filter(x => queue === 'blocked' ? A.taskStatus(x) === 'blocked' : queue === 'review' ? A.taskStatus(x) === 'review' : active(x));
    return `<div class="v7-staff-team">${title(t('Your team, in view','ทีมของคุณในมุมมองเดียว'),`${direct.length} ${t('direct reports','ผู้รายงานตรง')} · ${branch.length} ${t('people in your reporting team','คนในทีมของคุณ')}`,btn(t('Assign work','มอบหมายงาน'),'staff-assign',{kind:'primary',icon:'plus'}))}<div class="v7-staff-insights">${panel(t('Team workload','ภาระงานทีม'),workDistribution(tasks))}${panel(t('Published coverage','กำลังคนที่ประกาศ'),coverage(p),'',t('Next seven days','เจ็ดวันถัดไป'))}</div>${panel(t('People & coverage','บุคลากรและกำลังคน'),`<div class="staff-filterbar">${S.select('teamMode',[['direct',t('Direct reports','ผู้รายงานตรง')],['all',t('Entire reporting team','ทุกคนในทีม')]],mode,t('Team scope','ขอบเขตทีม'))}${S.search('staff-team-search','teamSearch',t('Find a team member','ค้นหาสมาชิกทีม'),q().teamSearch)}</div><div class="v7-team-people">${pg.items(list).map(person => {
      const work = byPerson.get(person.id) || [], counts = S.taskCounts(work), shifts = roster.filter(x => x.personId === person.id);
      return `<article class="v7-team-person">${A.avatar(person.id,'large')}<div class="v7-team-person-copy"><strong>${e(S.personName(person))}</strong><span>${e(role(person))}</span><small>${e(shifts.length ? shifts.map(S.shiftLabel).join(' · ') : t('No published shift','ยังไม่มีกะประกาศ'))}</small></div><div class="v7-team-person-work"><span><strong>${counts.open}</strong> ${t('open','งานที่เปิด')}</span>${counts.blocked ? `<span class="v7-priority-label">${counts.blocked} ${t('on hold','พักงาน')}</span>` : ''}</div><div class="v7-team-person-actions">${btn(t('View work','ดูงาน'),'staff-member',{id:person.id})}${btn(t('Assign','มอบหมาย'),'staff-assign',{id:person.id,icon:'plus'})}</div></article>`;
    }).join('') || empty(t('No matching people','ไม่พบบุคคลที่ตรงกัน'))}</div>${pg.html}`,tab(t('Org chart','ผังองค์กร'),'org','people'))}${panel(t('Team work queue','คิวงานทีม'),`<div class="staff-filterbar">${S.select('queue',[['priority',t('Active priorities','งานสำคัญที่เปิด')],['blocked',t('On hold','พักงาน')],['review',t('Awaiting review','รอตรวจ')]],queue,t('Queue','คิว'))}</div>${tasksList(work,true,8)}${work.length>8 ? `<p class="v7-staff-note">${t('Showing the first eight by priority. Open a team member above for individual workload.','แสดงแปดรายการแรกตามความสำคัญ เปิดสมาชิกทีมด้านบนเพื่อดูงานส่วนตัว')}</p>` : ''}`)}</div>`;
  };

  A.staffViews.approvals = p => {
    if (!S.isManager(p)) return empty(t('No approvals for this role','บทบาทนี้ไม่มีรายการอนุมัติ'));
    const reviews = S.reviewTasks(p), leaves = S.teamLeaves(p), purchases = S.purchaseApprovals(p), pg = S.pager(reviews.length,8);
    const decisions = caseData(p).actions.filter(x => ['approval','verification'].includes(x.step.kind));
    const pendingLeaves = leaves.map(x => `<button class="v7-decision-row" data-action="staff-leave-detail" data-id="${e(x.id)}">${A.avatar(x.personId)}<span><strong>${e(A.personName(x.personId))}</strong><small>${e(x.name)} · ${A.date(x.startDate)} – ${A.date(x.endDate)}</small></span>${A.icon('chevron')}</button>`).join('');
    return `<div class="v7-staff-approvals">${title(t('Decisions that need you','รายการที่รอคุณตัดสินใจ'),t('Review the evidence, check the context, then record your decision.','ตรวจหลักฐานและบริบทก่อนบันทึกการตัดสินใจ'))}${decisions.length ? panel(t('Case decisions','การตัดสินใจในเคส'),`<div class="v7-decision-list">${decisions.map(x => `<button class="v7-decision-row" data-action="v6-open-case" data-id="${e(x.c.id)}"><span class="v7-decision-icon">${A.icon('link')}</span><span><strong>${e(t(x.step.title,x.step.titleTh))}</strong><small>${e(x.c.title)}</small></span>${A.icon('chevron')}</button>`).join('')}</div>`) : ''}${panel(t('Work reviews','งานรอตรวจ'),reviews.length ? tasksList(pg.items(reviews),true,8)+pg.html : empty(t('No work reviews waiting','ไม่มีงานรอตรวจ')), '',t('Only assignments naming you as the independent reviewer','เฉพาะงานที่ระบุคุณเป็นผู้ตรวจอิสระ'))}<div class="v7-staff-insights">${panel(t('Leave coverage','กำลังคนเมื่อมีการลา'),leaves.length ? `<div class="v7-decision-list">${pendingLeaves}</div>` : empty(t('No pending requests','ไม่มีคำขอค้าง')))}${panel(t('Purchase decisions','การตัดสินใจจัดซื้อ'),purchases.length ? `<div class="v7-decision-list">${purchases.map(x => `<button class="v7-decision-row" data-action="staff-purchase" data-id="${e(x.id)}"><span class="v7-decision-icon">${A.icon('wallet')}</span><span><strong>${e(A.row('purchaseOrders',x.recordId)?.number || x.id)}</strong><small>${A.money(x.amount)} · ${e(x.reason || t('Review request','ตรวจคำขอ'))}</small></span>${A.icon('chevron')}</button>`).join('')}</div>` : empty(t('No purchase approvals waiting','ไม่มีรายการจัดซื้อรออนุมัติ')))}</div></div>`;
  };

  // Keep every person and every filter; the two examples introduce the workspace quickly.
  A.staffViews.select = () => {
    const all = A.get('people'), hotel = q().hotel || '', department = q().dept || '', mode = q().mode || '', term = String(q().search || '').trim().toLowerCase();
    const managerPositions = new Set(A.get('positions').map(x => x.reportsToPositionId));
    const isManager = p => ['group_executive','general_manager','director','department_manager','assistant_manager','supervisor','shared_director','shared_manager'].includes(p.level) || managerPositions.has(p.positionId || p.primaryPositionId);
    const filtered = all.filter(p => (!hotel || p.propertyId === hotel) && (!department || p.departmentCode === department) && (!mode || (mode === 'manager') === isManager(p)) && (!term || [p.name,p.nameTh,p.role,p.roleTh,p.employeeCode,p.teamName].join(' ').toLowerCase().includes(term)));
    const pg = S.pager(filtered.length,8), prop = hotel && hotel !== 'group' ? hotel : 'azure';
    const picks = hotel === 'group' ? [] : [all.find(x => x.propertyId === prop && x.level === 'general_manager'),all.find(x => x.propertyId === prop && x.roleCode === 'room_attendant')].filter(Boolean);
    return `<div class="v7-workspace-selector">${title(t('A workspace for every person','พื้นที่ทำงานสำหรับทุกคน'),t('Choose a colleague to see their shift, work and team.','เลือกพนักงานเพื่อดูกะ งาน และทีมของเขา'))}${picks.length && !term && !department && !mode ? `<div class="v7-workspace-previews">${picks.map((p,i) => `<button class="v7-workspace-preview ${i===0?'manager':'employee'}" data-action="staff-open" data-id="${e(p.id)}"><span class="v7-workspace-preview-top"><span>${isManager(p) ? t('MANAGER','ผู้จัดการ') : t('EMPLOYEE','พนักงาน')}</span>${A.icon('arrow')}</span><div>${A.avatar(p.id,'xlarge')}<span><strong>${e(S.personName(p))}</strong><small>${e(role(p))}</small></span></div><p>${isManager(p) ? t('See the team. Clear the blockers.','ดูทีมและจัดการอุปสรรค') : t('Know what comes next. Get it done.','รู้ว่าต้องทำอะไร แล้วทำให้เสร็จ')}</p><footer>${e(A.scopeName(p.propertyId))}<span>${t('Open workspace','เปิดพื้นที่ทำงาน')} ${A.icon('chevron')}</span></footer></button>`).join('')}</div>` : ''}${panel(t('Find your colleague','ค้นหาเพื่อนร่วมงาน'),`<div class="staff-filterbar">${S.search('staff-search','search',t('Name, role or employee number','ชื่อ ตำแหน่ง หรือรหัสพนักงาน'),q().search)}${S.select('hotel',[['',t('All hotels','ทุกโรงแรม')],['group',t('Shared group','ส่วนกลาง')],...A.properties().map(p => [p.id,t(p.name,p.nameTh)])],hotel,t('Hotel','โรงแรม'))}<details class="v5-directory-filters" ${department || mode ? 'open' : ''}><summary>${t('Filter roles and departments','กรองบทบาทและแผนก')}</summary><div>${S.select('mode',[['',t('All roles','ทุกบทบาท')],['manager',t('Managers','ผู้จัดการ')],['employee',t('Employees','พนักงาน')]],mode,t('Role','บทบาท'))}${S.select('dept',[['',t('All departments','ทุกแผนก')],...A.seed.departmentDefinitions.map(d => [d.code,t(d.name,d.nameTh)])],department,t('Department','แผนก'))}</div></details></div><p class="v7-directory-count" role="status">${A.n(filtered.length)} ${t('people','คน')}</p><div class="staff-directory">${pg.items(filtered).map(p => `<button class="staff-person-row" data-action="staff-open" data-id="${e(p.id)}">${A.avatar(p.id,'large')}<span><strong>${e(S.personName(p))}</strong><small>${e(role(p))}</small><small>${e(A.scopeName(p.propertyId))}</small></span>${A.icon('chevron')}</button>`).join('') || empty(t('No matching people','ไม่พบบุคคลที่ตรงกัน'),t('Clear a filter or search by role.','ล้างตัวกรองหรือค้นหาตามตำแหน่ง'))}</div>${pg.html}`)}</div>`;
  };

  const previousOrg = A.v5OrgView;
  const personCard = (p,self=false) => `<button class="v5-org-person ${self?'v5-org-current':''}" data-action="v5-org-person" data-id="${e(p.id)}">${A.avatar(p.id,'large')}<span><strong>${e(S.personName(p))}${self?`<em>${t('You','คุณ')}</em>`:''}</strong><small>${e(role(p))}</small><small>${e(A.scopeName(p.propertyId))}</small></span>${A.icon('chevron')}</button>`;
  A.v5OrgView = (context={}) => {
    const p = context.person || A.person(context.personId), query = context.query || q(), mode = query.orgMode || (p ? S.isManager(p)?'branch':'line':'hotel');
    if (p && mode === 'line' && !query.orgSearch && !query.orgDept && !query.orgFocus) {
      const graph = A.v5StaffHierarchy(), lead = graph.parent(p), direct = graph.direct(p), ancestors = graph.ancestors(p).filter(x => x.id !== lead?.id);
      return `<div class="v5-org-page v7-org-page">${title(t('People around you','ทีมรอบตัวคุณ'),t('Your reporting line, with the right person one tap away.','สายบังคับบัญชาและผู้รับผิดชอบที่เปิดดูได้ทันที'))}<div class="v5-org-mode">${btn(t('My line','สายของฉัน'),'v5-org-mode',{id:'line',kind:'primary',attrs:'aria-pressed="true"'})}${btn(t('Hotel chart','ผังโรงแรม'),'v5-org-mode',{id:'hotel',attrs:'aria-pressed="false"'})}</div>${panel(t('Your reporting line','สายบังคับบัญชาของคุณ'),`<div class="v7-org-personal-line">${lead ? `<div class="v7-org-context-label">${t('YOUR MANAGER','ผู้บังคับบัญชาของคุณ')}</div>${personCard(lead)}<div class="v7-org-connector" aria-hidden="true"></div>` : ''}<div class="v7-org-context-label">${t('YOU','คุณ')}</div>${personCard(p,true)}${direct.length ? `<div class="v7-org-connector" aria-hidden="true"></div><div class="v7-org-context-label">${t('DIRECT REPORTS','ผู้รายงานตรง')}</div><div class="v5-org-children">${direct.map(x => personCard(x)).join('')}</div>` : ''}${ancestors.length ? `<details class="v7-org-senior-line" data-viewport-key="v7-senior-${e(p.id)}"><summary>${t('See the full leadership line','ดูสายผู้บริหารทั้งหมด')}</summary><ol>${ancestors.map(x => `<li>${personCard(x)}</li>`).join('')}</ol></details>` : ''}</div>`,btn(t('Explore hotel team','สำรวจทีมโรงแรม'),'v5-org-mode',{id:'hotel',icon:'people'}))}<div class="v7-org-help-card">${A.icon('people')}<p>${t('Open any person for their role and reporting team. Use the hotel chart to find colleagues in another department.','เปิดบุคคลเพื่อดูตำแหน่งและทีม ใช้ผังโรงแรมเพื่อค้นหาเพื่อนร่วมงานต่างแผนก')}</p></div></div>`;
    }
    return previousOrg(context).replace('class="v5-org-page"','class="v5-org-page v7-org-page"');
  };

  // The legacy role guard hides the reassignment button, which also held the
  // assignee's name. Keep that context visible without granting assignment access.
  const previousDrawTask = A.drawTask;
  A.drawTask = () => {
    const out = previousDrawTask();
    if (A.ui.route?.page !== 'staff' || !S.person()) return out;
    const task = A.row('tasks',A.ui.drawer?.id);
    const hiddenAssignee = document.querySelector('#overlay-root .task-detail-meta [data-action="task-assign"][hidden]');
    if (task && hiddenAssignee) hiddenAssignee.outerHTML = `<strong class="v7-task-assignee">${A.avatar(task.assigneeId)}<span>${e(A.personName(task.assigneeId))}</span></strong>`;
    return out;
  };

  const previousOperations = A.staffViews.operations;
  A.staffViews.operations = p => `<div class="v7-staff-department" data-department="${e(p.departmentCode)}">${previousOperations(p)}</div>`;
  const previousSchedule = A.staffViews.schedule || S.schedule;
  A.staffViews.schedule = p => `<div class="v7-staff-schedule">${previousSchedule(p)}</div>`;
})();
