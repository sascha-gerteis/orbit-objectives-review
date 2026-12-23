/* ORBIT 10: read-only answers for planning, responsibilities and shared daily updates.
 * This extends the local deterministic assistant. It never executes a model,
 * writes a business record, submits an update or changes a forecast assumption.
 */
(function () {
  'use strict';
  const A = window.Orbit, H = A.actionHandlers, e = A.e, t = A.t;
  const previousAnswer = A.v6Answer, previousGo = H['v5-ai-go'], previousRecord = H['v5-ai-record'], previousView = A.v5AssistantView;
  const closed = x => ['completed', 'done', 'cancelled', 'closed', 'resolved'].includes(x.status || x.stage);
  const trim = (x, max = 260) => { const s = String(x || '').trim(); return s.length > max ? s.slice(0, max - 1) + '…' : s; };
  const amount = v => Math.abs(Number(v)) >= 1e9 ? '฿' + A.n(Number(v) / 1e9, 2) + 'bn' : A.money(v, true);
  const source = (out, label, collection, rows) => { if (rows.length) out.sources.push({ label, collection, count: rows.length, ids: rows.map(x => x.id), start: rows.map(x => x.date).filter(Boolean).sort()[0], end: rows.map(x => x.date).filter(Boolean).sort().at(-1) }); };

  function context(input = {}) {
    const shared = A.connection?.mode === 'shared';
    const actor = shared ? A.person(A.connection.actorId) : null;
    const normalized = shared ? { ...input, personId: actor?.id || '__unavailable_actor__', person: actor || null, staff: true } : input;
    const c = A.v5AIContext(normalized);
    const identity = shared ? actor : c.person || A.v8Engine?.localOwner;
    const workspace = identity ? A.v8Engine?.context(identity.id) : null;
    const allPropertyIds = A.properties().map(p => p.id), propertyIds = workspace?.propertyIds || [];
    const inactive = identity?.status === 'inactive';
    return { ...c, shared, identity, workspace, propertyIds, allPropertyIds, invalidPerson: c.invalidPerson || !identity || inactive || shared && !actor };
  }
  function inScope(c, row) {
    if (!row) return false;
    if (!c.person && !c.shared) return c.scope === 'group' || row.propertyId === c.scope || row.propertyId === 'group' && row.id && A.personAssigned(row, c.scope);
    if (c.scope === 'group' && row.propertyId === 'group') {
      const personId = row.personId || row.id;
      if (personId === c.personId || c.manager && c.reportIds.includes(personId)) return true;
    }
    const assigned = row.propertyId && c.propertyIds.includes(row.propertyId) || row.id && c.propertyIds.some(id => A.personAssigned(row, id));
    return !!assigned && (c.scope === 'group' || row.propertyId === c.scope || row.id && A.personAssigned(row, c.scope));
  }
  function financeAllowed(c) {
    if (c.invalidPerson) return false;
    const role = !c.person || c.executive || c.person.departmentCode === 'finance';
    const property = c.scope === 'group' ? c.allPropertyIds.every(id => c.propertyIds.includes(id)) : c.propertyIds.includes(c.scope);
    return !!role && property;
  }
  function visibleWork(c) {
    if (c.invalidPerson || !c.workspace) return [];
    return c.workspace.rows('assignments').filter(row => c.scope === 'group' || row.propertyId === c.scope);
  }
  function visiblePeople(c) {
    if (c.invalidPerson) return [];
    const records = A.get('people').filter(p => p.status !== 'inactive' && inScope(c, p));
    if (!c.person) return records;
    const ids = new Set([c.personId, ...(c.manager ? c.reportIds || [] : [])]);
    return records.filter(p => ids.has(p.id) || !c.manager && p.departmentCode === c.person.departmentCode);
  }
  function visibleUpdates(c) {
    if (c.invalidPerson) return [];
    const ids = new Set([c.personId, ...(c.manager ? c.reportIds || [] : [])]);
    const native = c.person && A.staffDaily?.visibleRows ? new Set(A.staffDaily.visibleRows(c.person).map(x => x.id)) : null;
    return A.get('dailyUpdates').filter(row => row.status === 'submitted' && inScope(c, row) && (!c.person || ids.has(row.personId) && (!native || native.has(row.id))));
  }
  function responsibility(person) {
    return A.peopleDirectory?.responsibility(person) || A.seed.staffRoleGuides?.[person.id]?.description || t(person.role, person.roleTh);
  }
  function intentOf(question) {
    const q = String(question || '').trim();
    if (/daily\s+(?:team\s+)?updates?|team\s+daily|end.of.shift\s+(?:updates?|summary)|(?:team|employees?).*(?:achieved|learned)|สรุปประจำวัน|บันทึกทีม|ทีม.*(?:สำเร็จ|เรียนรู้)/i.test(q)) return 'updates';
    if (/(?:which|who).*(?:employees?|people|team)?.*(?:needs?\s+help|blocked|stuck)|(?:employees?|team).*(?:need\s+help|blockers?)|ใคร.*(?:ช่วย|ติดขัด)|พนักงาน.*ช่วย/i.test(q)) return 'help';
    if (/who\s+does\s+what|who\s+is\s+responsible|employee\s+responsibilit|roles?\s+and\s+responsibilit|what\s+(?:does|do)\s+.+\s+do\b|ใครทำอะไร|หน้าที่.*(?:พนักงาน|ทีม)|ความรับผิดชอบ/i.test(q)) return 'people';
    if (/cash\s*(?:flow|forecast|projection|outlook)|เงินสดล่วงหน้า|กระแสเงินสด/i.test(q)) return 'cash';
    if (/(?:forecast|projection|next\s+year|financial\s+outlook|ประมาณการ|คาดการณ์|ปีหน้า)/i.test(q) && !/sales\s+(?:pipeline|forecast)|weighted\s+(?:pipeline|forecast)|lead\s+forecast|deal\s+forecast|โอกาสขาย/i.test(q)) return 'forecast';
    return null;
  }
  function emptyAnswer(c, intent) {
    return { intent: 'release_' + intent, title: '', scope: c.scope, personId: c.personId, asOf: A.today(), computedAt: A.now(), period: { start: A.today(), end: A.today() }, allowed: !c.invalidPerson, lines: [], metrics: [], sources: [], actions: [] };
  }
  function denied(c, intent) {
    const out = emptyAnswer(c, intent); out.allowed = false;
    out.title = t('Choose an authorized workspace', 'เลือกพื้นที่ทำงานที่มีสิทธิ์');
    out.lines = [c.invalidPerson ? t('Choose an active team member before asking about personal work.', 'เลือกพนักงานที่ทำงานอยู่ก่อนถามเรื่องงานส่วนบุคคล') : t('Financial planning is available to Finance and management within their assigned hotels. Choose an authorized hotel and role to view these figures.', 'แผนการเงินแสดงแก่ฝ่ายการเงินและบริหารภายในโรงแรมที่ได้รับสิทธิ์ เลือกโรงแรมและบทบาทที่มีสิทธิ์เพื่อดูตัวเลข')];
    return out;
  }
  function financialAnswer(c, intent, question) {
    if (!financeAllowed(c)) return denied(c, intent);
    const out = emptyAnswer(c, intent), F = A.financePlanning;
    if (!F) { out.title = t('Planning is unavailable', 'ยังไม่พร้อมแสดงแผน'); out.lines = [t('The financial planning module is not loaded in this build.', 'รุ่นนี้ยังไม่ได้โหลดส่วนแผนการเงิน')]; return out; }
    const requested = /conservative|ระมัดระวัง/i.test(question) ? 'conservative' : /optimistic|เติบโตดี/i.test(question) ? 'optimistic' : /base\s+case|กรณีฐาน/i.test(question) ? 'base' : F.state(c.scope).scenario;
    const f = F.forecast(c.scope, requested), cf = F.cashFlow(c.scope, requested, undefined, f);
    if (f.missing) { out.title = t('No financial source records', 'ไม่มีข้อมูลการเงินต้นทาง'); out.lines = [t('There are no supplied closed records for this selection.', 'ไม่มีข้อมูลปิดบัญชีสำหรับขอบเขตนี้')]; return out; }
    const start = f.months[0].start, endMonth = f.months.at(-1).month, name = t(...f.assumptions.name), explicitYear = String(question).match(/\b(20\d{2})\b/)?.[1];
    out.period = { start, end: endMonth + '-' + f.months.at(-1).days };
    out.title = intent === 'cash' ? t('Cash outlook from your current plan', 'แนวโน้มเงินสดจากแผนปัจจุบัน') : t('Your financial projection', 'ประมาณการการเงินของคุณ');
    out.lines.push(t('Calculated demo answer. Scenario: ', 'คำตอบคำนวณจากสาธิต สถานการณ์: ') + name + '.');
    if (explicitYear && explicitYear !== start.slice(0, 4)) out.lines.push(t('The saved model covers ', 'แบบจำลองที่บันทึกครอบคลุม ') + A.date(start, { month: 'short', year: 'numeric' }) + ' – ' + A.date(endMonth + '-01', { month: 'short', year: 'numeric' }) + t('; it does not supply a projection for the year you requested.', ' โดยไม่มีประมาณการสำหรับปีที่คุณระบุ'));
    else if (intent === 'cash') {
      out.metrics = [
        { label: t('Opening cash · assumption', 'เงินต้นงวด · สมมติฐาน'), value: amount(cf.opening.openingCash) },
        { label: t('Lowest cash · 13 weeks', 'เงินสดต่ำสุด · 13 สัปดาห์'), value: amount(cf.minimum) },
        { label: t('Projected closing cash', 'เงินปลายงวดประมาณการ'), value: amount(cf.totals.closingCash) }
      ];
      out.lines.push(A.date(cf.start) + ' – ' + A.date(cf.end) + ': ' + t('receipts ', 'รับเงิน ') + amount(cf.totals.receipts) + ', ' + t('operating payments ', 'จ่ายดำเนินงาน ') + amount(cf.totals.operatingPayments) + ', ' + t('capital spending ', 'เงินลงทุน ') + amount(cf.totals.capitalPayments) + '.');
      out.lines.push(cf.minimum < cf.opening.minimumCash ? t('The projected minimum is below the cash target. Review collections, payment timing and capital plans in Cash flow.', 'เงินสดต่ำสุดคาดการณ์ต่ำกว่าเป้าหมาย ตรวจการรับเงิน เวลาจ่าย และแผนลงทุนในหน้ากระแสเงินสด') : t('The projected minimum remains above the chosen cash target in this scenario.', 'เงินสดต่ำสุดคาดการณ์ยังสูงกว่าเป้าหมายที่ตั้งในสถานการณ์นี้'));
      out.lines.push(t('Opening balances and timing are editable assumptions, not live bank balances. Cash is separate from operating profit.', 'ยอดต้นงวดและเวลารับจ่ายเป็นสมมติฐานที่แก้ได้ ไม่ใช่ยอดธนาคารจริง เงินสดแยกจากกำไรดำเนินงาน'));
    } else {
      out.metrics = [
        { label: t('12-month revenue · projected', 'รายได้ 12 เดือน · ประมาณการ'), value: amount(f.totals.totalRevenue) },
        { label: t('Operating costs · projected', 'ต้นทุนดำเนินงาน · ประมาณการ'), value: amount(f.totals.totalCost) },
        { label: t('Operating profit · projected', 'กำไรดำเนินงาน · ประมาณการ'), value: amount(f.totals.operatingProfit) }
      ];
      out.lines.push(t('Projection period: ', 'ช่วงประมาณการ: ') + A.date(start, { month: 'short', year: 'numeric' }) + ' – ' + A.date(endMonth + '-01', { month: 'short', year: 'numeric' }) + '.');
      out.lines.push(t('Assumptions: occupancy ', 'สมมติฐาน: อัตราเข้าพัก ') + (f.assumptions.occupancyChange >= 0 ? '+' : '') + f.assumptions.occupancyChange + ' pp; ' + t('room rate ', 'ราคาห้อง ') + f.assumptions.adrGrowth + '%; ' + t('payroll ', 'ค่าแรง ') + f.assumptions.payrollGrowth + '%; ' + t('non-payroll inflation ', 'ต้นทุนอื่น ') + f.assumptions.costInflation + '%.');
      out.lines.push(t('This uses the supplied seasonal operating history and saved planning assumptions. It excludes tax, interest and depreciation. Sales pipeline values are not added again to hotel revenue.', 'ใช้ข้อมูลดำเนินงานตามฤดูกาลและสมมติฐานวางแผนที่บันทึก ไม่รวมภาษี ดอกเบี้ย และค่าเสื่อม ไม่บวกมูลค่าโอกาสขายซ้ำในรายได้โรงแรม'));
    }
    const limit = A.seed.lastClosedDate || A.today(), since = new Date(Date.parse(limit + 'T12:00:00Z') - 364 * 86400000).toISOString().slice(0, 10);
    source(out, t('Supplied seasonal operating history', 'ข้อมูลดำเนินงานฤดูกาลต้นทาง'), 'releaseFinanceRecords', A.scoped('revenueDaily', c.scope).filter(r => r.date >= since && r.date <= limit));
    out.actions = [{ label: t('Open projections & assumptions', 'เปิดประมาณการและสมมติฐาน'), intent: 'release_forecast' }, { label: t('Open cash flow', 'เปิดกระแสเงินสด'), intent: 'release_cash' }];
    return out;
  }
  function peopleAnswer(c, question) {
    const out = emptyAnswer(c, 'people'); out.title = t('People, responsibilities and current work', 'บุคลากร หน้าที่ และงานปัจจุบัน');
    const all = visiblePeople(c), q = String(question).toLowerCase(), work = visibleWork(c), specific = all.filter(p => [p.name, p.nameTh, p.employeeCode].some(n => n && q.includes(String(n).toLowerCase())));
    let people = specific.length ? specific : all;
    if (!specific.length) {
      const mentions = value => { const text = String(value || '').toLowerCase(); if (!text) return false; return /[a-z]/.test(text) ? new RegExp('(^|[^a-z0-9])' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^a-z0-9])').test(q) : q.includes(text); };
      const departments = A.seed.departmentDefinitions.filter(d => [d.code, d.name, d.nameTh].some(mentions)).map(d => d.code);
      if (departments.length) people = people.filter(p => departments.includes(p.departmentCode));
    }
    people = [...people].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    out.metrics = [{ label: t('People in this view', 'บุคลากรในมุมมองนี้'), value: String(people.length) }, { label: t('Departments', 'แผนก'), value: String(new Set(people.map(p => p.departmentCode)).size) }];
    for (const p of people.slice(0, 6)) {
      const canReadWork = !c.person || p.id === c.personId || c.manager && c.reportIds.includes(p.id), active = canReadWork ? work.filter(r => r.assigneeId === p.id && !closed(r)) : [];
      const current = canReadWork ? (active.length ? ' ' + t('Current work: ', 'งานปัจจุบัน: ') + trim(active[0].title, 100) + ' (' + A.statusLabel(active[0].status) + ').' : ' ' + t('No active assignment is recorded.', 'ไม่มีงานมอบหมายที่เปิดอยู่')) : ' ' + t('Work details stay within the reporting team.', 'รายละเอียดงานอยู่ในทีมผู้บังคับบัญชา');
      out.lines.push(A.personName(p.id) + ' · ' + t(p.role, p.roleTh) + ': ' + trim(responsibility(p), 230) + current);
    }
    if (!people.length) out.lines.push(t('No people match this question within your authorized hotel and team view.', 'ไม่พบบุคลากรตรงคำถามในขอบเขตโรงแรมและทีมที่มีสิทธิ์'));
    else if (people.length > 6) out.lines.push(t('Showing six people. Open Employees to search everyone in this view and see reporting managers.', 'แสดงหกคน เปิดพนักงานเพื่อค้นหาทุกคนในมุมมองนี้และดูผู้บังคับบัญชา'));
    out.lines.push(t('Calculated from recorded roles, role guides and authorized assignments. This is a demo answer, not an assessment of employee performance.', 'คำนวณจากตำแหน่ง คู่มือบทบาท และงานที่มีสิทธิ์ดู เป็นคำตอบสาธิต ไม่ใช่การประเมินผลงานพนักงาน'));
    source(out, t('People and role guides', 'บุคลากรและคู่มือบทบาท'), 'releasePeople', people.slice(0, 6));
    out.actions = [{ label: t('Open employees & responsibilities', 'เปิดพนักงานและหน้าที่'), intent: 'release_people' }];
    return out;
  }
  function helpAnswer(c) {
    const out = emptyAnswer(c, 'help'), work = visibleWork(c).filter(r => r.status === 'blocked'), updates = visibleUpdates(c).filter(r => r.date === A.today() && String(r.blocker || '').trim());
    const ids = new Set([...work.map(r => r.assigneeId), ...updates.map(r => r.personId)]);
    out.title = t('Recorded requests for help', 'รายการที่บันทึกว่าต้องการความช่วยเหลือ');
    out.metrics = [{ label: t('People with a recorded blocker', 'ผู้มีเรื่องติดขัดที่บันทึก'), value: String(ids.size) }, { label: t('Blocked assignments', 'งานมอบหมายติดขัด'), value: String(work.length) }, { label: t('Submitted updates asking for help', 'บันทึกที่ส่งและขอความช่วยเหลือ'), value: String(updates.length) }];
    work.slice(0, 5).forEach(r => out.lines.push(A.personName(r.assigneeId) + ': ' + trim(r.title, 180) + ' · ' + t('marked Needs help', 'ระบุว่าต้องการความช่วยเหลือ') + (r.blocker ? ' — ' + trim(r.blocker, 180) : '') + '.'));
    updates.slice(0, 5).forEach(r => out.lines.push(A.personName(r.personId) + ' · ' + t('submitted daily update: ', 'บันทึกประจำวันส่งแล้ว: ') + trim(r.blocker, 250)));
    if (!ids.size) out.lines.push(t('No blocked assignment or submitted request for help is recorded in this scope. This does not prove that nobody needs help; the team can record a blocker or share a daily update.', 'ขอบเขตนี้ไม่มีงานติดขัดหรือคำขอช่วยเหลือที่ส่งแล้ว ไม่ได้ยืนยันว่าไม่มีใครต้องการความช่วยเหลือ ทีมสามารถบันทึกเรื่องติดขัดหรือส่งสรุปประจำวันได้'));
    out.lines.push(t('Only authorized assignments and submitted updates are used. Drafts and unsubmitted reflections are excluded.', 'ใช้เฉพาะงานที่มีสิทธิ์และสรุปที่ส่งแล้ว ไม่รวมร่างหรือบันทึกที่ยังไม่ส่ง'));
    source(out, t('Blocked assignments', 'งานมอบหมายติดขัด'), 'v8Assignments', work);
    source(out, t('Submitted help requests', 'คำขอความช่วยเหลือที่ส่งแล้ว'), 'dailyUpdates', updates);
    out.actions = [{ label: t('Review assigned work', 'ตรวจงานที่มอบหมาย'), intent: 'release_work' }, { label: t('Read submitted updates', 'อ่านสรุปที่ส่งแล้ว'), intent: 'release_updates' }];
    return out;
  }
  function updatesAnswer(c, question) {
    const out = emptyAnswer(c, 'updates'), all = visibleUpdates(c), historical = /latest|recent|history|previous|ล่าสุด|ย้อนหลัง/i.test(question), rows = all.filter(r => historical || r.date === A.today()).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.submittedAt || b.updatedAt).localeCompare(String(a.submittedAt || a.updatedAt)));
    out.title = historical ? t('Latest submitted team updates', 'สรุปทีมล่าสุดที่ส่งแล้ว') : t('Today’s submitted team updates', 'สรุปทีมวันนี้ที่ส่งแล้ว');
    out.metrics = [{ label: t('Submitted updates', 'สรุปที่ส่งแล้ว'), value: String(rows.length) }, { label: t('People who shared', 'ผู้ที่ส่งสรุป'), value: String(new Set(rows.map(r => r.personId)).size) }];
    rows.slice(0, 5).forEach(r => out.lines.push(A.personName(r.personId) + ' · ' + A.date(r.date) + ': ' + t('Achieved: ', 'สำเร็จ: ') + trim(r.achieved, 200) + ' ' + t('Learned: ', 'เรียนรู้: ') + trim(r.learned, 150) + (r.blocker ? ' ' + t('Help needed: ', 'ต้องการช่วย: ') + trim(r.blocker, 120) : '')));
    if (!rows.length) out.lines.push(t('No submitted update matches this scope and day. A team member can open Today, write their achievement and learning, then select Share with manager. Drafts are not included here.', 'ไม่มีสรุปที่ส่งแล้วตรงขอบเขตและวันนี้ พนักงานเปิดวันนี้ ระบุสิ่งที่สำเร็จและเรียนรู้ แล้วเลือกส่งให้ผู้จัดการ ไม่รวมร่างในคำตอบนี้'));
    if (rows.length > 5) out.lines.push(t('Showing the five latest updates. Open submitted updates for the full list.', 'แสดงห้าสรุปล่าสุด เปิดสรุปที่ส่งแล้วเพื่อดูทั้งหมด'));
    out.lines.push(t('This is a read-only summary of submitted records. It does not complete, approve or acknowledge tasks or updates.', 'นี่คือสรุปอ่านอย่างเดียวจากข้อมูลที่ส่งแล้ว ไม่ปิด อนุมัติ หรือรับทราบงานและสรุปอัตโนมัติ'));
    source(out, t('Submitted daily updates', 'สรุปประจำวันที่ส่งแล้ว'), 'dailyUpdates', rows);
    out.actions = [{ label: t('Open submitted updates', 'เปิดสรุปที่ส่งแล้ว'), intent: 'release_updates' }];
    return out;
  }
  function answer(question, input = {}) {
    const intent = intentOf(question); if (!intent) return previousAnswer?.(question, input) || null;
    const c = context(input); if (c.invalidPerson) return denied(c, intent);
    if (intent === 'forecast' || intent === 'cash') return financialAnswer(c, intent, question);
    if (intent === 'people') return peopleAnswer(c, question);
    if (intent === 'help') return helpAnswer(c);
    return updatesAnswer(c, question);
  }
  A.v6Answer = answer;
  H['v5-ai-go'] = node => {
    const intent = node.dataset.intent || ''; if (!intent.startsWith('release_')) return previousGo?.(node) ?? false;
    const c = context(); if (c.invalidPerson) { A.toast(t('Choose your workspace first.', 'เลือกพื้นที่ทำงานก่อน'), 'error'); return true; }
    if (['release_forecast', 'release_cash'].includes(intent)) {
      if (!financeAllowed(c)) { A.toast(t('Finance is outside this role or hotel scope.', 'การเงินอยู่นอกบทบาทหรือขอบเขตโรงแรมนี้'), 'error'); return true; }
      const section = intent === 'release_cash' ? 'cash' : 'forecast';
      if (c.person) A.navigate(c.scope, 'staff', '', { staff: c.personId, tab: 'operations', register: 'financePlanning', finance: section });
      else A.navigate(c.scope, 'departments', 'finance', { tab: 'planning', finance: section });
    } else if (c.person) A.navigate(c.scope, 'staff', '', { staff: c.personId, tab: intent === 'release_work' ? 'work' : intent === 'release_updates' && !c.manager ? 'today' : 'team', ...(intent === 'release_work' ? { status: 'blocked' } : {}) });
    else A.navigate(c.scope, 'people', '', { tab: intent === 'release_work' ? 'workload' : intent === 'release_updates' ? 'updates' : 'directory' });
    return true;
  };
  const readDialog = (title, row, fields, action) => A.dialog(title, `<div class="v5-ai-record"><p class="caption">${e(A.scopeName(row.propertyId))} · ${e(row.id)}</p><dl>${fields.filter(([, value]) => value != null && String(value).trim()).map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl><p class="caption">${t('Read-only source view · demonstration records and saved local edits', 'ดูต้นทางอย่างเดียว · ข้อมูลสาธิตและการแก้ไขในเครื่อง')}</p></div>`, action + A.button(t('Close', 'ปิด'), 'close-overlay'), { type: 'release-ai-source', size: 'wide' });
  H['v5-ai-record'] = node => {
    const collection = node.dataset.collection, id = node.dataset.id;
    if (!['releaseFinanceRecords', 'releasePeople', 'v8Assignments', 'dailyUpdates'].includes(collection)) return previousRecord?.(node) ?? false;
    const c = context(); let row;
    if (collection === 'releaseFinanceRecords' && financeAllowed(c)) row = A.scoped('revenueDaily', c.scope).find(x => x.id === id);
    if (collection === 'releasePeople') row = visiblePeople(c).find(x => x.id === id);
    if (collection === 'v8Assignments') row = visibleWork(c).find(x => x.id === id);
    if (collection === 'dailyUpdates') row = visibleUpdates(c).find(x => x.id === id);
    if (!row) { A.toast(t('This source is outside your current authorized view.', 'ข้อมูลต้นทางอยู่นอกมุมมองที่มีสิทธิ์ปัจจุบัน'), 'error'); return true; }
    if (collection === 'releaseFinanceRecords') readDialog(t('Operating source for the projection', 'ข้อมูลดำเนินงานต้นทางประมาณการ'), row, [[t('Date', 'วันที่'), A.date(row.date)], [t('Revenue', 'รายได้'), '฿' + A.n(row.totalRevenue, 2)], [t('Operating costs', 'ต้นทุนดำเนินงาน'), '฿' + A.n(row.totalOperatingCost, 2)], [t('Sold / available room nights', 'ห้อง-คืนขาย / ที่มี'), row.soldRoomNights + ' / ' + row.availableRoomNights], [t('Source identifier', 'รหัสต้นทาง'), row.sourceId]], A.button(t('Open projections', 'เปิดประมาณการ'), 'v5-ai-go', { attrs: 'data-intent="release_forecast"' }));
    else if (collection === 'releasePeople') {
      if (c.person && H['v10-team-person']) H['v10-team-person']({ dataset: { id: row.id } });
      else if (!c.person && A.peopleDirectory?.openPerson) A.peopleDirectory.openPerson(row.id);
      else readDialog(A.personName(row.id), row, [[t('Role', 'ตำแหน่ง'), t(row.role, row.roleTh)], [t('Responsibility', 'หน้าที่'), responsibility(row)], [t('Reports to', 'รายงานต่อ'), A.personName(row.managerId)]], '');
    } else if (collection === 'v8Assignments') readDialog(row.title, row, [[t('Assigned to', 'มอบหมายให้'), A.personName(row.assigneeId)], [t('Status', 'สถานะ'), A.statusLabel(row.status)], [t('Brief', 'รายละเอียด'), row.description], [t('Due', 'ครบกำหนด'), A.date(row.dueAt)], [t('Result', 'ผลลัพธ์'), row.result], [t('Blocker', 'สิ่งติดขัด'), row.blocker]], A.button(t('Open assigned work', 'เปิดงานที่มอบหมาย'), 'v5-ai-go', { attrs: 'data-intent="release_work"' }));
    else readDialog(t('Submitted daily update', 'สรุปประจำวันที่ส่งแล้ว'), row, [[t('Employee', 'พนักงาน'), A.personName(row.personId)], [t('Date', 'วันที่'), A.date(row.date)], [t('Goal', 'เป้าหมาย'), row.goal], [t('Achieved', 'สิ่งที่สำเร็จ'), row.achieved], [t('Learned', 'สิ่งที่เรียนรู้'), row.learned], [t('Help / handover', 'ความช่วยเหลือ / ส่งต่อ'), row.blocker]], A.button(t('Open submitted updates', 'เปิดสรุปที่ส่งแล้ว'), 'v5-ai-go', { attrs: 'data-intent="release_updates"' }));
    return true;
  };
  if (previousView) A.v5AssistantView = input => {
    const html = previousView(input), c = context(input); if (c.person || c.invalidPerson) return html;
    const prompts = [
      ["What is next year's forecast?", 'ประมาณการปีหน้าเป็นอย่างไร?'], ['Which employees need help?', 'พนักงานคนใดต้องการความช่วยเหลือ?'],
      ['Who does what?', 'ใครทำอะไร?'], ['Daily team updates', 'บันทึกทีมประจำวัน']
    ].map(([en, th]) => `<button type="button" data-action="v5-ai-prompt" data-question="${e(t(en, th))}">${e(t(en, th))}</button>`).join('');
    return html.replace(/<div class="v5-ai-prompts">([\s\S]*?)<\/div>/, (_, old) => `<div class="v5-ai-prompts">${prompts}${html.includes('v5-ai-welcome') ? (old.match(/<button[\s\S]*?<\/button>/g) || []).slice(0, 2).join('') : old}</div>`);
  };
  A.releaseAssistant = { answer, context, visiblePeople, visibleWork, visibleUpdates, financeAllowed, intentOf };
})();
