/* ORBIT 5 — one local, record-backed assistant for executive and staff workspaces. */
(function () {
  'use strict';
  const A = window.Orbit, e = A.e, t = A.t, H = A.actionHandlers || (A.actionHandlers = {});
  const closed = new Set(['completed', 'done', 'cancelled', 'closed']);
  const managerLevels = new Set(['group_executive', 'general_manager', 'director', 'department_manager', 'assistant_manager', 'supervisor', 'shared_director', 'shared_manager']);
  const sum = (rows, key) => rows.reduce((n, r) => n + (Number(typeof key === 'function' ? key(r) : r[key]) || 0), 0);
  const by = (rows, key) => { const out = new Map(); rows.forEach(r => { const k = typeof key === 'function' ? key(r) : r[key]; if (!out.has(k)) out.set(k, []); out.get(k).push(r); }); return [...out]; };
  const day = (date, n) => new Date(Date.parse(date + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  const active = x => !closed.has(A.taskStatus(x));
  const name = x => A.lang() === 'th' && x.nameTh ? x.nameTh : x.name || x.title || x.guestAlias || x.id;
  const branch = p => {
    if (A.staff?.reports) return A.staff.reports(p).map(x => x.id);
    const children = new Map(), ids = new Set(), seen = new Set(), todo = [p.positionId || p.primaryPositionId];
    for (const x of A.get('positions')) { if (!children.has(x.reportsToPositionId)) children.set(x.reportsToPositionId, []); children.get(x.reportsToPositionId).push(x); }
    while (todo.length) { const id = todo.pop(); if (seen.has(id)) continue; seen.add(id); for (const x of children.get(id) || []) { ids.add(x.personId); todo.push(x.id); } }
    return [...ids];
  };
  function context(input = {}) {
    const route = A.ui.route || {}, staffView = input.staff === true || !!input.personId || route.page === 'staff';
    const person = staffView ? A.person(input.personId || input.person?.id || route.q?.staff) : null;
    let scope = input.scope || input.propertyId || route.scope || 'group';
    if (!['group', ...A.properties().map(x => x.id)].includes(scope)) scope = 'group';
    if (person && person.propertyId !== 'group') scope = person.propertyId;
    const reports = person ? branch(person) : [];
    const manager = !!person && (managerLevels.has(person.level) || reports.length > 0);
    const executive = !!person && (person.level === 'group_executive' || person.level === 'general_manager' || person.departmentCode === 'management');
    return { scope, person, personId: person?.id || null, staff: staffView, manager, executive, reportIds: reports, ids: new Set(person ? [person.id, ...(manager ? reports : [])] : []), invalidPerson: staffView && !person };
  }
  A.v5AIContext = context;
  function permitted(c, intent) {
    if (c.invalidPerson) return false;
    if (!c.person) return true;
    if (['tasks', 'people', 'schedule', 'quality', 'coordination', 'search', 'help', 'capabilities'].includes(intent)) return true;
    if (c.executive) return true;
    const dep = c.person.departmentCode;
    const permissions = {
      finance: ['finance'], compare: [], marketing: ['commercial'], followers: ['commercial'], sales: ['commercial'],
      reservations: ['rooms', 'reservations', 'guest', 'commercial'], rooms: ['rooms', 'reservations', 'housekeeping', 'engineering'],
      food: ['food'], reviews: ['guest', 'rooms', 'commercial'], stock: ['purchasing', 'food', 'housekeeping', 'engineering'],
      energy: ['engineering', 'finance'], engineering: ['engineering'], security: ['security'],
      events: ['commercial', 'guest', 'food'], it: ['it'], coordination: ['rooms', 'reservations', 'guest', 'commercial', 'food', 'housekeeping', 'engineering']
    };
    return (permissions[intent] || []).includes(dep);
  }
  const scopeRows = (c, key) => A.get(key).filter(x => c.scope === 'group' || x.propertyId === c.scope);
  function allowedRows(c, key) {
    let rows = scopeRows(c, key);
    if (!c.person) return rows;
    if (['reservationTraces','coordinationCases','inspectionRecords'].includes(key) && A.v5Operations) return rows.filter(x => A.v5Operations.canSee(x, A.v5Operations.context({scope:c.scope,personId:c.personId})));
    if (key === 'tasks') return rows.filter(x => c.ids.has(x.assigneeId) || x.reviewerId === c.personId);
    if (['people', 'roster', 'attendance', 'leave', 'qualityObservations'].includes(key)) return rows.filter(x => c.ids.has(key === 'people' ? x.id : x.personId));
    if (key === 'inventory' && !c.executive && c.person.departmentCode !== 'purchasing') return rows.filter(x => x.departmentId === c.person.departmentId);
    if (key === 'guestFeedback' && !c.executive && c.person.departmentCode !== 'guest' && c.person.departmentCode !== 'commercial') return rows.filter(x => x.departmentId === c.person.departmentId || x.ownerId === c.personId);
    return rows;
  }
  function period(question, input = {}) {
    const q = String(question || '').toLowerCase(), last = A.seed.lastClosedDate || A.today();
    let days = Number(input.days) || 30;
    const match = q.match(/(?:last|past|ย้อนหลัง|ล่าสุด)?\s*(7|30|90|365)\s*(?:days?|วัน)/i);
    if (match) days = +match[1];
    if (/last week|past week|สัปดาห์ที่ผ่านมา/.test(q)) days = 7;
    if (/yesterday|เมื่อวาน|last closed day/.test(q)) days = 1;
    if (!Number.isInteger(days) || days < 1 || days > 365) days = 30;
    const bounded = (start, requestedEnd) => {
      const valid = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d+'T12:00:00Z')) && new Date(d+'T12:00:00Z').toISOString().slice(0,10) === d;
      const end = requestedEnd > last ? last : requestedEnd, count = Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;
      if (!valid(start) || !valid(requestedEnd) || requestedEnd < start || start > last || count > 366) return {start:day(last,1-days),end:last,days,invalid:true,requestedStart:start,requestedEnd};
      return {start,end,days:count,requestedEnd};
    };
    const dates = q.match(/\d{4}-\d{2}-\d{2}/g);
    if (dates?.length) return bounded(dates[0],dates[1]||dates[0]);
    if (/this month|month to date|เดือนนี้/.test(q)) return bounded(last.slice(0,7)+'-01',last);
    if (/last month|เดือนก่อน/.test(q)) { const d=new Date(last+'T12:00:00Z'),end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),0,12)).toISOString().slice(0,10);return bounded(end.slice(0,7)+'-01',end); }
    const yearMatch=q.match(/\b(20\d{2})\b/),months=['january','february','march','april','may','june','july','august','september','october','november','december'];
    const month=months.findIndex(name=>new RegExp('\\b'+name+'\\b').test(q));
    if(month>=0){const year=yearMatch?Number(yearMatch[1]):Number(last.slice(0,4));return bounded(year+'-'+String(month+1).padStart(2,'0')+'-01',new Date(Date.UTC(year,month+1,0,12)).toISOString().slice(0,10));}
    if(yearMatch)return bounded(yearMatch[1]+'-01-01',yearMatch[1]+'-12-31');
    if(/\btoday\b|วันนี้/.test(q))return bounded(A.today(),A.today());
    return { start: day(last, 1 - days), end: last, days };
  }
  function detect(question) {
    const q = question.toLowerCase(), has = r => r.test(q);
    if (has(/what can|capabilit|can you do|live model|real ai|connected|เชื่อมต่อ|ทำอะไรได้/)) return 'capabilities';
    if (has(/compare.*hotel|compare.*propert|which hotel|portfolio|เปรียบเทียบ/)) return 'compare';
    if (has(/follower|audience|ผู้ติดตาม/)) return 'followers';
    if (has(/pipeline|sales|deal|lead|ยอดขาย|โอกาสขาย|ไปป์ไลน์/)) return 'sales';
    if (has(/campaign|marketing|advert|social|\bctr\b|\bcpc\b|การตลาด|โฆษณา/)) return 'marketing';
    if (has(/sentiment|review.*guest|guest.*review|feedback|rating|survey|complaint|รีวิว|ความคิดเห็น|ร้องเรียน|ความรู้สึก/)) return 'reviews';
    if (has(/quality|inspection|inspect|qc\b|checkpoint|คุณภาพ|ตรวจรับ|ตรวจห้อง/)) return 'quality';
    if (has(/trace|handover|coordination|blogger|influencer|ประสาน|ส่งมอบ/)) return 'coordination';
    if (has(/reservation|rsvn|booking|arrival|departure|deposit|จอง|เข้าพัก|เช็คอิน|มัดจำ/)) return 'reservations';
    if (has(/best.?sell|food|menu|restaurant|f&b|outlet|อาหาร|เมนู|ขายดี/)) return 'food';
    if (has(/electric|energy|utilities|utility|water|พลังงาน|ไฟฟ้า|การใช้น้ำ/)) return 'energy';
    if (has(/finance|revenue|profit|surplus|money|revpar|\badr\b|รายได้|กำไร|การเงิน/)) return 'finance';
    if (has(/shift|roster|schedule|attendance|leave|ตาราง|กะ|ลงเวลา|ลางาน/)) return 'schedule';
    if (has(/staff|people|employee|organization|org chart|reporting|team coverage|who.*manager|พนักงาน|บุคลากร|ผัง|ผู้บังคับบัญชา/)) return 'people';
    if (has(/stock|purchase|inventory|supplier|สต็อก|จัดซื้อ|คลัง/)) return 'stock';
    if (has(/camera|security|incident|patrol|spill|กล้อง|ปลอดภัย|หก/)) return 'security';
    if (has(/maintenance|engineering|repair|asset|วิศวกรรม|ซ่อม/)) return 'engineering';
    if (has(/room|occupancy|housekeep|ห้อง|แม่บ้าน/)) return 'rooms';
    if (has(/event|wedding|อีเวนต์|งานแต่ง/)) return 'events';
    if (has(/it system|backup|network|technology|ระบบไอที/)) return 'it';
    if (has(/task|priorit|urgent|work|problem|attention|today|due|approval|งาน|ปัญหา|วันนี้|อนุมัติ/)) return 'tasks';
    if (has(/^help$|^ช่วย$|^hello$|^hi$|^สวัสดี/)) return 'help';
    return 'search';
  }
  function source(label, collection, records, { start, end } = {}) {
    return { label, collection, count: records.length, ids: records.slice(0, 5).map(x => x.id), start: start || null, end: end || null };
  }
  const routeFor = {
    tasks: ['work', '', {}], people: ['people', '', { tab: 'organization' }], schedule: ['departments', 'people', { tab: 'roster' }],
    finance: ['reports', '', { type: 'finance' }], compare: ['reports', '', { type: 'finance' }],
    marketing: ['departments', 'commercial', { tab: 'channels' }], followers: ['departments', 'commercial', { tab: 'channels' }], sales: ['departments', 'commercial', { tab: 'leads' }],
    reservations: ['reservations', '', {}], rooms: ['departments', 'rooms', { tab: 'rooms' }], food: ['departments', 'food', {}], reviews: ['departments', 'guest', { tab: 'feedback' }],
    stock: ['departments', 'purchasing', { tab: 'inventory' }], energy: ['departments', 'energy', {}], engineering: ['departments', 'engineering', { tab: 'preventive' }],
    security: ['departments', 'security', { tab: 'cameras' }], events: ['departments', 'guest', { tab: 'events' }], it: ['departments', 'it', { tab: 'systems' }],
    coordination: ['coordination', '', {}], quality: ['inspections', '', {}]
  };
  function answer(question, input = {}) {
    const c = context(input), p = period(question, input), q = String(question || '').trim().slice(0, 500), intent = detect(q), rows = key => allowedRows(c, key), range = key => rows(key).filter(x => x.date >= p.start && x.date <= p.end);
    const out = { intent, title: '', lines: [], metrics: [], sources: [], actions: [], scope: c.scope, personId: c.personId, asOf: A.today(), period: p, allowed: permitted(c, intent), computedAt: A.now() };
    const line = (en, th) => out.lines.push(t(en, th || en));
    const metric = (en, th, value) => out.metrics.push({ label: t(en, th || en), value: String(value) });
    const src = (label, key, records, dates) => out.sources.push(source(label, key, records, dates));
    const go = (label, what = intent) => out.actions.push({ label, intent: what });
    if (!out.allowed) {
      out.title = t('Stay within this role', 'ข้อมูลตามบทบาทนี้');
      line(c.invalidPerson ? 'Choose a team member to ask about their work.' : 'This query is outside the selected role preview. You can ask about your work, schedule, reporting line and reviewed quality.', c.invalidPerson ? 'เลือกพนักงานเพื่อสอบถามงาน' : 'คำถามนี้อยู่นอกบทบาทที่เลือก คุณสอบถามงาน ตาราง สายบังคับบัญชา และผลตรวจของตนได้');
      if (!c.invalidPerson) go(t('Open my work', 'เปิดงานของฉัน'), 'tasks');
      return out;
    }
    const closedIntent = ['finance','compare','marketing','reviews','energy'].includes(intent);
    if (closedIntent && (p.invalid || /next (?:week|month|year)|forecast|predict|พยากรณ์|คาดการณ์/.test(q.toLowerCase()))) {
      out.title = t('Closed records only','เฉพาะข้อมูลปิดบัญชี');
      line('Closed data is available through ' + (A.seed.lastClosedDate || A.today()) + '. I cannot calculate that requested future or invalid period. Ask for a past date range, or open the report for the available records.', 'ข้อมูลปิดบัญชีมีถึง ' + (A.seed.lastClosedDate || A.today()) + ' ไม่สามารถคำนวณช่วงอนาคตหรือวันที่ไม่ถูกต้อง ลองระบุช่วงอดีตหรือเปิดรายงาน');
      go(t('Open source workspace','เปิดพื้นที่ข้อมูลต้นทาง')); return out;
    }
    if (intent === 'capabilities' || intent === 'help') {
      out.title = t('Ask the records', 'ถามจากข้อมูล');
      line('I calculate answers from this demonstration’s records and local edits. No live language model or hotel system is connected.', 'คำตอบคำนวณจากข้อมูลสาธิตและการแก้ไขในเครื่อง ยังไม่เชื่อมต่อโมเดลภาษาหรือระบบโรงแรมจริง');
      line(c.person ? 'Ask about your tasks, shift, reporting line and inspections, or the operational data available to your role.' : 'Ask about bookings, task priorities, revenue, followers, marketing, sales, best sellers, guest sentiment, inspections, stock and utilities.', c.person ? 'ถามงาน กะ สายบังคับบัญชา ผลตรวจ หรือข้อมูลปฏิบัติการตามบทบาทของคุณ' : 'ถามการจอง งาน รายได้ ผู้ติดตาม การตลาด การขาย อาหารขายดี ความคิดเห็นแขก ผลตรวจ สต็อก และสาธารณูปโภค');
      line('Opening an answer’s source shows the records behind it. I do not send messages, approve work or change records automatically.', 'เปิดแหล่งข้อมูลของคำตอบเพื่อดูรายการที่ใช้คำนวณ ผู้ช่วยไม่ส่งข้อความ อนุมัติ หรือแก้ข้อมูลอัตโนมัติ');
      return out;
    }
    if (intent === 'compare') {
      if (c.scope !== 'group') { out.title = t('Hotel comparison', 'เปรียบเทียบโรงแรม'); line('Select All hotels to compare properties. This conversation currently uses only ' + A.scopeName(c.scope) + '.', 'เลือกทุกโรงแรมเพื่อเปรียบเทียบ ขณะนี้ใช้เฉพาะ ' + A.scopeName(c.scope)); return out; }
      out.title = t('Hotels · closed trading period', 'โรงแรม · ช่วงปิดบัญชี');
      A.properties().forEach(prop => { const s = A.stats(prop.id, p); line(prop.name + ': ' + A.money(s.revenue) + ' revenue · ' + A.pct(s.occupancy) + ' occupancy · ' + A.money(s.profit) + ' property surplus.'); });
      const s = A.stats('group', p); line('Group operating surplus after ' + A.money(s.sharedOverhead) + ' of central overhead: ' + A.money(s.profit) + '.');
      src(t('Daily trading records', 'รายการซื้อขายรายวัน'), 'revenueDaily', s.rows, p); src(t('Central overhead', 'ค่าใช้จ่ายส่วนกลาง'), 'sharedOverheadDaily', s.overheadRows, p); go(t('Financial report', 'รายงานการเงิน'));
    } else if (intent === 'finance') {
      const s = A.stats(c.scope, p); out.title = t('Trading performance', 'ผลประกอบการ');
      metric('Revenue', 'รายได้', A.money(s.revenue)); metric('Operating costs', 'ต้นทุนดำเนินงาน', A.money(s.cost)); metric('Operating surplus', 'ส่วนเกินดำเนินงาน', A.money(s.profit)); metric('Occupancy', 'อัตราเข้าพัก', A.pct(s.occupancy));
      line('ADR ' + A.money(s.adr) + ' · RevPAR ' + A.money(s.revpar) + '. Occupancy = ' + A.n(s.sold) + ' sold room nights / ' + A.n(s.available) + ' available room nights.');
      line(c.scope === 'group' ? 'Central overhead of ' + A.money(s.sharedOverhead) + ' is deducted once in the consolidated result.' : 'This is the property result before central group overhead.');
      if(s.dates.length<p.days) line('Coverage: ' + s.dates.length + ' of ' + p.days + ' requested closed dates have trading records. Missing dates are not treated as zero.');
      line('Operating surplus excludes financing, tax, depreciation and capital expenditure.', 'ส่วนเกินดำเนินงานยังไม่รวมดอกเบี้ย ภาษี ค่าเสื่อม และเงินลงทุน');
      src(t('Daily closes', 'รายการปิดบัญชี'), 'revenueDaily', s.rows, p); if (s.overheadRows.length) src(t('Central overhead', 'ค่าใช้จ่ายส่วนกลาง'), 'sharedOverheadDaily', s.overheadRows, p); go(t('Open financial report', 'เปิดรายงานการเงิน'));
    } else if (intent === 'followers') {
      const snaps = range('followerSnapshots'), channels = by(snaps, 'channel'); out.title = t('Audience by channel', 'ผู้ติดตามตามช่องทาง');
      let total = 0; for (const [channel, data] of channels) {
        let now = 0, before = 0; const evidence = [], firstDates = [], latestDates = [];
        for (const [, hotel] of by(data, 'propertyId')) { hotel.sort((a, b) => a.date.localeCompare(b.date)); const latest = hotel.at(-1), base = hotel[0]; now += latest.followers; before += base.followers; evidence.push(latest); if (base.id !== latest.id) evidence.push(base); firstDates.push(base.date); latestDates.push(latest.date); }
        const dateSpan = dates => { const unique = [...new Set(dates)].sort(); return unique.length === 1 ? unique[0] : unique[0] + '–' + unique.at(-1); };
        total += now; metric(channel, channel, A.n(now));
        line(channel + ': ' + (now - before >= 0 ? '+' : '') + A.n(now - before) + ' followers, comparing ' + dateSpan(firstDates) + ' to ' + dateSpan(latestDates) + ' (first and last recorded snapshots within ' + p.start + '–' + p.end + ').', channel + ': ' + (now - before >= 0 ? '+' : '') + A.n(now - before) + ' ผู้ติดตาม เปรียบเทียบ ' + dateSpan(firstDates) + ' กับ ' + dateSpan(latestDates) + ' (ยอดแรกและยอดสุดท้ายที่บันทึกในช่วง ' + p.start + '–' + p.end + ')');
        src(channel + ' snapshots', 'followerSnapshots', evidence, { start: [...firstDates].sort()[0], end: [...latestDates].sort().at(-1) });
      }
      if (!snaps.length) line('No follower snapshots are recorded within ' + p.start + '–' + p.end + '. A growth comparison is unavailable for this period.', 'ไม่มีข้อมูลยอดผู้ติดตามในช่วง ' + p.start + '–' + p.end + ' จึงไม่สามารถเปรียบเทียบการเติบโตได้');
      line('Channel totals overlap; ' + A.n(total) + ' combined followers is not a unique-person audience. All account figures are fictional.', 'ผู้ติดตามอาจซ้ำกันข้ามช่องทาง ยอดรวม ' + A.n(total) + ' ไม่ใช่จำนวนบุคคลไม่ซ้ำ ตัวเลขบัญชีเป็นข้อมูลสมมติ'); go(t('Open marketing', 'เปิดการตลาด'));
    } else if (intent === 'marketing') {
      const data = range('socialMetrics'), spend = sum(data, 'spend'), imp = sum(data, 'impressions'), clicks = sum(data, 'clicks'); out.title = t('Marketing performance', 'ผลการตลาด');
      metric('Spend', 'ค่าโฆษณา', A.money(spend)); metric('Impressions', 'การแสดงผล', A.n(imp)); metric('Clicks', 'คลิก', A.n(clicks)); metric('Weighted CTR', 'CTR ถ่วงน้ำหนัก', imp ? A.pct(clicks / imp * 100) : '—');
      line('CPC ' + (clicks ? '฿' + A.n(spend / clicks, 2) : '—') + ' · ' + A.n(sum(data, 'bookingEvents')) + ' attributed booking events.');
      by(data, 'channel').forEach(([channel, list]) => line(channel + ': ' + A.money(sum(list, 'spend')) + ' spend · ' + A.n(sum(list, 'clicks')) + ' clicks.'));
      line('Attribution is an illustrative marketing estimate; it is not recognized hotel revenue. Reach is not added across overlapping daily audiences.', 'การระบุแหล่งที่มาเป็นแบบจำลองการตลาด ไม่ใช่รายได้โรงแรมที่รับรู้ และไม่รวม reach รายวันซึ่งอาจนับคนซ้ำ'); src(t('Daily channel records', 'รายการช่องทางรายวัน'), 'socialMetrics', data, p); go(t('Campaigns and channel detail', 'แคมเปญและช่องทาง'));
    } else if (intent === 'sales') {
      const data = rows('leads'), open = data.filter(x => !['contracted', 'closed_won', 'closed_lost', 'lost', 'cancelled'].includes(x.stage)), weighted = sum(open, x => x.estimatedValue * Math.max(0, Math.min(1, Number(x.probability) || 0))), due = open.filter(x => String(x.followUpAt || '').slice(0, 10) && String(x.followUpAt).slice(0, 10) <= A.today()); out.title = t('Sales pipeline', 'โอกาสขาย');
      metric('Open opportunities', 'โอกาสที่เปิด', A.n(open.length)); metric('Pipeline value', 'มูลค่าโอกาสขาย', A.money(sum(open, 'estimatedValue'))); metric('Probability weighted', 'มูลค่าถ่วงน้ำหนัก', A.money(weighted)); metric('Follow-ups due', 'ครบกำหนดติดตาม', A.n(due.length));
      by(open, 'stage').forEach(([stage, list]) => line(stage.replace(/_/g, ' ') + ': ' + list.length + ' · ' + A.money(sum(list, 'estimatedValue'))));
      line('Pipeline and probability-weighted values are forecasts, separate from confirmed bookings and recognized revenue.', 'มูลค่าโอกาสขายและมูลค่าถ่วงน้ำหนักเป็นการคาดการณ์ แยกจากการจองยืนยันและรายได้ที่รับรู้'); src(t('Opportunity register', 'ทะเบียนโอกาสขาย'), 'leads', data); go(t('Open pipeline', 'เปิดโอกาสขาย'));
    } else if (intent === 'reviews') {
      const data = range('guestFeedback'), positive = data.filter(x => x.rating >= 4), neutral = data.filter(x => x.rating === 3), negative = data.filter(x => x.rating <= 2), open = data.filter(x => x.status !== 'closed'); out.title = t('Guest reviews and sentiment', 'รีวิวและความคิดเห็นแขก');
      metric('Average rating', 'คะแนนเฉลี่ย', data.length ? A.n(sum(data, 'rating') / data.length, 1) + ' / 5' : '—'); metric('Reviews', 'รีวิว', data.length); metric('Positive', 'เชิงบวก', data.length ? A.pct(positive.length / data.length * 100) : '—'); metric('Follow-up needed', 'ต้องติดตาม', open.length);
      line(positive.length + ' positive · ' + neutral.length + ' neutral · ' + negative.length + ' negative. Categories use recorded ratings (4–5 / 3 / 1–2), not an AI emotion assessment.');
      const topics = by(data.filter(x => x.rating <= 3), x => x.topic || 'Service').sort((a, b) => b[1].length - a[1].length).slice(0, 3); if (topics.length) line('Most frequent mixed or negative topics: ' + topics.map(([topic, list]) => topic + ' (' + list.length + ')').join(', ') + '.');
      line('These are fictional review examples. No Google, OTA or survey account is connected.', 'รีวิวทั้งหมดเป็นตัวอย่างสมมติ ยังไม่เชื่อมต่อ Google, OTA หรือระบบสำรวจ'); src(t('Review records', 'รายการรีวิว'), 'guestFeedback', data, p); go(t('Open review inbox', 'เปิดกล่องรีวิว'));
    } else if (intent === 'food') {
      const data = rows('menuItems').filter(x => x.category !== 'Drinks' && x.category !== 'Catering' && x.salesYesterday > 0).sort((a, b) => b.salesYesterday - a.salesYesterday || b.price - a.price), best = data.slice(0, 5); out.title = t('Best-selling dishes', 'เมนูอาหารขายดี');
      best.forEach((x, i) => line((i + 1) + '. ' + name(x) + ' · ' + A.n(x.salesYesterday) + ' sold · ' + A.money(x.salesYesterday * x.price) + ' menu value · ' + (A.row('outlets', x.outletId)?.name || A.scopeName(x.propertyId))));
      line('Ranked by recorded item units on the latest operating day. Menu value uses list prices; it is separate from the closed F&B ledger.', 'เรียงตามจำนวนขายเมนูในวันปฏิบัติการล่าสุด มูลค่าใช้ราคาตามเมนู แยกจากบัญชีอาหารและเครื่องดื่ม'); if (!best.length) line('No recorded dish sales in this selection.', 'ไม่มีจำนวนขายอาหารในรายการที่เลือก'); src(t('Item sales counts', 'จำนวนขายต่อเมนู'), 'menuItems', best, { start: A.seed.lastClosedDate, end: A.seed.lastClosedDate }); go(t('Open food and beverage', 'เปิดอาหารและเครื่องดื่ม'));
    } else if (intent === 'reservations') {
      const data = rows('reservations'), valid = data.filter(x => !['cancelled', 'no_show'].includes(x.status)), today = A.today(), arrivals = valid.filter(x => x.arrivalDate === today), departures = valid.filter(x => x.departureDate === today), future = valid.filter(x => x.arrivalDate > today && x.arrivalDate <= day(today, 7));
      const hasRange = /last |past |ย้อนหลัง|\d{4}-\d{2}-\d{2}|\b20\d{2}\b|this month|month to date|เดือนนี้|เดือนก่อน/.test(q.toLowerCase()) && !/today|วันนี้/.test(q.toLowerCase());
      out.title = t('Reservations and movements', 'การจองและการเข้าพัก');
      if(hasRange){
        if(p.invalid){line('That date range cannot be read from the closed reservation history. Open reservations for future availability.','ช่วงวันที่นี้ไม่สามารถอ่านจากประวัติการจองที่ปิดแล้ว เปิดการจองเพื่อดูอนาคต');go(t('Open reservations','เปิดการจอง'));return out;}
        const selected=valid.filter(x=>x.arrivalDate>=p.start&&x.arrivalDate<=p.end),departed=valid.filter(x=>x.departureDate>=p.start&&x.departureDate<=p.end);
        metric('Arrivals in period','เข้าพักในช่วง',selected.length);metric('Departures in period','ออกในช่วง',departed.length);metric('Cancelled arrivals','รายการเข้าแบบยกเลิก',data.filter(x=>x.status==='cancelled'&&x.arrivalDate>=p.start&&x.arrivalDate<=p.end).length);
        line(p.start+' – '+p.end+'. Counts use the booking register; they are not the closed revenue ledger.','ช่วง '+p.start+' – '+p.end+' จำนวนใช้ทะเบียนการจอง แยกจากบัญชีรายได้');
        src(t('Arrival register','ทะเบียนเข้าพัก'),'reservations',selected,p);src(t('Departure register','ทะเบียนออก'),'reservations',departed,p);
      }else{
        metric('Arrivals today', 'เข้าพักวันนี้', arrivals.length); metric('Departures today', 'ออกวันนี้', departures.length); metric('In house', 'กำลังเข้าพัก', valid.filter(x => x.status === 'in_house').length); metric('Next 7-day arrivals', 'เข้าพัก 7 วันถัดไป', future.length);
        line('Today’s expected movements exclude cancelled and no-show bookings. Historical and future reservations remain in the full register.', 'รายการเข้าออกวันนี้ไม่รวมการยกเลิกและไม่มาเข้าพัก ทะเบียนทั้งหมดเก็บทั้งอดีตและอนาคต');
        line('Recorded reservation deposits total ' + A.money(sum(valid, 'depositAmount')) + ' across the selected register; this is not a reconciled bank balance.','มัดจำที่บันทึกในทะเบียนรวม '+A.money(sum(valid,'depositAmount'))+' ไม่ใช่ยอดธนาคารที่กระทบแล้ว');
        src(t('Reservation register', 'ทะเบียนการจอง'), 'reservations', data);
      }
      go(t('Open reservations', 'เปิดการจอง'));
    } else if (intent === 'rooms') {
      const data = rows('rooms'), occupied = data.filter(x => x.occupancyStatus === 'occupied'), outOfOrder = data.filter(x => x.operationalStatus === 'out_of_order'), ready = data.filter(x => x.occupancyStatus === 'vacant' && x.operationalStatus === 'available' && ['inspected', 'ready'].includes(x.housekeepingStatus)); out.title = t('Room readiness now', 'ความพร้อมห้องปัจจุบัน');
      metric('Room inventory', 'ห้องทั้งหมด', data.length); metric('Occupied now', 'มีผู้เข้าพัก', occupied.length); metric('Vacant and inspected', 'ว่างและตรวจแล้ว', ready.length); metric('Out of order', 'งดใช้งาน', outOfOrder.length);
      line('Occupancy, housekeeping and maintenance are separate states. Current room status is not the same measure as closed-day sold room nights.', 'การเข้าพัก งานแม่บ้าน และงานซ่อมเป็นคนละสถานะ สถานะห้องปัจจุบันต่างจากยอดขายคืนห้องที่ปิดบัญชี'); src(t('Room status register', 'ทะเบียนสถานะห้อง'), 'rooms', data); go(t('Open room board', 'เปิดผังห้อง'));
    } else if (intent === 'energy') {
      const s = A.stats(c.scope, p); out.title = t('Utilities with coverage', 'สาธารณูปโภคและความครอบคลุม');
      metric('Electricity', 'ไฟฟ้า', A.n(s.energy) + ' kWh'); metric('Water', 'น้ำ', A.n(s.water, 1) + ' m³'); metric('Meter cost estimate', 'ประมาณค่ามิเตอร์', A.money(sum(s.energyRows, 'estimatedCost'))); metric('Property-day coverage', 'วันโรงแรมที่มีข้อมูล', s.meterCoverage + ' / ' + s.expectedMeterDays);
      line(s.kwhPerOccupiedRoom == null ? 'No matched occupied-room denominator is available.' : 'Electricity per sold room night: ' + A.n(s.kwhPerOccupiedRoom, 2) + ' kWh using only matching hotel-days.');
      line('Meter costs are estimates, not supplier invoices. Missing readings are not treated as zero.', 'ค่ามิเตอร์เป็นการประมาณ ไม่ใช่ใบแจ้งหนี้ ไม่แทนข้อมูลที่ขาดด้วยศูนย์'); src(t('Meter readings', 'ค่ามิเตอร์'), 'energyDaily', s.energyRows, p); go(t('Open utilities', 'เปิดสาธารณูปโภค'));
    } else if (intent === 'stock') {
      const data = rows('inventory'), low = data.filter(x => Number(x.available) < Number(x.reorderPoint)), outstanding = rows('purchaseOrders').filter(x => !['received', 'cancelled', 'closed'].includes(x.status)); out.title = t('Stock and purchasing', 'สต็อกและการจัดซื้อ');
      metric('Stock items', 'รายการสต็อก', data.length); metric('Below reorder point', 'ต่ำกว่าจุดสั่งซื้อ', low.length); metric('Stock value', 'มูลค่าสต็อก', A.money(sum(data, x => (Number(x.onHand) || 0) * (Number(x.unitCost) || 0))));
      low.slice(0, 4).forEach(x => line(name(x) + ': ' + A.n(x.available) + ' ' + (x.unit || '') + ' available · reorder at ' + A.n(x.reorderPoint) + '.'));
      if (!c.person || c.executive || c.person.departmentCode === 'purchasing') line(outstanding.length + ' outstanding purchase orders.');
      src(t('Inventory counts', 'จำนวนสต็อก'), 'inventory', low.length ? low : data); go(t('Open stock register', 'เปิดทะเบียนสต็อก'));
    } else if (intent === 'schedule') {
      const today = A.today(), data = rows('roster').filter(x => x.date >= today && x.date <= day(today, 6)), own = c.person ? data.filter(x => x.personId === c.personId) : data, current = own.filter(x => x.date === today); out.title = t('Published shift coverage', 'กะที่ประกาศ');
      metric('Published shifts', 'กะที่ประกาศ', data.filter(x => x.status === 'published').length); metric('People scheduled', 'คนมีตาราง', new Set(data.filter(x => x.status === 'published').map(x => x.personId)).size);
      if (c.person) current.forEach(x => line('Today: ' + (x.status === 'published' && x.startsAt && x.endsAt ? A.time(x.startsAt) + '–' + A.time(x.endsAt) : x.status.replace(/_/g, ' '))));
      if (c.person && !current.length) line('No published shift is recorded for you today.', 'ไม่มีกะที่ประกาศสำหรับคุณวันนี้');
      line('Shift plans and observed attendance are separate. A planned shift is not proof of attendance.', 'ตารางกะและการลงเวลาจริงเป็นคนละรายการ ตารางกะไม่ใช่หลักฐานมาทำงาน'); src(t('Next seven days of roster', 'ตารางกะ 7 วัน'), 'roster', data, { start: today, end: day(today, 6) }); go(t('Open schedule', 'เปิดตารางงาน'));
    } else if (intent === 'people') {
      const data = rows('people'); out.title = t('People and reporting lines', 'บุคลากรและสายบังคับบัญชา');
      if (c.person) { const pos = A.row('positions', c.person.positionId || c.person.primaryPositionId), manager = A.person(A.row('positions', pos?.reportsToPositionId)?.personId) || A.person(c.person.managerId); line(A.personName(c.personId) + ' · ' + (A.lang() === 'th' ? c.person.roleTh || c.person.role : c.person.role)); line(manager ? t('Reports to ', 'รายงานต่อ ') + A.personName(manager.id) + ' · ' + manager.role : t('This role leads the group.', 'บทบาทนี้เป็นผู้นำกลุ่ม')); metric('Reporting branch', 'ทีมในสายบังคับบัญชา', c.reportIds.length); }
      else { metric('People in scope', 'บุคลากรในขอบเขต', data.length); metric('Departments', 'แผนก', new Set(data.map(x => x.departmentCode)).size); line('People are counted once by their home record. Shared support allocations do not add duplicate people.', 'นับบุคลากรหนึ่งครั้งตามทะเบียนต้นสังกัด การจัดสรรส่วนกลางไม่เพิ่มจำนวนคนซ้ำ'); }
      src(t('People register', 'ทะเบียนบุคลากร'), 'people', data); go(t('Open organization chart', 'เปิดผังองค์กร'));
    } else if (intent === 'quality') {
      const inspections = rows('inspectionRecords'), inspectionState = x => A.v5Operations?.inspectionState(x) || 'pending';
      const data = rows('qualityObservations').filter(x => x.observationDate >= p.start && x.observationDate <= A.today()), assessed = sum(data, 'assessedCheckpoints'), passed = sum(data, 'passedCheckpoints'), pending = rows('tasks').filter(x => A.taskStatus(x) === 'review'); out.title = t('Reviewed work quality', 'คุณภาพงานที่ตรวจแล้ว');
      metric('Reviewed observations', 'รายการที่ตรวจ', data.length); metric('Checkpoint pass rate', 'อัตราผ่านจุดตรวจ', assessed ? A.pct(passed / assessed * 100) : '—'); metric('Awaiting task review', 'งานรอตรวจ', pending.length);
      line(passed + ' of ' + assessed + ' recorded checkpoints passed. This aggregates observations; compare people only within the same role and rubric.');
      line('Task completion and quality acceptance are separate. Missing comparable evidence is not a zero score.', 'การทำงานเสร็จและการตรวจผ่านเป็นคนละขั้นตอน หลักฐานที่เปรียบเทียบไม่ได้ไม่ใช่คะแนนศูนย์');
      line(inspections.length + ' inspection records: ' + inspections.filter(x => inspectionState(x) === 'accepted').length + ' accepted · ' + inspections.filter(x => inspectionState(x) === 'review').length + ' awaiting review · ' + inspections.filter(x => inspectionState(x) === 'rework').length + ' need correction.');
      if(inspections.length) src(t('Inspection register','ทะเบียนการตรวจ'), 'inspectionRecords', inspections);
      src(t('Reviewed observations', 'ผลตรวจ'), 'qualityObservations', data, { start: p.start, end: A.today() }); if (pending.length) src(t('Tasks awaiting review', 'งานรอตรวจ'), 'tasks', pending); go(t('Open inspections', 'เปิดการตรวจ'));
    } else if (intent === 'coordination') {
      const cases = rows('coordinationCases'), traces = rows('reservationTraces'), caseState = x => A.v5Operations?.caseState(x) || 'open', tasks = rows('tasks').filter(active).filter(x => x.coordinationCaseId || x.caseId || x.traceId || /handover|blogger|group arrival|influencer|wedding/i.test(x.title || '')); out.title = t('Department coordination', 'การประสานงานระหว่างแผนก');
      metric('Active cases', 'เรื่องที่เปิด', cases.filter(x => caseState(x) !== 'accepted').length); metric('Department traces', 'งานติดตามแผนก', traces.filter(x => x.status !== 'completed').length); metric('Linked active work', 'งานประสานที่เปิด', tasks.length);
      cases.slice(0, 3).forEach(x => line(x.title + ' · ' + caseState(x) + ' · ' + A.personName(x.coordinatorId)));
      line('Case state follows the linked task decisions. A case is accepted only after every department task has independent acceptance.', 'สถานะเรื่องมาจากงานที่เชื่อมโยง เรื่องตรวจรับเมื่อทุกงานแผนกผ่านผู้ตรวจอิสระแล้ว');
      if(cases.length) src(t('Coordination cases','เรื่องประสานงาน'),'coordinationCases',cases);
      if(traces.length) src(t('Reservation handovers','งานติดตามการจอง'),'reservationTraces',traces);
      if(tasks.length) src(t('Linked work items', 'รายการงานเชื่อมโยง'), 'tasks', tasks); go(t('Open coordination', 'เปิดการประสานงาน'));
    } else if (intent === 'engineering' || intent === 'security' || intent === 'it' || intent === 'events') {
      const conf = { engineering: ['Engineering work', 'งานวิศวกรรม', 'assets', 'engineering'], security: ['Security and camera records', 'งานรักษาความปลอดภัยและกล้อง', 'cameras', 'security'], it: ['IT service records', 'ข้อมูลบริการไอที', 'systems', 'it'], events: ['Events', 'อีเวนต์', 'events', 'guest'] }[intent], data = rows(conf[2]), tasks = rows('tasks').filter(x => active(x) && x.departmentCode === conf[3]); out.title = t(conf[0], conf[1]); metric('Register records', 'รายการทะเบียน', data.length); metric('Active work', 'งานที่เปิด', tasks.length); tasks.sort(A.taskSort).slice(0, 4).forEach(x => line(x.title + ' · ' + A.personName(x.assigneeId)));
      if (intent === 'security') line('Sources are configured recordings or labelled demonstrations. No live computer-vision detector is connected.', 'แหล่งภาพเป็นวิดีโอที่ตั้งค่าหรือการสาธิตที่ระบุชัด ยังไม่เชื่อมต่อการตรวจจับภาพสด');
      if (intent === 'it') line('System connection statuses describe the fictional register, not successful live integrations.', 'สถานะการเชื่อมต่ออธิบายทะเบียนสมมติ ไม่ได้ยืนยันการเชื่อมต่อระบบจริง');
      src(t('Source register', 'ทะเบียนต้นทาง'), conf[2], data); if (tasks.length) src(t('Assigned work', 'งานมอบหมาย'), 'tasks', tasks); go(t('Open department', 'เปิดแผนก'));
    } else if (intent === 'tasks') {
      const data = rows('tasks'), open = data.filter(active), today = A.today(), overdue = open.filter(x => String(x.dueAt || x.dueDate || '').slice(0, 10) < today && (x.dueAt || x.dueDate)); out.title = t(c.person ? 'Your work priorities' : 'Work priorities', c.person ? 'งานสำคัญของคุณ' : 'งานสำคัญ');
      metric('Active work', 'งานที่เปิด', open.length); metric('Awaiting review', 'รอตรวจ', open.filter(x => A.taskStatus(x) === 'review').length); metric('Blocked', 'ติดขัด', open.filter(x => A.taskStatus(x) === 'blocked').length); metric('Past due date', 'พ้นวันกำหนด', overdue.length);
      const selected = open.sort(A.taskSort).slice(0, 5); selected.forEach(x => line(x.title + ' · ' + A.personName(x.assigneeId) + ' · ' + t('due ', 'กำหนด ') + A.date(x.dueAt || x.dueDate))); if (!selected.length) line('No open tasks in this scope.', 'ไม่มีงานที่เปิดในขอบเขตนี้'); src(t('Active task register', 'ทะเบียนงานที่เปิด'), 'tasks', open); go(t(c.person ? 'Open my work' : 'Open work board', c.person ? 'เปิดงานของฉัน' : 'เปิดกระดานงาน'));
    } else {
      out.title = t('Record search', 'ค้นหารายการ');
      const terms = q.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(x => x.length > 2 && !['the', 'what', 'show', 'tell', 'and', 'are', 'how', 'about', 'with', 'please', 'find'].includes(x));
      const groups = [['tasks', 'tasks'], ['people', 'people'], ['menuItems', 'food'], ['leads', 'sales'], ['guestFeedback', 'reviews'], ['inventory', 'stock']];
      const matches = groups.flatMap(([collection, permission]) => permitted(c, permission) ? rows(collection).map(x => ({ record: x, collection, label: name(x), score: terms.filter(term => [name(x), x.role, x.description].join(' ').toLowerCase().includes(term)).length })) : []).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);
      if (matches.length) { matches.forEach(x => { line(x.label); src(x.label, x.collection, [x.record]); }); }
      else line('I could not match this to a supported record question. Try “arrivals today”, “sales pipeline”, “followers”, “guest sentiment”, “best-selling dishes” or “my tasks”.', 'ไม่พบคำถามที่ตรงกับข้อมูล ลองถาม “เข้าพักวันนี้” “โอกาสขาย” “ผู้ติดตาม” “รีวิว” “อาหารขายดี” หรือ “งานของฉัน”');
    }
    return out;
  }
  A.v5Answer = answer;
  function key(c) { return (c.personId || 'owner') + '|' + c.scope; }
  function conversations() { return A.saved.v5AIConversations || (A.saved.v5AIConversations = {}); }
  const current = () => context();
  function historyFor(c) { return conversations()[key(c)] || []; }
  function routeAction(intent, c) {
    if (!permitted(c, intent)) return;
    if (c.person) { const tab = ({ tasks: 'work', schedule: 'schedule', people: 'org', quality: 'inspections', coordination: 'coordination', reservations: 'reservations' })[intent] || 'operations'; A.navigate(c.scope, 'staff', '', { staff: c.personId, tab }); }
    else { const r = routeFor[intent] || ['home', '', {}]; A.navigate(c.scope, r[0], r[1], r[2]); }
  }
  function sourceHTML(s) {
    return `<div class="v5-ai-evidence"><strong>${e(s.label)}</strong><span>${s.count} ${t('records','รายการ')}${s.start ? ' · ' + e(s.start) + (s.end && s.end !== s.start ? ' – ' + e(s.end) : '') : ''}</span><div>${s.ids.slice(0, 3).map(id => `<button class="v5-ai-source-link" data-action="v5-ai-record" data-collection="${e(s.collection)}" data-id="${e(id)}">${e(id)}</button>`).join('')}</div></div>`;
  }
  function answerHTML(a) {
    return `<article class="v5-ai-answer"><h2>${e(a.title)}</h2><div class="v5-ai-answer-meta">${e(A.scopeName(a.scope))} · ${['finance','followers','marketing','reviews','compare','energy'].includes(a.intent) ? e(a.period.start)+' – '+e(a.period.end) : t('Snapshot ','ข้อมูล ณ ')+e(a.asOf)} · ${t('Calculated ','คำนวณ ')}${A.time(a.computedAt)}</div>${a.metrics.length ? `<dl class="v5-ai-metrics">${a.metrics.map(x => `<div><dt>${e(x.label)}</dt><dd>${e(x.value)}</dd></div>`).join('')}</dl>` : ''}${a.lines.map(x => `<p>${e(x)}</p>`).join('')}${a.actions.length ? `<div class="v5-ai-actions">${a.actions.map(x => A.button(x.label, 'v5-ai-go', { attrs: `data-intent="${e(x.intent)}"` })).join('')}</div>` : ''}${a.sources.length ? `<details class="v5-ai-sources"><summary>${t('Source records','ข้อมูลต้นทาง')} · ${a.sources.reduce((n, x) => n + x.count, 0)}</summary>${a.sources.map(sourceHTML).join('')}</details>` : ''}</article>`;
  }
  const ownerPrompts = [['What needs attention today?', 'วันนี้มีงานสำคัญอะไร?'], ['Arrivals and departures today', 'เข้าพักและออกวันนี้'], ['Last 30 days revenue', 'รายได้ย้อนหลัง 30 วัน'], ['Follower counts by channel', 'ผู้ติดตามตามช่องทาง'], ['Sales pipeline', 'โอกาสขาย'], ['Guest reviews and sentiment', 'รีวิวและความคิดเห็นแขก'], ['Best-selling dishes', 'อาหารขายดี'], ['Work quality and inspections', 'คุณภาพงานและการตรวจ']];
  const staffPrompts = [['My tasks today', 'งานของฉันวันนี้'], ['My shift schedule', 'ตารางกะของฉัน'], ['Who is my reporting manager?', 'ผู้บังคับบัญชาของฉันคือใคร?'], ['My work quality', 'คุณภาพงานของฉัน']];
  A.v5AssistantView = input => {
    const c = context(input), history = historyFor(c), prompts = c.person ? staffPrompts : ownerPrompts;
    return `<section class="v5-assistant" data-ai-scope="${e(c.scope)}" data-ai-person="${e(c.personId || '')}"><header class="v5-ai-heading"><div><span class="eyebrow">ORBIT AI</span><h1>${t('Ask your workspace','ถามพื้นที่ทำงาน')}</h1><p>${e(A.scopeName(c.scope))}${c.person ? ' · ' + e(A.personName(c.personId)) : ''}</p></div>${history.length ? A.button(t('Clear conversation','ล้างการสนทนา'), 'v5-ai-clear') : ''}</header><div class="v5-ai-context"><span>${t('Record-based demo assistant','ผู้ช่วยข้อมูลสาธิต')}</span><small>${t('Snapshot','ข้อมูล ณ')} ${e(A.today())} · ${t('includes saved local edits','รวมการแก้ไขในเครื่อง')}</small></div><div class="v5-ai-thread" role="log" aria-live="polite" aria-relevant="additions">${history.length ? history.map(item => `<div class="v5-ai-question"><span>${e(item.question)}</span><small>${t('Asked','ถามเมื่อ')} ${A.time(item.at)}</small></div>${answerHTML(item.answer)}`).join('') : `<div class="v5-ai-welcome"><h2>${t('What do you need to know?','ต้องการทราบอะไร?')}</h2><p>${t('Ask a question, then open the source records behind the answer.','ถามคำถามแล้วเปิดรายการต้นทางที่ใช้ตอบ')}</p><div class="v5-ai-prompts">${prompts.slice(0, c.person ? 4 : 6).map(([en, th]) => `<button data-action="v5-ai-prompt" data-question="${e(t(en, th))}">${e(t(en, th))}</button>`).join('')}</div></div>`}</div><form id="v5-ai-form" class="v5-ai-composer"><label class="sr-only" for="v5-ai-question">${t('Your question','คำถามของคุณ')}</label><input id="v5-ai-question" name="question" maxlength="500" required autocomplete="off" placeholder="${t('Ask about these records…','ถามเกี่ยวกับข้อมูล…')}"><button type="submit" class="btn primary">${t('Ask','ถาม')}</button></form><p class="v5-ai-footnote">${t('Local answers · no live model connected · answers never change your records automatically.','คำตอบในเครื่อง · ยังไม่เชื่อมต่อโมเดลสด · ไม่แก้ไขข้อมูลอัตโนมัติ')}</p>${history.length ? `<details class="v5-ai-explore"><summary>${t('Question ideas','ตัวอย่างคำถาม')}</summary><div class="v5-ai-prompts">${prompts.map(([en, th]) => `<button data-action="v5-ai-prompt" data-question="${e(t(en, th))}">${e(t(en, th))}</button>`).join('')}</div></details>` : ''}</section>`;
  };
  A.centralAssistant = () => A.v5AssistantView({ scope: A.ui.route?.scope });
  function ask(question) {
    const q = String(question || '').trim().slice(0, 500), c = current(); if (!q || c.invalidPerson) return;
    const data = conversations(), k = key(c), previous = data[k];
    data[k] = [...historyFor(c), { question: q, answer: (A.v6Answer?.(q, c) || answer(q, c)), at: A.now() }].slice(-12);
    const keys = Object.keys(data); while (keys.length > 30) delete data[keys.shift()];
    if (!A.persist()) { if (previous) data[k] = previous; else delete data[k]; return; }
    A.render(); requestAnimationFrame(() => { const thread = document.querySelector('.v5-ai-thread'); if (thread) thread.scrollTop = thread.scrollHeight; document.getElementById('v5-ai-question')?.focus({ preventScroll: true }); });
  }
  H['v5-ai-prompt'] = node => { ask(node.dataset.question); return true; };
  H['v5-ai-clear'] = () => { delete conversations()[key(current())]; A.persist(); A.render(); return true; };
  H['v5-ai-go'] = node => { routeAction(node.dataset.intent, current()); return true; };
  const collectionIntent = { reservationTraces:'coordination', coordinationCases:'coordination', inspectionRecords:'quality', tasks: 'tasks', people: 'people', roster: 'schedule', attendance: 'schedule', qualityObservations: 'quality', revenueDaily: 'finance', sharedOverheadDaily: 'finance', socialMetrics: 'marketing', followerSnapshots: 'followers', leads: 'sales', guestFeedback: 'reviews', menuItems: 'food', reservations: 'reservations', rooms: 'rooms', energyDaily: 'energy', inventory: 'stock', assets: 'engineering', cameras: 'security', systems: 'it', events: 'events' };
  const recordFields = { reservationTraces:['title','detail','reservationId','dueAt','status','assigneeId','reviewerId'],coordinationCases:['title','brief','coordinatorId','dueAt','template'],inspectionRecords:['title','template','location','dueAt','assigneeId','reviewerId'], tasks: ['title','description','status','priority','dueAt','assigneeId','reviewerId'], people: ['name','role','employeeCode','departmentCode','status'], roster: ['date','status','personId','startsAt','endsAt'], qualityObservations: ['personId','observationDate','rubricId','passedCheckpoints','assessedCheckpoints','reviewerId','observationNote'], revenueDaily: ['date','totalRevenue','totalOperatingCost','operatingSurplus','roomRevenue','availableRoomNights','soldRoomNights'], sharedOverheadDaily: ['date','payroll','office','systems','total'], socialMetrics: ['date','channel','spend','impressions','clicks','bookingEvents','attribution'], followerSnapshots: ['date','channel','followers'], leads: ['name','stage','estimatedValue','probability','ownerId','followUpAt','nextAction'], guestFeedback: ['date','source','rating','title','comment','topic','status'], menuItems: ['name','category','price','salesYesterday','availability'], reservations: ['guestAlias','arrivalDate','departureDate','status','channel','roomNumber','depositAmount'], rooms: ['number','occupancyStatus','housekeepingStatus','operationalStatus'], energyDaily: ['date','electricityKwh','waterM3','estimatedCost','costBasis'], inventory: ['name','available','reorderPoint','unit','unitCost'], assets: ['name','location','condition','status'], cameras: ['name','location','status'], systems: ['name','status','description'], events: ['name','title','date','status','attendees','venue'] };
  H['v5-ai-record'] = node => {
    const c = current(), collection = node.dataset.collection, intent = collectionIntent[collection], row = intent && permitted(c, intent) && allowedRows(c, collection).find(x => x.id === node.dataset.id);
    if (!row) { A.toast(t('This record is outside the current selection.','รายการนี้อยู่นอกขอบเขตปัจจุบัน'), 'error'); return true; }
    const fields = recordFields[collection] || [];
    if(collection==='coordinationCases') { row.status = A.v5Operations.caseState(row); if(!fields.includes('status')) fields.push('status'); }
    if(collection==='inspectionRecords') { row.status = A.v5Operations.inspectionState(row); if(!fields.includes('status')) fields.push('status'); }
    A.dialog(t('Source record','รายการต้นทาง'), `<div class="v5-ai-record"><p class="caption">${e(A.scopeName(row.propertyId || c.scope))} · ${e(collection)} · ${e(row.id)}</p><h2>${e(name(row))}</h2><dl>${fields.filter(k => row[k] != null).map(k => `<div><dt>${e(A.fieldLabel ? A.fieldLabel(k) : k.replace(/([A-Z])/g,' $1'))}</dt><dd>${e(k.endsWith('Id') && ['personId','ownerId','assigneeId','reviewerId','coordinatorId'].includes(k) ? A.personName(row[k]) : Array.isArray(row[k]) ? row[k].join(', ') : String(row[k]))}</dd></div>`).join('')}</dl><p class="caption">${t('Demonstration record','รายการสาธิต')} · ${e(row.sourceId || 'Local workspace entry')}</p></div>`, A.button(t('Open related workspace','เปิดพื้นที่ที่เกี่ยวข้อง'), 'v5-ai-go', { attrs: `data-intent="${e(intent)}"`, kind:'primary' }), { type:'v5-ai-source', size:'wide' }); return true;
  };
  H['open-central'] = () => { const c = current(); if (c.person) A.navigate(c.scope, 'staff', '', { staff:c.personId, tab:'assistant' }); else A.navigate(c.scope, 'assistant'); return true; };
  H['assistant'] = H['open-central'];
  document.addEventListener('submit', event => { if (event.target.id === 'v5-ai-form') { event.preventDefault(); ask(new FormData(event.target).get('question')); } });
  A.v5InstallAI = () => { A.assistant = H['open-central']; A.answerAssistant = k => { const q = ({ tasks:'What needs attention today?', energy:'Electricity and water', finance:'Last 30 days revenue', people:'People and reporting lines' })[k] || document.getElementById('assistant-query')?.value || ''; H['open-central'](); if(q) ask(q); }; };
})();
