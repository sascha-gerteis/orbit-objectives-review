/* ORBIT 13: visible essentials and a usable, scoped record assistant. */
(function () {
  'use strict';
  const A = window.Orbit, R = A.release12, H = A.actionHandlers, e = A.e;
  const previousHome = A.home, previousAnswer = A.v6Answer, previousPeople = A.people;
  const state = { busy: false, draft: '' };
  const scope = () => R.scope();
  const query = () => A.ui.route?.q || {};
  const button = (label, action, attrs = '', kind = 'secondary') => A.button(label, action, { kind, attrs });
  const go = (label, page, sub = '', q = {}, property = scope()) => button(label, 'v12-go', `data-page="${e(page)}" data-sub="${e(sub)}" data-scope="${e(property)}" data-query="${e(JSON.stringify(q))}"`);
  const metric = (out, label, value) => out.metrics.push({ label, value });
  const personName = p => p?.name || 'Unassigned';
  const ownContext = input => {
    if (A.connection?.mode === 'shared') return A.v5AIContext({ scope: input?.scope || scope(), staff: true, personId: A.connection.actorId || '__missing__' });
    if (A.ui.route?.page === 'staff') return A.v5AIContext({ scope: scope(), staff: true, personId: A.staff.person()?.id || '__missing__' });
    return A.v5AIContext(input || {});
  };
  const peopleFor = c => R.people(c.scope);
  const allowedIds = c => new Set(c.person ? [c.person.id, ...(c.manager ? c.reportIds || [] : [])] : peopleFor(c).map(p => p.id));
  const namedPeople = (text, people) => people.filter(p => [p.name, p.nameTh, p.employeeCode].filter(Boolean).some(name => text.includes(String(name).toLowerCase())) || String(p.name || '').split(' ').some(name => name.length >= 4 && new RegExp('(?:^|[^a-z])' + name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z])').test(text)));
  const answer = (c, title, intent, lines = []) => ({ title, intent, scope: c.scope, personId: c.personId, asOf: R.DATE, computedAt: A.now(), period: { start: R.DATE.slice(0, 7) + '-01', end: R.DATE }, allowed: !c.invalidPerson, metrics: [], lines, actions: [], sources: [], supported: true });
  const action = (out, label, target) => out.actions.push({ label, intent: 'v13-' + target });
  function denied(c, what) { return answer(c, 'This information belongs to another role', 'v13-denied', ['Your current employee view can show your own ' + what + ' and the work your reporting role is allowed to manage. Choose one of your own questions below.']); }
  function financeOptions(propertyId, person) {
    const o = { ...R.financialOptions(propertyId, person || null), period: R.DATE.slice(0, 7) };
    return person ? { ...o, role: 'employee', actorId: person.id } : o;
  }
  function financeRows(c) {
    if (!R.finance) return [];
    const props = c.scope === 'group' ? A.properties() : A.properties().filter(p => p.id === c.scope);
    return props.map(p => { const options = financeOptions(p.id, c.person); return { property: p, options, state: R.finance.getFinancialState(options), summary: R.finance.getFinancialSummary(options) }; });
  }
  const consumed = r => (r.events || []).reduce((n, ev) => n + (ev.type === 'redeemed' ? Number(ev.quantity) : ev.type === 'reversed' ? -Number(ev.quantity) : 0), 0);
  function sourceNote(out, text) { out.lines.push(text || 'Demo records · 21 December 2026, Bangkok. Saved changes in this browser are included.'); return out; }
  function localAnswer(question, input = {}) {
    const text = String(question || '').trim().toLowerCase(), c = ownContext(input);
    if (c.invalidPerson) return answer(c, 'Choose an employee first', 'v13-select', ['Select an active sample employee to ask about personal work, leave and benefits.']);
    const pool = peopleFor(c), named = namedPeople(text, pool), ids = allowedIds(c);
    const benefitQuestion = /service[ -]?charge|เซอร์วิสชาร์จ|ค่าบริการ|\bfoc\b|complimentary|free of charge|staff benefit|สิทธิพนักงาน/.test(text);
    const staffingQuestion = /\bleave\b|who.*away|on (?:duty|shift)|working (?:now|today)|attendance|ลาวันนี้|ใครลา/.test(text);
    if (benefitQuestion || staffingQuestion) {
      const dates = text.match(/\b20\d{2}-\d{2}(?:-\d{2})?\b/g) || [];
      const years = text.match(/\b20\d{2}\b/g) || [];
      const otherMonth = /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?)\b/.test(text);
      const relative = /last month|previous month|next month|last year|next year|yesterday|tomorrow|last week|next week|เมื่อวาน|พรุ่งนี้|เดือนก่อน|เดือนหน้า|ปีหน้า/.test(text);
      const wrongDate = dates.some(d => benefitQuestion ? d.slice(0, 7) !== R.DATE.slice(0, 7) || d.length === 10 && d !== R.DATE : d !== R.DATE);
      if (otherMonth || relative || wrongDate || years.some(y => y !== R.DATE.slice(0, 4))) {
        const out = answer(c, benefitQuestion ? 'The available benefit period is December 2026' : 'The available staffing snapshot is 21 December 2026', 'v13-period');
        out.lines = [benefitQuestion ? 'This demonstration has a December 2026 benefit ledger. A confirmed statement for the different period you requested is not supplied.' : 'This answer uses the operating snapshot for 21 December 2026 at 10:30 Bangkok. A complete staffing answer for the different day you requested is not supplied.', 'Open the supporting records to review the dates and source entries. No amount or headcount has been substituted for your requested period.'];
        action(out, 'Open the available source records', benefitQuestion ? (/service[ -]?charge|เซอร์วิสชาร์จ|ค่าบริการ/.test(text) ? 'service' : 'foc') : 'leave');
        return out;
      }
    }
    if (/^(hi|hello|hey|สวัสดี)[!.\s]*$|what can (?:you|orbit) do|help me use|how does orbit work|ทำอะไรได้/.test(text)) {
      const out = answer(c, 'Ask a question in your own words', 'v13-help', [c.person ? 'I can show your tasks, shift, leave, service-charge statement, FOC usage and reporting manager. I can also explain how to submit work or request help.' : 'I can show who is away, who is clocked in, who covers a shift, which tasks need attention, who used staff FOC, the service-charge pool, revenue, projections and reporting responsibilities.']);
      action(out, c.person ? 'My tasks' : 'Open all tasks', 'tasks'); action(out, 'Leave and cover', 'leave'); return out;
    }
    if (/how (?:do|can|to|should)|where (?:do|can|is|are)|วิธี|ทำอย่างไร/.test(text) && /submit|complete|finish.*task|request|approve|service.?charge|\bfoc\b|leave|daily update|handover|security|org|forecast|projection/.test(text)) {
      let title, lines, dest;
      if (/service.?charge/.test(text)) { title = 'How to check service charge'; dest = 'service'; lines = c.person ? ['Open My service charge. Your statement shows your eligible units, estimated allocation, payment records and remaining amount.', 'An estimate is different from an approved and paid amount. Your statement follows the same period record used by Finance.'] : ['Open Service charge and choose a hotel. Check the collected pool and deductions, then review eligible hours and policy points.', 'An independent reviewer approves the revision. Lock the allocation before recording a payment; partial payments retain the remaining balance.']; }
      else if (/\bfoc\b|benefit/.test(text)) { title = 'How staff FOC works'; dest = 'foc'; lines = ['Open Staff FOC, choose Request a benefit, and record the benefit, quantity, beneficiary and purpose.', 'A different reviewer approves it. Issuing an entitlement does not count as use; record redemption when it is actually consumed.']; }
      else if (/leave/.test(text)) { title = 'How to request or review leave'; dest = 'leave'; lines = ['Open Leave and choose Request leave. Enter the exact start and end, the employee and a reason.', 'The request stays pending until an independent manager or HR reviewer decides. The owner view also shows named relief and any uncovered interval.']; }
      else if (/security|incident/.test(text)) { title = 'How to report and follow an incident'; dest = 'security'; lines = ['Use Report an issue to record the location, what happened and its urgency. Follow the approved immediate response procedure in parallel.', 'Keep the same incident record for its owner, actions and follow-through. A completed app task does not authorize reopening a controlled area.']; }
      else if (/forecast|projection/.test(text)) { title = 'Where financial projections are kept'; dest = 'forecast'; lines = ['Open Money, then Projections & assumptions. Choose a scenario and inspect the saved assumptions and twelve-month projection.', 'Cash flow has a separate thirteen-week outlook. These are planning estimates; the demo is not connected to bank or accounting balances.']; }
      else if (/org/.test(text)) { title = 'How to read the organization chart'; dest = 'org'; lines = ['Open Org chart. Each hotel shows positions, its named manager, department leads and vacancies.', 'Open a department, then a position to inspect reporting lines and acting cover. These are configurable fictional structures.']; }
      else { title = 'How to finish your work'; dest = 'tasks'; lines = ['Open the assigned task and check its expected result, checklist and named reviewer.', 'Record your result and evidence, then submit for review. If you are blocked, record the help you need; submission alone does not complete a review.', 'At the end of your shift, save the work you achieved, what you learned and any handover in your daily update.']; }
      const out = answer(c, title, 'v13-guide', lines); action(out, 'Open this part of ORBIT', dest); return out;
    }
    if (/service[ -]?charge|เซอร์วิสชาร์จ|ค่าบริการ/.test(text)) {
      if (c.person && named.some(p => p.id !== c.person.id)) return denied(c, 'service-charge statement');
      const out = answer(c, c.person ? 'Your December service charge' : 'December service charge', 'v13-service');
      const list = financeRows(c); if (!list.length) { out.lines.push('The financial ledger is loading. Open the statement once it is available.'); action(out, 'Open service charge', 'service'); return out; }
      const used = list.filter(x => x.summary.serviceCharge.status !== 'not_used'), total = key => used.reduce((n, x) => n + Number(x.summary.serviceCharge[key] || 0), 0);
      metric(out, c.person ? 'Your allocation' : 'Distributable pool', used.length ? A.money(total(c.person ? 'employeeEstimate' : 'pool')) : 'Not used');
      metric(out, c.person ? 'Recorded paid to you' : 'Recorded paid', used.length ? A.money(total(c.person ? 'employeePaid' : 'paid')) : 'Not used');
      metric(out, c.person ? 'Your remaining amount' : 'Remaining allocation', used.length ? A.money(total(c.person ? 'employeeRemaining' : 'remaining')) : 'Not used');
      list.forEach(x => out.lines.push(x.property.name + ' · ' + x.summary.serviceCharge.status.replaceAll('_', ' ') + ' · revision ' + x.summary.serviceCharge.revision + '. ' + (x.summary.serviceCharge.status === 'not_used' ? 'Service charge is not used for this period.' : 'Policy ' + x.state.periods[x.options.period]?.policyVersion + '.')));
      out.lines.push('Draft estimates, approved allocations and payment records are separate. Demo payment entries do not send bank or payroll instructions.'); action(out, 'Open service-charge statement', 'service'); return sourceNote(out);
    }
    if (/\bfoc\b|complimentary|free of charge|staff benefit|สิทธิพนักงาน/.test(text)) {
      if (c.person && named.some(p => p.id !== c.person.id)) return denied(c, 'FOC usage');
      const out = answer(c, c.person ? 'Your staff FOC usage' : 'Who used staff FOC this month', 'v13-foc'), list = financeRows(c);
      if (!list.length) { out.lines.push('The benefit ledger is loading. Open Staff FOC to inspect its source records.'); action(out, 'Open Staff FOC', 'foc'); return out; }
      const targetIds = named.length ? new Set(named.map(p => p.id)) : null;
      const rows = list.flatMap(x => x.state.foc.filter(r => r.requestedDate.startsWith(x.options.period) && (!c.person || r.employeeId === c.person.id) && (!targetIds || targetIds.has(r.employeeId))).map(r => ({ ...r, property: x.property.name })));
      const used = rows.filter(r => consumed(r) > 0), units = used.reduce((n, r) => n + consumed(r), 0), value = used.reduce((n, r) => n + consumed(r) * r.unitPrice, 0), cost = used.reduce((n, r) => n + consumed(r) * r.unitCost, 0);
      metric(out, 'Used reference value', A.money(value)); metric(out, 'Estimated consumed cost', A.money(cost)); metric(out, 'Units actually used', units);
      used.slice(0, 10).forEach(r => out.lines.push(r.employeeName + ' · ' + r.type + ' · ' + consumed(r) + ' used · value ' + A.money(consumed(r) * r.unitPrice) + ' · estimated cost ' + A.money(consumed(r) * r.unitCost) + ' · ' + r.id + '.'));
      if (!used.length) out.lines.push('No redeemed staff benefit is recorded for this selection this month.');
      if (used.length > 10) out.lines.push('Showing ten redeemed records. Open the ledger for every matching entry.');
      out.lines.push(rows.filter(r => r.status === 'requested').length + ' requests await approval. Issued benefits are not counted as consumed until redemption is recorded.'); action(out, 'Open the FOC ledger', 'foc'); return sourceNote(out);
    }
    if (/\bleave\b|who.*away|absen|off (?:work|today)|ลาวันนี้|ใครลา/.test(text)) {
      if (c.person && named.some(p => !ids.has(p.id))) return denied(c, 'leave');
      const out = answer(c, 'Approved leave today and named cover', 'v13-leave');
      let rows = R.todayLeave(c.scope).filter(r => !c.person || ids.has(r.personId));
      if (named.length) rows = rows.filter(r => named.some(p => p.id === r.personId));
      metric(out, 'People on approved leave today', new Set(rows.map(r => r.personId)).size); metric(out, 'Intervals without valid cover', rows.filter(r => !R.leaveCovered(r)).length);
      rows.slice(0, 10).forEach(r => { const iv = R.interval(r), relief = A.get('v12Relief').find(x => x.leaveId === r.id && x.status === 'confirmed'); out.lines.push(A.personName(r.personId) + ' · ' + A.date(iv.start) + ' ' + A.time(iv.start) + '–' + A.date(iv.end) + ' ' + A.time(iv.end) + '. Cover: ' + (relief && R.leaveCovered(r) ? A.personName(relief.personId) : 'not confirmed') + '.'); });
      if (!rows.length) out.lines.push('No approved leave overlaps today in this selection.');
      out.lines.push('Pending requests, a scheduled day off and a missing clock-in are different states.'); action(out, 'Open leave and cover', 'leave'); return sourceNote(out);
    }
    if (/clock.?in|on (?:duty|shift)|working (?:now|today)|who.*(?:available|working)|attendance|เข้างาน|ทำงานวันนี้/.test(text)) {
      const out = answer(c, 'Who is working now', 'v13-duty');
      let rows = pool.filter(p => !c.person || ids.has(p.id)); if (named.length) rows = rows.filter(p => named.some(n => n.id === p.id));
      const on = rows.filter(p => R.availability(p.id).state === 'on_shift'), planned = rows.filter(p => R.availability(p.id).state === 'planned');
      metric(out, 'Observed clocked in', on.length); metric(out, 'Scheduled without a clock-in', planned.length);
      (named.length ? rows : on).slice(0, 10).forEach(p => out.lines.push(p.name + ' · ' + p.role + ' · ' + R.availability(p.id).label + '.'));
      if (!on.length && !named.length) out.lines.push('No clocked-in record is visible in this selection at the demo operating time.');
      if (on.length > 10) out.lines.push('Showing ten names. The supporting list contains every person.');
      out.lines.push('A missing clock-in is not proof of absence. Demo operating time: 21 December, 10:30 Bangkok.'); action(out, c.person ? 'Open my schedule' : 'See clocked-in employees', 'duty'); return out;
    }
    if (/org chart|organisation|organization|report(?:s|ing)? (?:to|line|manager)|who.*manager|who does what|responsib|what does .+ do|employees?|staff list|พนักงาน|ผู้บังคับบัญชา/.test(text)) {
      const out = answer(c, named.length ? 'People and responsibilities' : c.person ? 'Your reporting line' : 'People, roles and reporting lines', 'v13-people');
      const rows = named.length ? named : c.person ? [c.person] : pool.filter(p => p.level === 'general_manager').slice(0, 6);
      if (!c.person) { metric(out, 'Active employees', pool.length); metric(out, 'Vacant positions', R.rows('positions', c.scope).filter(p => !p.personId && !p.incumbentId).length); }
      rows.slice(0, 8).forEach(p => { const manager = A.person(p.managerId); out.lines.push(p.name + ' · ' + p.role + '. Reports to ' + (manager ? manager.name + ' · ' + manager.role : 'group governance') + '. ' + A.peopleDirectory.responsibility(p)); });
      action(out, 'Open the organization chart', 'org'); if (!c.person) action(out, 'See all employees', 'people'); return sourceNote(out, 'The chart separates approved positions, named people, vacancies and acting cover. Hotel star profiles are fictional service-based examples.');
    }
    if (/security|incident|patrol|camera|cctv|รักษาความปลอดภัย/.test(text)) {
      const out = answer(c, 'Security cases and follow-through', 'v13-security');
      const visible = c.person ? (A.workflow?.visibleCases({ scope: c.scope, actorId: c.personId }) || []) : R.rows('operationCases', c.scope);
      const rows = visible.filter(x => !R.closed(x) && (x.departmentCode === 'security' || (x.steps || []).some(s => A.person(s.assigneeId)?.departmentCode === 'security')));
      metric(out, 'Open security cases in this role', rows.length);
      rows.slice(0, 6).forEach(r => out.lines.push(r.title + ' · ' + A.personName(r.ownerId) + ' · ' + r.status + ' · ' + r.id + '.'));
      if (!rows.length) out.lines.push('No open security cases are visible to this role in the selected hotel scope.');
      out.lines.push('Camera positions are recorded, but no live feeds are connected. Follow the approved immediate-response procedure alongside the record.'); action(out, 'Open security records', 'security'); return sourceNote(out);
    }
    if (/tasks?|my work|to.?do|overdue|blocked|need.*(?:help|review)|attention|งานของฉัน|งานค้าง/.test(text)) {
      if (c.person && named.some(p => !ids.has(p.id))) return denied(c, 'assigned work');
      let rows = R.workIndex(c.scope).filter(w => !R.closed(w) && (!c.person || ids.has(w.assigneeId) || w.reviewerId === c.personId));
      if (named.length) rows = rows.filter(w => named.some(p => p.id === w.assigneeId || p.id === w.reviewerId));
      if (/overdue|late|งานค้าง/.test(text)) rows = rows.filter(w => w.dueAt && Date.parse(w.dueAt.length === 10 ? w.dueAt + 'T23:59:59+07:00' : w.dueAt) < Date.parse(R.CLOCK));
      if (/block|need.*help/.test(text)) rows = rows.filter(w => w.status === 'blocked');
      if (/review|approval/.test(text)) rows = rows.filter(w => ['review','in_review','pending','awaiting_approval'].includes(w.status));
      const out = answer(c, c.person ? 'Your work and next actions' : 'Work needing attention', 'v13-tasks'); metric(out, 'Matching open work records', rows.length);
      rows.slice(0, 6).forEach(w => out.lines.push(w.title + ' · ' + A.personName(w.assigneeId) + ' · ' + w.status.replaceAll('_', ' ') + (w.dueAt ? ' · due ' + A.date(w.dueAt) + ' ' + A.time(w.dueAt) : '') + '.'));
      if (!rows.length) out.lines.push('No open work matches this question within your role and selected hotel.');
      if (rows.length > 6) out.lines.push('Showing six priorities. Open the work list for all matching source records and filters.'); action(out, 'Open tasks', 'tasks'); return sourceNote(out);
    }
    const fallback = previousAnswer?.(question, c) || A.v5Answer?.(question, c);
    if (fallback && (fallback.intent !== 'search' || /^(?:find|search|look up|ค้นหา)\b/.test(text) && fallback.sources?.length)) { fallback.supported = true; return fallback; }
    const out = answer(c, 'This question needs a connected AI service', 'v13-unsupported', ['The demo can answer questions about its records and explain the included workflows. It does not have a connected general-purpose language model. Try asking about leave, FOC, service charge, tasks, staff or the financial forecast.']); out.supported = false; return out;
  }
  const cachedAnswer = (question, input) => A.withReadCache(() => localAnswer(question, input));
  A.v6Answer = cachedAnswer;
  A.release13 = { answer: cachedAnswer, context: ownContext, financeRows, consumed };

  const conversations = () => A.saved.v13AIConversations || (A.saved.v13AIConversations = {});
  const conversationKey = c => (c.personId || 'owner') + '|' + c.scope;
  const historyFor = c => conversations()[conversationKey(c)] || [];
  const suggestions = c => c.person ? ['What are my tasks today?', 'When is my shift?', 'What is my service charge?', 'How much FOC have I used?'] : ['Who is on leave today and who covers?', 'Who used FOC and how much?', 'What is the service charge this month?', 'Which tasks are overdue?'];
  function composer(id = 'v13-ai-form', compact = false) {
    return `<form id="${id}" class="v13-ask-form ${compact ? 'compact' : ''}"><label for="${id}-question">Ask ORBIT <span>Demo records</span></label><div><input id="${id}-question" name="question" maxlength="500" required autocomplete="off" value="${e(state.draft)}" placeholder="Type a question about your hotel or work…" aria-label="Your question for ORBIT"><button type="submit" class="btn primary" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Answering…' : 'Ask ORBIT'}</button></div></form>`;
  }
  function answerHTML(out) {
    return `<article class="v5-ai-answer"><h2>${e(out.title)}</h2><div class="v5-ai-answer-meta">${e(A.scopeName(out.scope))} · ${out.live ? 'Connected AI · verify against source records' : 'Demo records · includes saved changes'}</div>${out.metrics?.length ? `<dl class="v5-ai-metrics">${out.metrics.map(m => `<div><dt>${e(m.label)}</dt><dd>${e(m.value)}</dd></div>`).join('')}</dl>` : ''}${(out.lines || []).map(line => `<p>${e(line)}</p>`).join('')}${out.actions?.length ? `<div class="v5-ai-actions">${out.actions.map(a => button(a.label, 'v5-ai-go', `data-intent="${e(a.intent)}"`)).join('')}</div>` : ''}${out.sources?.length ? `<details class="v5-ai-sources"><summary>Supporting source records</summary>${out.sources.map(s => `<div class="v5-ai-evidence"><strong>${e(s.label)}</strong><span>${s.count} records${s.start ? ' · ' + e(s.start) : ''}</span><div>${(s.ids || []).slice(0, 3).map(id => button(id, 'v5-ai-record', `data-collection="${e(s.collection)}" data-id="${e(id)}"`)).join('')}</div></div>`).join('')}</details>` : ''}</article>`;
  }
  A.v5AssistantView = input => {
    const c = ownContext(input), history = historyFor(c), prompts = `<div class="v5-ai-prompts v13-prompts">${suggestions(c).map(question => button(question, 'v13-ai-prompt', `data-question="${e(question)}"`)).join('')}</div>`;
    const answers = history.length ? [...history].reverse().map(item => `<div class="v13-answer-turn"><div class="v5-ai-question"><span>${e(item.question)}</span><small>${e(A.time(item.at))}</small></div>${answerHTML(item.answer)}</div>`).join('') : '<div class="v13-ai-empty"><h2>What would you like to know?</h2><p>Type your own question or choose an example. Answers include amounts, names and the supporting page when those records are available.</p></div>';
    return `<section class="v5-assistant v13-assistant"><header class="v5-ai-heading"><div><span class="eyebrow">ASK ORBIT</span><h1>Your question. The records behind it.</h1><p>${e(c.person ? personName(c.person) : A.scopeName(c.scope))}</p></div>${history.length ? button('Clear conversation', 'v13-ai-clear') : ''}</header>${composer('v13-ai-form', history.length > 0)}<p class="v13-ai-mode">Demo records, including saved changes. <button type="button" class="v13-connect" data-orbit-ai-settings>Live AI connection</button></p>${!history.length ? prompts : ''}<div class="v5-ai-thread" role="log" aria-live="polite" aria-relevant="additions">${answers}</div>${history.length ? `<details class="v13-question-ideas"><summary>More question ideas</summary>${prompts}</details>` : ''}</section>`;
  };
  async function ask(question) {
    const text = String(question || '').trim().slice(0, 500); if (!text || state.busy) return;
    const c = ownContext(); if (c.invalidPerson) { A.toast('Choose an active employee first.'); return; }
    state.draft = ''; const key = conversationKey(c), out = cachedAnswer(text, c), record = { question: text, answer: out, at: A.now() };
    conversations()[key] = [...historyFor(c), record].slice(-12); const keys = Object.keys(conversations()); while (keys.length > 30) delete conversations()[keys.shift()];
    A.persist();
    if (c.person) A.navigate(c.scope, 'staff', '', { staff: c.personId, tab: 'assistant' }); else A.navigate(c.scope, 'assistant');
    A.render();
    if (out.supported === false && window.OrbitAsk13?.remote) {
      state.busy = true; A.render();
      try {
        const result = await window.OrbitAsk13.remote({ question: text, context: { industry: 'hotel', role: c.person ? 'employee' : 'owner', scope: A.scopeName(c.scope), source: 'fictional browser-local demo', permittedContext: out.lines.slice(0, 5) } });
        const currentRecord = (conversations()[key] || []).find(item => item.at === record.at && item.question === text);
        if (currentRecord && result.available && result.answer) currentRecord.answer = { ...out, title: 'ORBIT response', lines: [result.answer], live: true, supported: true };
        else if (currentRecord && result.error) currentRecord.answer.lines.push('Live AI is unavailable: ' + String(result.error).slice(0, 240));
        A.persist();
      } catch { record.answer.lines.push('The live AI service could not be reached. The record-based demo remains available.'); }
      finally { state.busy = false; if (conversationKey(ownContext()) === key) A.render(); }
    }
    requestAnimationFrame(() => { document.getElementById('v13-ai-form-question')?.focus({ preventScroll: true }); });
  }
  A.release13.ask = ask;
  H['v13-ai-prompt'] = node => { ask(node.dataset.question); return true; };
  H['v5-ai-prompt'] = H['v13-ai-prompt'];
  H['v13-ai-clear'] = () => { delete conversations()[conversationKey(ownContext())]; state.draft = ''; A.persist(); A.render(); return true; };
  document.addEventListener('input', event => { if (event.target.closest?.('#v13-ai-form,#v13-home-question')) state.draft = event.target.value || ''; });
  document.addEventListener('submit', event => { if (['v13-ai-form', 'v13-home-question', 'v5-ai-form'].includes(event.target.id)) { event.preventDefault(); event.stopImmediatePropagation(); ask(new FormData(event.target).get('question')); } }, true);
  const priorGo = H['v5-ai-go'];
  H['v5-ai-go'] = node => {
    const id = node.dataset.intent;
    if (!id?.startsWith('v13-')) return priorGo?.(node);
    const target = id.slice(4), c = ownContext();
    if (c.person) {
      if (target === 'foc') return H['v12-my-foc'](); if (target === 'service') return H['v12-my-service']();
      if (target === 'leave') return H['v12-my-leave']();
      const tab = ({ tasks: 'work', duty: 'schedule', org: 'org', people: 'team', security: 'coordination', forecast: 'operations' })[target] || 'today';
      A.navigate(c.scope, 'staff', '', { staff: c.personId, tab }); return true;
    }
    if (target === 'people') A.navigate(c.scope, 'people', '', { tab: 'directory' });
    else if (target === 'duty') A.navigate(c.scope, 'people', '', { tab: 'on-duty' });
    else if (target === 'security') A.navigate(c.scope, 'departments', 'security');
    else if (target === 'forecast') A.navigate(c.scope, 'departments', 'finance', { tab: 'projections' });
    else H['v12-' + target]?.();
    return true;
  };
  function essential(label, value, note, actionId, icon) {
    return `<button type="button" class="v13-essential" data-action="${actionId}"><span>${A.icon(icon)}${e(label)}</span><strong>${e(value)}</strong><small>${e(note)}</small><b>Open details</b></button>`;
  }
  function essentials() {
    const c = ownContext(), people = R.people(), leave = R.todayLeave(), work = R.workIndex().filter(w => !R.closed(w));
    const cases = R.rows('operationCases').filter(x => !R.closed(x) && (x.departmentCode === 'security' || (x.steps || []).some(s => A.person(s.assigneeId)?.departmentCode === 'security')));
    const financial = financeRows(c), used = financial.filter(x => x.summary.serviceCharge.status !== 'not_used'), total = (group, field) => financial.reduce((n, x) => n + Number(x.summary[group][field] || 0), 0);
    const service = !R.finance ? 'Loading…' : used.length ? A.money(used.reduce((n, x) => n + Number(x.summary.serviceCharge.pool || 0), 0), true) : 'Not used';
    return `<section class="v13-essential-grid" aria-label="Owner essentials">${essential('On leave today', new Set(leave.map(x => x.personId)).size, R.leaveGaps().length + ' intervals without confirmed cover', 'v12-leave', 'calendar')}${essential('Service charge this month', service, 'December pool, approval and payments', 'v12-service', 'wallet')}${essential('Staff FOC used', R.finance ? A.money(total('foc','redeemedValue')) : 'Loading…', R.finance ? total('foc','redeemedCount') + ' units · see who used them and cost' : 'Employee usage ledger', 'v12-foc', 'food')}${essential('Clocked in now', people.filter(p => R.availability(p.id).state === 'on_shift').length, 'Named staff and observed attendance', 'v13-duty', 'people')}${essential('Tasks and approvals', work.length, work.filter(w => ['review','blocked','returned'].includes(w.status)).length + ' need review, changes or help', 'v12-tasks', 'work')}${essential('All employees', people.length, 'Names, responsibilities and current work', 'v13-people', 'people')}${essential('Org chart', R.rows('positions').length + ' positions', 'Reporting lines, vacancies and acting cover', 'v12-org', 'building')}${essential('Security', cases.length + ' open cases', 'Incidents, patrols and camera status', 'v13-security', 'shield')}</section>`;
  }
  A.home = () => {
    if (query().view === 'hotels') return previousHome();
    const legacy = previousHome(), tail = legacy.indexOf('<div class="v12-main-grid">');
    return `<div class="v9-owner-page v13-home"><header class="v13-home-heading"><div><span class="v9-eyebrow">OWNER TODAY · ${e(A.scopeName())}</span><h1>The essentials, right here.</h1></div><span class="v13-release">Interactive demo</span></header>${composer('v13-home-question', true)}${essentials()}<div class="v13-date-note">Operating day: 21 December 2026 · 10:30 Bangkok. Financial close: ${e(A.date(R.CLOSED))}. Choose a card for names and source records.</div>${tail >= 0 ? legacy.slice(tail, -6) : ''}</div>`;
  };
  H['v13-duty'] = () => { A.navigate(scope(), 'people', '', { tab: 'on-duty' }); return true; };
  H['v13-people'] = () => { A.navigate(scope(), 'people', '', { tab: 'directory' }); return true; };
  H['v13-security'] = () => { A.navigate(scope(), 'departments', 'security'); return true; };
  A.people = () => {
    if (query().tab !== 'on-duty') return previousPeople();
    const people = R.people().filter(p => R.availability(p.id).state === 'on_shift');
    return `<div class="v9-owner-page"><header class="v12-page-heading"><div><span class="v9-eyebrow">PEOPLE · TODAY</span><h1>Clocked in now.</h1><p>${people.length} observed clock-ins at 10:30 Bangkok. Scheduled people without a clock-in are shown separately in Leave and cover.</p></div>${go('All employees', 'people', '', { tab: 'directory' })}</header><nav class="people-tabs">${go('Leave and cover', 'people', '', { tab: 'leave' })}${go('Org chart', 'people', '', { tab: 'organization' })}</nav><div class="v12-panel v12-people-preview">${people.map(p => `<button type="button" data-action="people-person" data-id="${e(p.id)}">${A.avatar(p.id, 'large')}<span><strong>${e(p.name)}</strong><small>${e(p.role)} · ${e(A.scopeName(p.propertyId))}</small></span>${A.badge('Clocked in', 'green')}</button>`).join('') || '<p>No current clock-in is recorded in this selection.</p>'}</div></div>`;
  };
  const oldStaffToday = A.staffViews.today;
  A.staffViews.today = p => `<div class="v13-staff-essentials"><div><span class="v9-eyebrow">YOUR SHIFT</span><strong>${e(p.name)} · ${e(R.availability(p.id).label)}</strong></div><nav aria-label="Employee essentials">${button('My tasks', 'staff-tab', 'data-id="work"', 'primary')}${button('My schedule', 'staff-tab', 'data-id="schedule"')}${button('Ask ORBIT', 'open-central')}${button('Report an issue', 'v6-new')}</nav></div>${composer('v13-home-question', true)}${oldStaffToday(p)}`;
  function hydrate13() {
    A.VERSION = '13.0'; document.documentElement.dataset.orbitRelease = '13';
    document.title = A.ui.route.page === 'staff' ? 'ORBIT Hospitality | Employee' : 'ORBIT Hospitality | Management';
    const footer = document.querySelector('.v9-footer span:last-child'); if (footer) footer.textContent = 'ORBIT Hospitality';
    const chip = document.querySelector('.v9-demo-chip'); if (chip) chip.textContent = 'Fictional demo';
    const persistent = document.querySelector('.v12-persistent');
    if (persistent) {
      persistent.classList.add('v13-quickbar');
      const onToday = A.ui.route.page === 'home' && query().view !== 'hotels';
      const shortcuts = onToday ? [['Tasks','v12-tasks'],['Employees','v13-people'],['Org chart','v12-org'],['Security','v13-security']] : [['Leave today','v12-leave'],['Service charge','v12-service'],['Staff FOC','v12-foc'],['Org chart','v12-org'],['Employees','v13-people'],['Tasks','v12-tasks'],['Security','v13-security'],['Ask ORBIT','open-central']];
      persistent.innerHTML = shortcuts.map(([label, act]) => button(label, act)).join('');
      persistent.classList.toggle('v13-home-bar', onToday);
      persistent.hidden = false;
    }
  }
  const install = A.v5Install;
  A.v5Install = () => { install?.(); const render = A.render; A.render = () => { const result = render(); hydrate13(); return result; }; };
  const installAI = A.v5InstallAI;
  A.v5InstallAI = () => { installAI?.(); A.answerAssistant = question => ask(question || document.getElementById('assistant-query')?.value || 'What can ORBIT do?'); };
})();
