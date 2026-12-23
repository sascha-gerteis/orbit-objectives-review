/* ORBIT financial planning. All sample figures are explicitly separated from posted actuals. */
(function () {
  'use strict';
  const A = window.Orbit, e = A.e, t = A.t, H = A.actionHandlers || (A.actionHandlers = {});
  const R = v => { const n = Math.round((Number(v) + Number.EPSILON) * 100) / 100; return n === 0 ? 0 : n; };
  const sum = (xs, key) => R(xs.reduce((s, x) => s + Number(typeof key === 'function' ? key(x) : x[key] || 0), 0));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const addDays = (iso, days) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
  const closedDate = () => A.seed.lastClosedDate || A.today();
  const money = v => Math.abs(Number(v)) >= 1e9 ? '฿' + A.n(Number(v) / 1e9, 2) + 'bn' : A.money(v, true), fullMoney = v => '฿' + A.n(R(v), 2);
  const periodName = iso => A.date(iso, { month: 'short', year: 'numeric' });
  const scenarios = {
    conservative: { name: ['Conservative', 'ระมัดระวัง'], occupancyChange: -5, adrGrowth: -2, ancillaryGrowth: 0, eventGrowth: -10, payrollGrowth: 3, costInflation: 5 },
    base: { name: ['Base case', 'กรณีฐาน'], occupancyChange: 2, adrGrowth: 3, ancillaryGrowth: 2, eventGrowth: 3, payrollGrowth: 3, costInflation: 3 },
    optimistic: { name: ['Optimistic', 'เติบโตดี'], occupancyChange: 6, adrGrowth: 6, ancillaryGrowth: 4, eventGrowth: 10, payrollGrowth: 4, costInflation: 3 }
  };
  const driverFields = [
    ['occupancyChange', 'Occupancy change', 'เปลี่ยนอัตราเข้าพัก', 'percentage points', 'จุดเปอร์เซ็นต์', -50, 50, 0.5],
    ['adrGrowth', 'Average room rate', 'ราคาห้องเฉลี่ย', '% change', '% เปลี่ยนแปลง', -80, 100, 0.5],
    ['ancillaryGrowth', 'F&B and other spend per occupied room', 'อาหารและรายได้อื่นต่อห้องที่เข้าพัก', '% change', '% เปลี่ยนแปลง', -80, 100, 0.5],
    ['eventGrowth', 'Event revenue', 'รายได้อีเวนต์', '% change', '% เปลี่ยนแปลง', -100, 150, 0.5],
    ['payrollGrowth', 'Payroll', 'ค่าแรง', '% change', '% เปลี่ยนแปลง', -50, 100, 0.5],
    ['costInflation', 'Non-payroll cost inflation', 'ต้นทุนอื่นนอกจากค่าแรง', '% change', '% เปลี่ยนแปลง', -50, 100, 0.5]
  ];
  const sections = [
    ['overview', 'Overview', 'ภาพรวม'], ['forecast', 'Projections', 'ประมาณการ'], ['cash', 'Cash flow', 'กระแสเงินสด'],
    ['budget', 'Budgets', 'งบประมาณ'], ['actuals', 'Profit & loss', 'กำไรขาดทุน'], ['balance', 'Balance sheet', 'งบดุล'],
    ['invoices', 'Payables & receivables', 'เจ้าหนี้และลูกหนี้'], ['capital', 'Capital plans', 'แผนลงทุน'], ['checks', 'Reconciliation', 'กระทบยอด']
  ];
  const sectionAliases = { planning: 'overview', today: 'overview', forecasts: 'forecast', projections: 'forecast', forecast: 'forecast', cashflow: 'cash', cash: 'cash', budgets: 'budget', budget: 'budget', pnl: 'actuals', actuals: 'actuals', balance: 'balance', invoices: 'invoices', receivables: 'invoices', payables: 'invoices', capex: 'capital', capital: 'capital', reconciliation: 'checks', reconciliationChecks: 'checks' };
  const revenueKeys = ['roomRevenue', 'foodRevenue', 'eventRevenue', 'otherRevenue'];
  const propertyCostKeys = ['payrollCost', 'foodCost', 'utilitiesAccrual', 'otherOperatingCost'];
  const monthlyKeys = [...revenueKeys, ...propertyCostKeys, 'sharedOverhead', 'sharedPayroll', 'totalRevenue', 'totalCost', 'operatingProfit', 'soldRoomNights', 'availableRoomNights'];
  const forecastStart = () => { const d = new Date(closedDate() + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1, 1); return d.toISOString().slice(0, 10); };
  const propertyIds = scope => A.properties().filter(p => scope === 'group' || p.id === scope).map(p => p.id);
  const history = scope => A.scoped('revenueDaily', scope).filter(r => r.date <= closedDate() && r.date >= addDays(closedDate(), -364));

  function defaults(scope) {
    const s = A.stats(scope, 30), rooms = A.properties().filter(p => scope === 'group' || p.id === scope).reduce((n, p) => n + p.roomCount, 0);
    return {
      openingCash: R(s.cost / 2), openingReceivables: R(s.revenue * 0.15), openingPayables: R(s.cost * 0.2),
      openingInventory: sum(A.scoped('inventory', scope), x => Number(x.onHand || 0) * Number(x.unitCost || 0)),
      openingFixedAssets: rooms * 600000, openingDebt: rooms * 180000,
      cashCollectionPct: 85, collectionLagDays: 21, paymentLagDays: 14, creditCostPct: 75,
      minimumCash: R(s.cost * 0.25), includeCapex: true
    };
  }
  function state(scope) {
    const saved = A.saved.preferences.financePlanningV10?.[scope] || {};
    return { scenario: scenarios[saved.scenario] ? saved.scenario : 'base', scenarios: saved.scenarios || {}, opening: { ...defaults(scope), ...(saved.opening || {}) }, budgets: saved.budgets || {}, history: saved.history || [] };
  }
  function assumptions(scope, scenario) {
    const s = state(scope), name = scenarios[scenario] ? scenario : s.scenario;
    return { ...scenarios[name], ...(s.scenarios[name] || {}), name: scenarios[name].name };
  }
  function save(scope, patch, description) {
    const before = A.saved.preferences.financePlanningV10;
    const current = state(scope);
    A.saved.preferences.financePlanningV10 = { ...(before || {}), [scope]: { ...current, ...patch, history: [{ at: A.now(), description }, ...current.history].slice(0, 20) } };
    if (A.persist() === false) { A.saved.preferences.financePlanningV10 = before; return false; }
    return true;
  }
  function calculate(scope, scenario = 'base', override) {
    const a = override || assumptions(scope, scenario), input = history(scope), ids = propertyIds(scope), start = new Date(forecastStart() + 'T12:00:00Z');
    if (!input.length || !ids.length) return { scope, scenario, assumptions: a, months: [], totals: {}, coverage: [], missing: true };
    const allOverhead = scope === 'group' ? A.get('sharedOverheadDaily').filter(r => r.date <= closedDate() && r.date >= addDays(closedDate(), -364)) : [];
    const months = [], coverage = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date(start); date.setUTCMonth(start.getUTCMonth() + i, 1);
      const month = date.toISOString().slice(0, 7), monthIndex = date.getUTCMonth() + 1, days = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
      const result = { month, start: month + '-01', days, sourceDays: 0, properties: [] };
      monthlyKeys.forEach(k => { result[k] = 0; });
      for (const id of ids) {
        const p = A.prop(id), own = input.filter(x => x.propertyId === id), seasonal = own.filter(x => Number(x.date.slice(5, 7)) === monthIndex), source = seasonal.length ? seasonal : own;
        const sourceDays = new Set(source.map(x => x.date)).size;
        if (!sourceDays) { coverage.push({ propertyId: id, month, status: 'missing' }); continue; }
        if (!seasonal.length) coverage.push({ propertyId: id, month, status: 'annual_average' });
        const available = sum(source, 'availableRoomNights'), sold = sum(source, 'soldRoomNights');
        const historicOccupancy = available > 0 ? sold / available : 0;
        const occupancy = clamp(historicOccupancy + Number(a.occupancyChange || 0) / 100, 0, 1);
        const availableRoomNights = Number(p.roomCount || 0) * days, soldRoomNights = Math.round(availableRoomNights * occupancy);
        const adr = sold > 0 ? sum(source, 'roomRevenue') / sold : 0;
        const sourceRevenue = sum(source, 'totalRevenue');
        const row = { propertyId: id, month, sourceDays, availableRoomNights, soldRoomNights,
          roomRevenue: R(soldRoomNights * adr * (1 + Number(a.adrGrowth || 0) / 100)),
          foodRevenue: R((sold ? sum(source, 'foodRevenue') / sold * soldRoomNights : sum(source, 'foodRevenue') / sourceDays * days) * (1 + Number(a.ancillaryGrowth || 0) / 100)),
          otherRevenue: R((sold ? sum(source, 'otherRevenue') / sold * soldRoomNights : sum(source, 'otherRevenue') / sourceDays * days) * (1 + Number(a.ancillaryGrowth || 0) / 100)),
          eventRevenue: R(sum(source, 'eventRevenue') / sourceDays * days * (1 + Number(a.eventGrowth || 0) / 100))
        };
        row.totalRevenue = sum(revenueKeys, k => row[k]);
        const inflation = 1 + Number(a.costInflation || 0) / 100, volume = historicOccupancy > 0 ? (soldRoomNights / Math.max(1, availableRoomNights)) / historicOccupancy : 1;
        const revenueScale = sourceRevenue > 0 ? row.totalRevenue / (sourceRevenue / sourceDays * days) : 1;
        row.payrollCost = R(sum(source, 'payrollCost') / sourceDays * days * (1 + Number(a.payrollGrowth || 0) / 100));
        row.foodCost = R((sum(source, 'foodRevenue') > 0 ? row.foodRevenue * sum(source, 'foodCost') / sum(source, 'foodRevenue') : sum(source, 'foodCost') / sourceDays * days) * inflation);
        row.utilitiesAccrual = R(sum(source, 'utilitiesAccrual') / sourceDays * days * (0.65 + 0.35 * volume) * inflation);
        row.otherOperatingCost = R(sum(source, 'otherOperatingCost') / sourceDays * days * (0.4 + 0.6 * revenueScale) * inflation);
        row.totalCost = sum(propertyCostKeys, k => row[k]);
        row.operatingProfit = R(row.totalRevenue - row.totalCost);
        row.occupancy = availableRoomNights ? soldRoomNights / availableRoomNights * 100 : 0;
        result.properties.push(row); result.sourceDays = Math.max(result.sourceDays, sourceDays);
        [...revenueKeys, ...propertyCostKeys, 'totalRevenue', 'totalCost', 'operatingProfit', 'soldRoomNights', 'availableRoomNights'].forEach(k => { result[k] = R(result[k] + row[k]); });
      }
      if (scope === 'group') {
        const seasonal = allOverhead.filter(x => Number(x.date.slice(5, 7)) === monthIndex), oh = seasonal.length ? seasonal : allOverhead, count = new Set(oh.map(x => x.date)).size;
        result.sharedPayroll = count ? R(sum(oh, 'payroll') / count * days * (1 + Number(a.payrollGrowth || 0) / 100)) : 0;
        const other = count ? R((sum(oh, 'total') - sum(oh, 'payroll')) / count * days * (1 + Number(a.costInflation || 0) / 100)) : 0;
        result.sharedOverhead = R(result.sharedPayroll + other);
        result.totalCost = R(result.totalCost + result.sharedOverhead);
        result.operatingProfit = R(result.totalRevenue - result.totalCost);
      }
      result.occupancy = result.availableRoomNights ? result.soldRoomNights / result.availableRoomNights * 100 : 0;
      result.adr = result.soldRoomNights ? result.roomRevenue / result.soldRoomNights : 0;
      months.push(result);
    }
    return { scope, scenario, assumptions: a, months, totals: Object.fromEntries(monthlyKeys.map(k => [k, sum(months, k)])), coverage, missing: false };
  }
  function baseline(scope) {
    return calculate(scope, 'baseline', { occupancyChange: 0, adrGrowth: 0, ancillaryGrowth: 0, eventGrowth: 0, payrollGrowth: 0, costInflation: 0 });
  }
  function budget(scope) {
    const original = baseline(scope), saved = state(scope).budgets;
    const months = original.months.map(m => {
      const edit = saved[m.month] || {}, revenue = edit.revenue ?? m.totalRevenue, cost = edit.cost ?? m.totalCost;
      return { month: m.month, start: m.start, totalRevenue: R(revenue), totalCost: R(cost), operatingProfit: R(revenue - cost), edited: !!saved[m.month] };
    });
    return { months, totals: { totalRevenue: sum(months, 'totalRevenue'), totalCost: sum(months, 'totalCost'), operatingProfit: sum(months, 'operatingProfit') } };
  }
  function capital(scope) {
    return A.scoped('projects', scope).map(p => ({ ...p, remaining: R(Math.max(0, Number(p.budget || 0) - Number(p.spent || 0))), date: String(p.dueAt || '').slice(0, 10) }));
  }
  function cashFlow(scope, scenario = state(scope).scenario, openingOverride, forecastOverride) {
    const projection = forecastOverride || calculate(scope, scenario), opening = { ...state(scope).opening, ...(openingOverride || {}) }, start = forecastStart();
    const capex = opening.includeCapex ? capital(scope) : [];
    const lagIn = Number(opening.collectionLagDays), lagOut = Number(opening.paymentLagDays), cashShare = Number(opening.cashCollectionPct) / 100, creditShare = Number(opening.creditCostPct) / 100;
    const receipts = [], payments = [], days = [], daysToRun = 91;
    const cents = v => Math.round(Number(v) * 100);
    // Allocate integer cents rather than accumulating sub-cent daily amounts.
    const portion = (total, count, index) => Math.floor(total / count) + (index < total % count ? 1 : 0);
    for (let i = 0; i < daysToRun + Math.max(lagIn, lagOut) + 1; i++) { receipts[i] = 0; payments[i] = 0; }
    // Opening balances are explicit planning assumptions, not bank balances inferred from till cash.
    for (let i = 0; i < Math.max(1, lagIn); i++) receipts[i] += portion(cents(opening.openingReceivables), Math.max(1, lagIn), i);
    for (let i = 0; i < Math.max(1, lagOut); i++) payments[i] += portion(cents(opening.openingPayables), Math.max(1, lagOut), i);
    let cash = cents(opening.openingCash), ar = cents(opening.openingReceivables), ap = cents(opening.openingPayables);
    for (let i = 0; i < daysToRun; i++) {
      const date = addDays(start, i), m = projection.months.find(x => x.month === date.slice(0, 7));
      if (!m) continue;
      const dayIndex = Number(date.slice(8, 10)) - 1;
      const revenue = portion(cents(m.totalRevenue), m.days, dayIndex), cost = portion(cents(m.totalCost), m.days, dayIndex), payroll = portion(cents(m.payrollCost + m.sharedPayroll), m.days, dayIndex);
      const newCredit = Math.round(Math.max(0, cost - payroll) * creditShare), immediate = Math.round(revenue * cashShare);
      receipts[i] += immediate; receipts[i + lagIn] += revenue - immediate;
      payments[i] += cost - newCredit; payments[i + lagOut] += newCredit;
      const received = receipts[i], paid = payments[i], capitalPayment = capex.filter(p => p.date === date).reduce((n, p) => n + cents(p.remaining), 0), openingCash = cash;
      cash += received - paid - capitalPayment; ar += revenue - received; ap += cost - paid;
      days.push({ date, revenue: revenue / 100, cost: cost / 100, receipts: received / 100, operatingPayments: paid / 100, capitalPayments: capitalPayment / 100, openingCash: openingCash / 100, closingCash: cash / 100, receivables: ar / 100, payables: ap / 100 });
    }
    const weeks = [];
    for (let i = 0; i < 13; i++) {
      const part = days.slice(i * 7, i * 7 + 7); if (!part.length) continue;
      weeks.push({ week: i + 1, start: part[0].date, end: part.at(-1).date, openingCash: R(part[0].openingCash), receipts: sum(part, 'receipts'), operatingPayments: sum(part, 'operatingPayments'), capitalPayments: sum(part, 'capitalPayments'), closingCash: R(part.at(-1).closingCash), revenue: sum(part, 'revenue'), cost: sum(part, 'cost'), receivables: R(part.at(-1).receivables), payables: R(part.at(-1).payables) });
    }
    const totalRevenue = sum(days, 'revenue'), totalCost = sum(days, 'cost'), totalReceipts = sum(days, 'receipts'), totalPayments = sum(days, 'operatingPayments'), totalCapital = sum(days, 'capitalPayments');
    return { scope, scenario, start, end: addDays(start, 90), opening, weeks, days, totals: { revenue: totalRevenue, cost: totalCost, receipts: totalReceipts, operatingPayments: totalPayments, capitalPayments: totalCapital, operatingProfit: R(totalRevenue - totalCost), closingCash: cash / 100, receivables: ar / 100, payables: ap / 100 }, minimum: days.length ? R(Math.min(Number(opening.openingCash), ...days.map(d => d.closingCash))) : Number(opening.openingCash) };
  }
  function position(scope, cf) {
    const c = cf || cashFlow(scope), o = c.opening;
    const openingAssets = R(Number(o.openingCash) + Number(o.openingReceivables) + Number(o.openingInventory) + Number(o.openingFixedAssets));
    const openingLiabilities = R(Number(o.openingPayables) + Number(o.openingDebt));
    const closingAssets = R(c.totals.closingCash + c.totals.receivables + Number(o.openingInventory) + Number(o.openingFixedAssets) + c.totals.capitalPayments);
    const closingLiabilities = R(c.totals.payables + Number(o.openingDebt)), openingEquity = R(openingAssets - openingLiabilities), closingEquity = R(openingEquity + c.totals.operatingProfit);
    return { openingAssets, openingLiabilities, openingEquity, closingAssets, closingLiabilities, closingEquity, difference: R(closingAssets - closingLiabilities - closingEquity) };
  }
  function checks(scope) {
    const s = A.stats(scope, 30), days = new Set(s.dates), ledger = A.scoped('ledger', scope).filter(x => days.has(x.date) && x.status === 'posted');
    const revenue = sum(ledger.filter(x => x.type === 'revenue'), 'amount'), expenses = sum(ledger.filter(x => x.type === 'expense'), 'amount');
    const model = calculate(scope, state(scope).scenario), cf = cashFlow(scope, model.scenario, undefined, model), balance = position(scope, cf);
    return [
      { id: 'revenue', name: t('Posted revenue agrees to operating close', 'รายได้บันทึกตรงกับยอดปิดดำเนินงาน'), difference: R(revenue - s.revenue), explanation: t('Same property scope and same 30 closed dates.', 'ใช้โรงแรมและ 30 วันปิดบัญชีเดียวกัน') },
      { id: 'cost', name: t('Posted expenses agree to operating close', 'ค่าใช้จ่ายบันทึกตรงกับยอดปิดดำเนินงาน'), difference: R(expenses - s.cost), explanation: t('Portfolio includes central overhead once. Property results exclude it.', 'ระดับกลุ่มรวมค่าใช้จ่ายส่วนกลางครั้งเดียว ระดับโรงแรมไม่รวม') },
      { id: 'forecast', name: t('Projected profit equals revenue less costs', 'กำไรประมาณการเท่ากับรายได้หักต้นทุน'), difference: R(model.totals.totalRevenue - model.totals.totalCost - model.totals.operatingProfit), explanation: t('Monthly and annual values use the same calculation.', 'ยอดรายเดือนและรายปีใช้การคำนวณเดียวกัน') },
      { id: 'cash', name: t('Cash movement reconciles', 'การเคลื่อนไหวเงินสดกระทบยอดได้'), difference: R(Number(cf.opening.openingCash) + cf.totals.receipts - cf.totals.operatingPayments - cf.totals.capitalPayments - cf.totals.closingCash), explanation: t('Opening cash + receipts − operating payments − capital spending.', 'เงินต้นงวด + รับเงิน − จ่ายดำเนินงาน − เงินลงทุน') },
      { id: 'balance', name: t('Planning balance sheet balances', 'งบดุลวางแผนสมดุล'), difference: balance.difference, explanation: t('Assets equal liabilities plus equity, using the stated assumptions.', 'สินทรัพย์เท่ากับหนี้สินบวกส่วนทุน ตามสมมติฐานที่ระบุ') }
    ];
  }

  const btn = (label, action, attrs = '', primary = false) => A.button(label, action, { kind: primary ? 'primary' : 'secondary', attrs });
  const navBtn = (section, label, scope) => btn(label, 'fp-nav', `data-section="${e(section)}" data-scope="${e(scope)}"`);
  const panel = (title, body, note = '', actions = '', cls = '') => `<section class="fp-panel ${cls}"><header><div><h2>${e(title)}</h2>${note ? `<p>${e(note)}</p>` : ''}</div>${actions}</header>${body}</section>`;
  const stat = (label, value, note, kind = '') => `<div class="fp-stat ${kind}"><span>${e(label)}</span><strong>${e(value)}</strong><small>${e(note)}</small></div>`;
  const annualTotals = f => `<section class="fp-annual-totals" aria-label="${t('Projected annual totals', 'ยอดประมาณการรายปี')}"><div><span>${t('12-month revenue', 'รายได้ 12 เดือน')}</span><strong>${money(f.totals.totalRevenue)}</strong></div><div><span>${t('Operating costs', 'ต้นทุนดำเนินงาน')}</span><strong>${money(f.totals.totalCost)}</strong></div><div class="fp-annual-profit"><span>${t('Operating profit', 'กำไรดำเนินงาน')}</span><strong>${money(f.totals.operatingProfit)}</strong></div></section>`;
  const tag = (label, kind = '') => `<span class="fp-tag ${kind}">${e(label)}</span>`;
  const note = (text, kind = '') => `<p class="fp-note ${kind}">${A.icon('info')}<span>${e(text)}</span></p>`;
  const scenarioName = id => t(...(scenarios[id]?.name || ['Base case', 'กรณีฐาน']));
  const sectionName = id => { const s = sections.find(x => x[0] === id) || sections[0]; return t(s[1], s[2]); };
  function table(headers, rows, caption) {
    return `<div class="fp-table-wrap" tabindex="0" role="region" aria-label="${e(caption)}"><table class="fp-table"><caption>${e(caption)}</caption><thead><tr>${headers.map(h => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((v, i) => i ? `<td>${v}</td>` : `<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function chart(labels, series, title, minimumLine) {
    const W = 900, H = 280, L = 72, Rr = 18, T = 20, B = 40;
    const vals = series.flatMap(s => s.values).concat(minimumLine == null ? [] : [minimumLine]), low = Math.min(0, ...vals), high = Math.max(1, ...vals), pad = (high - low) * 0.1, top = high + pad, bottom = low < 0 ? low - pad : 0;
    const X = i => L + i / Math.max(1, labels.length - 1) * (W - L - Rr), Y = v => T + (top - v) / (top - bottom || 1) * (H - T - B);
    const grid = [0, .5, 1].map(f => { const v = bottom + (top - bottom) * f; return `<line x1="${L}" y1="${Y(v)}" x2="${W - Rr}" y2="${Y(v)}" class="fp-grid"/><text x="${L - 10}" y="${Y(v) + 4}" text-anchor="end">${e(money(v))}</text>`; }).join('');
    const lines = series.map((s, index) => {
      const path = s.values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');
      return `${index === series.length - 1 ? `<path d="${path} L${X(labels.length - 1)},${Y(0)} L${X(0)},${Y(0)} Z" class="fp-chart-fill"/>` : ''}<path d="${path}" class="fp-chart-line ${index ? 'forecast' : 'baseline'}" pathLength="1"/>${s.values.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" class="fp-point ${index ? 'forecast' : 'baseline'}"><title>${e(labels[i] + ' · ' + s.name + ': ' + fullMoney(v))}</title></circle>`).join('')}`;
    }).join('');
    return `<div class="fp-chart-legend">${series.map((s, i) => `<span><i class="${i ? 'forecast' : 'baseline'}"></i>${e(s.name)}</span>`).join('')}${minimumLine != null ? `<span><i class="threshold"></i>${t('Minimum cash target', 'เงินสดขั้นต่ำเป้าหมาย')}</span>` : ''}</div><div class="fp-chart-scroll"><svg class="fp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(title)}"><title>${e(title)}</title><desc>${e(labels.map((l, i) => l + ': ' + series.map(s => s.name + ' ' + fullMoney(s.values[i])).join(', ')).join('; '))}</desc>${grid}${minimumLine == null ? '' : `<line x1="${L}" x2="${W - Rr}" y1="${Y(minimumLine)}" y2="${Y(minimumLine)}" class="fp-threshold"/>`}${lines}${labels.map((l, i) => `<text x="${X(i)}" y="${H - 12}" text-anchor="middle">${e(l)}</text>`).join('')}</svg></div>`;
  }
  function controls(scope, selected) {
    return `<div class="fp-controls"><div class="fp-scenarios" role="group" aria-label="${t('Planning scenario', 'สถานการณ์วางแผน')}">${Object.keys(scenarios).map(id => `<button type="button" data-action="fp-scenario" data-scenario="${id}" data-scope="${e(scope)}" aria-pressed="${selected === id}" class="${selected === id ? 'active' : ''}">${e(scenarioName(id))}</button>`).join('')}</div><div class="fp-control-actions">${btn(t('Edit assumptions', 'แก้สมมติฐาน'), 'fp-edit-drivers', `data-scope="${e(scope)}"`)}${btn(t('Export CSV', 'ส่งออก CSV'), 'fp-export', `data-scope="${e(scope)}"`)}</div></div>`;
  }
  function overview(scope, f, b, cf) {
    const s = A.stats(scope, 30), margin = f.totals.totalRevenue ? f.totals.operatingProfit / f.totals.totalRevenue * 100 : 0, delta = R(f.totals.operatingProfit - b.totals.operatingProfit);
    return `<div class="fp-kpis">${stat(t('Revenue · actual', 'รายได้ · จริง'), money(s.revenue), t('Last 30 closed days', '30 วันปิดบัญชีล่าสุด'))}${stat(t('Operating profit · actual', 'กำไรดำเนินงาน · จริง'), money(s.profit), t('Revenue less operating costs', 'รายได้หักต้นทุนดำเนินงาน'))}${stat(t('Revenue · next 12 months', 'รายได้ · 12 เดือนถัดไป'), money(f.totals.totalRevenue), scenarioName(f.scenario), 'projected')}${stat(t('Projected operating profit', 'กำไรดำเนินงานประมาณการ'), money(f.totals.operatingProfit), `${A.n(margin, 1)}% ${t('margin', 'อัตรากำไร')}`, 'projected')}</div><div class="fp-two-col">${panel(t('See where the business is heading', 'มองทิศทางธุรกิจ'), chart(f.months.map(m => A.date(m.start, { month: 'short' })), [{ name: t('Draft budget', 'ร่างงบประมาณ'), values: b.months.map(m => m.totalRevenue) }, { name: scenarioName(f.scenario), values: f.months.map(m => m.totalRevenue) }], t('Monthly revenue projection in THB', 'ประมาณการรายได้รายเดือนเป็นบาท')), t('12-month revenue · THB · sample planning model', 'รายได้ 12 เดือน · บาท · แบบจำลองวางแผน'), navBtn('forecast', t('Open projections', 'เปิดประมาณการ'), scope))}${panel(t('Your next decisions', 'เรื่องที่ควรตัดสินใจ'), `<div class="fp-decision"><span>${t('Profit against draft budget', 'กำไรเทียบร่างงบประมาณ')}</span><strong class="${delta < 0 ? 'fp-negative' : ''}">${delta >= 0 ? '+' : '−'}${money(Math.abs(delta))}</strong><p>${t('Change the assumptions to understand what moves this result.', 'ปรับสมมติฐานเพื่อดูปัจจัยที่เปลี่ยนผลลัพธ์')}</p>${navBtn('budget', t('Review budget', 'ทบทวนงบประมาณ'), scope)}</div><div class="fp-decision"><span>${t('Lowest cash in 13 weeks', 'เงินสดต่ำสุดใน 13 สัปดาห์')}</span><strong class="${cf.minimum < cf.opening.minimumCash ? 'fp-negative' : ''}">${money(cf.minimum)}</strong><p>${cf.minimum < cf.opening.minimumCash ? t('Below your planning minimum. Review payment timing and capital plans.', 'ต่ำกว่าเป้าหมายวางแผน ตรวจเวลาจ่ายเงินและแผนลงทุน') : t('Above your planning minimum in this scenario.', 'สูงกว่าเงินสดขั้นต่ำที่ตั้งไว้ในกรณีนี้')}</p>${navBtn('cash', t('Review cash flow', 'ทบทวนกระแสเงินสด'), scope)}</div>`)} </div>${panel(t('Actuals and plans stay separate', 'แยกผลจริงและแผนชัดเจน'), `<div class="fp-explainer-grid"><div>${tag(t('ACTUAL', 'ผลจริง'))}<h3>${t('Closed operating records', 'ข้อมูลดำเนินงานที่ปิดแล้ว')}</h3><p>${e(A.date(s.dates[0]))} – ${e(A.date(s.dates.at(-1)))}</p><p>${t('Reconciles to the supplied ledger. Supplier invoices are not counted twice.', 'ตรวจยอดกับบัญชีแยกประเภท และไม่บันทึกใบแจ้งหนี้ซ้ำเป็นค่าใช้จ่าย')}</p></div><div>${tag(t('BUDGET', 'งบประมาณ'), 'budget')}<h3>${t('Your editable target', 'เป้าหมายที่แก้ไขได้')}</h3><p>${t('Starts from the historical seasonal pattern. Save monthly revenue and cost targets.', 'เริ่มจากรูปแบบฤดูกาลในข้อมูลเดิม บันทึกเป้าหมายรายได้และต้นทุนแต่ละเดือน')}</p></div><div>${tag(t('PROJECTION', 'ประมาณการ'), 'projected')}<h3>${t('A scenario, with assumptions', 'สถานการณ์พร้อมสมมติฐาน')}</h3><p>${t('Occupancy, room rate, guest spend and costs drive the result. No predicted figure is labeled as actual.', 'อัตราเข้าพัก ราคาห้อง การใช้จ่าย และต้นทุนกำหนดผลลัพธ์ ไม่ใช้ประมาณการแทนผลจริง')}</p></div></div>`)}${note(t('All values use fictional demonstration records. The financial projection begins in the first full month after the supplied close. No live PMS, bank or accounting system is connected.', 'ตัวเลขใช้ข้อมูลสาธิตสมมติ ประมาณการเริ่มเดือนเต็มถัดจากวันปิดบัญชี ไม่มีการเชื่อม PMS ธนาคาร หรือบัญชีจริง'))}`;
  }
  function forecastPage(scope, f, b) {
    const a = f.assumptions;
    const rows = f.months.map((m, i) => [e(periodName(m.start)), fullMoney(m.totalRevenue), fullMoney(m.totalCost), `<strong>${fullMoney(m.operatingProfit)}</strong>`, A.pct(m.occupancy), fullMoney(m.adr), fullMoney(m.operatingProfit - b.months[i].operatingProfit)]);
    rows.push([`<strong>${t('12-month total', 'รวม 12 เดือน')}</strong>`, fullMoney(f.totals.totalRevenue), fullMoney(f.totals.totalCost), `<strong>${fullMoney(f.totals.operatingProfit)}</strong>`, A.pct(f.totals.soldRoomNights / Math.max(1, f.totals.availableRoomNights) * 100), fullMoney(f.totals.roomRevenue / Math.max(1, f.totals.soldRoomNights)), fullMoney(f.totals.operatingProfit - b.totals.operatingProfit)]);
    return `<div class="fp-driver-strip">${driverFields.map(([key, en, th, unitEn, unitTh]) => `<div><span>${e(t(en, th))}</span><strong>${Number(a[key]) > 0 ? '+' : ''}${A.n(a[key], 1)}${key === 'occupancyChange' ? ' pp' : '%'}</strong></div>`).join('')}</div>${panel(t('Revenue and profit, month by month', 'รายได้และกำไรรายเดือน'), chart(f.months.map(m => A.date(m.start, { month: 'short' })), [{ name: t('Draft budget profit', 'กำไรตามร่างงบประมาณ'), values: b.months.map(m => m.operatingProfit) }, { name: t('Projected profit', 'กำไรประมาณการ'), values: f.months.map(m => m.operatingProfit) }], t('Projected monthly operating profit', 'กำไรดำเนินงานประมาณการรายเดือน')), t('Changing a scenario recalculates every month; it never rewrites actuals.', 'เปลี่ยนสถานการณ์เพื่อคำนวณทุกเดือนใหม่ โดยไม่แก้ผลจริง'))}${panel(t('12-month projection', 'ประมาณการ 12 เดือน'), table([t('Month', 'เดือน'), t('Revenue', 'รายได้'), t('Operating costs', 'ต้นทุนดำเนินงาน'), t('Operating profit', 'กำไรดำเนินงาน'), t('Occupancy', 'เข้าพัก'), t('Room rate', 'ราคาห้อง'), t('Profit vs budget', 'กำไรเทียบงบ')], rows, t('Monthly forecast in THB', 'ประมาณการรายเดือนเป็นบาท')))}${panel(t('How this projection is calculated', 'วิธีคำนวณประมาณการ'), `<div class="fp-formula-grid"><div><h3>${t('Room revenue', 'รายได้ห้องพัก')}</h3><p>${t('Available room nights × occupancy × average room rate. Occupancy stays between 0% and 100%.', 'ห้อง-คืนที่มี × อัตราเข้าพัก × ราคาห้องเฉลี่ย อัตราเข้าพักอยู่ระหว่าง 0% ถึง 100%')}</p></div><div><h3>${t('Food, events and other income', 'อาหาร อีเวนต์ และรายได้อื่น')}</h3><p>${t('Food and other income follow occupied room nights and guest spend. Events follow their historical daily run rate.', 'อาหารและรายได้อื่นตามจำนวนห้องที่เข้าพักและการใช้จ่าย อีเวนต์ใช้รายได้เฉลี่ยต่อวันในข้อมูลเดิม')}</p></div><div><h3>${t('Costs and seasonality', 'ต้นทุนและฤดูกาล')}</h3><p>${t('Uses each hotel’s matching month in the supplied year. Utilities are 65% fixed / 35% volume-linked; other costs are 40% fixed / 60% revenue-linked. These splits are planning assumptions.', 'ใช้เดือนเดียวกันของแต่ละโรงแรมในข้อมูลรายปี ค่าสาธารณูปโภคคงที่ 65% ตามปริมาณ 35% ต้นทุนอื่นคงที่ 40% ตามรายได้ 60% สัดส่วนเป็นสมมติฐาน')}</p></div><div><h3>${t('Portfolio and limits', 'ระดับกลุ่มและขอบเขต')}</h3><p>${t('Group overhead is added once. Operating profit excludes tax, interest and depreciation. Capital spending is a cash outflow. Booking and sales pipelines are not added again to this baseline.', 'รวมค่าใช้จ่ายส่วนกลางครั้งเดียว กำไรดำเนินงานไม่รวมภาษี ดอกเบี้ย ค่าเสื่อม เงินลงทุนแสดงในกระแสเงินสด ไม่บวกโอกาสขายและยอดจองซ้ำ')}</p></div></div>`)}${f.coverage.length ? note(t('Some matching months are missing; the supplied annual daily average is used for those months.', 'บางเดือนขาดข้อมูล จึงใช้ค่าเฉลี่ยรายวันจากปีที่มีข้อมูล'), 'warning') : ''}`;
  }
  function cashPage(scope, cf) {
    return `<div class="fp-kpis">${stat(t('Opening cash · assumption', 'เงินต้นงวด · สมมติฐาน'), money(cf.opening.openingCash), A.date(cf.start))}${stat(t('Cash received', 'เงินรับ'), money(cf.totals.receipts), t('Next 13 weeks', '13 สัปดาห์ถัดไป'))}${stat(t('Cash paid', 'เงินจ่าย'), money(cf.totals.operatingPayments + cf.totals.capitalPayments), t('Operations plus planned capital', 'ดำเนินงานและแผนลงทุน'))}${stat(t('Closing cash · projected', 'เงินปลายงวด · ประมาณการ'), money(cf.totals.closingCash), A.date(cf.end), 'projected')}</div>${panel(t('A clear view of cash ahead', 'เห็นเงินสดล่วงหน้าชัดเจน'), chart(cf.weeks.map(w => t('W', 'สัปดาห์ ') + w.week), [{ name: t('Opening cash reference', 'เงินต้นงวดอ้างอิง'), values: cf.weeks.map(() => Number(cf.opening.openingCash)) }, { name: t('Projected closing cash', 'เงินปลายงวดประมาณการ'), values: cf.weeks.map(w => w.closingCash) }], t('13-week cash flow in THB', 'กระแสเงินสด 13 สัปดาห์เป็นบาท'), Number(cf.opening.minimumCash)), `${A.date(cf.start)} – ${A.date(cf.end)} · ${t('Profit and cash are different: collection and payment dates matter.', 'กำไรและเงินสดต่างกัน วันรับและจ่ายมีผล')}`, btn(t('Edit cash assumptions', 'แก้สมมติฐานเงินสด'), 'fp-edit-cash', `data-scope="${e(scope)}"`))}${panel(t('Weekly cash plan', 'แผนเงินสดรายสัปดาห์'), table([t('Week', 'สัปดาห์'), t('Opening', 'ต้นงวด'), t('Receipts', 'รับเงิน'), t('Operating payments', 'จ่ายดำเนินงาน'), t('Capital spending', 'เงินลงทุน'), t('Closing', 'ปลายงวด')], cf.weeks.map(w => [`${A.date(w.start)} – ${A.date(w.end)}`, fullMoney(w.openingCash), fullMoney(w.receipts), fullMoney(w.operatingPayments), fullMoney(w.capitalPayments), `<strong class="${w.closingCash < cf.opening.minimumCash ? 'fp-negative' : ''}">${fullMoney(w.closingCash)}</strong>`]), t('13-week cash-flow projection', 'ประมาณการกระแสเงินสด 13 สัปดาห์')))}${note(t(`${cf.opening.cashCollectionPct}% of projected revenue is collected immediately; the balance after ${cf.opening.collectionLagDays} days. Payroll is paid as incurred; ${cf.opening.creditCostPct}% of other costs is paid after ${cf.opening.paymentLagDays} days. Opening receivables/payables are settled evenly across those periods. Opening balances are illustrative assumptions, not live bank or ledger balances.`, `รับรายได้ ${cf.opening.cashCollectionPct}% ทันที ส่วนที่เหลือหลัง ${cf.opening.collectionLagDays} วัน จ่ายค่าแรงทันที และจ่ายต้นทุนอื่น ${cf.opening.creditCostPct}% หลัง ${cf.opening.paymentLagDays} วัน ยอดลูกหนี้และเจ้าหนี้ต้นงวดกระจายชำระในช่วงนั้น ยอดต้นงวดเป็นสมมติฐาน ไม่ใช่ยอดธนาคารหรือบัญชีจริง`))}`;
  }
  function budgetPage(scope, f, b) {
    const actuals = A.scoped('budgets', scope), rows = b.months.map((m, i) => [e(periodName(m.start)), fullMoney(m.totalRevenue), fullMoney(m.totalCost), fullMoney(m.operatingProfit), fullMoney(f.months[i].operatingProfit), fullMoney(f.months[i].operatingProfit - m.operatingProfit), btn(t('Edit', 'แก้ไข'), 'fp-edit-budget', `data-month="${m.month}" data-scope="${e(scope)}"`)]);
    return `${note(t('This is a draft planning budget, not an approved commitment. Unedited months start from the historical seasonal baseline with no growth. Scenario changes leave this target unchanged.', 'นี่คือร่างงบวางแผน ไม่ใช่การอนุมัติผูกพัน เดือนที่ไม่แก้ใช้ข้อมูลฤดูกาลเดิมโดยไม่มีการเติบโต เปลี่ยนสถานการณ์แล้วเป้าหมายนี้ไม่เปลี่ยน'))}${panel(t('Your monthly targets', 'เป้าหมายรายเดือน'), table([t('Month', 'เดือน'), t('Revenue target', 'เป้ารายได้'), t('Cost budget', 'งบต้นทุน'), t('Profit target', 'เป้ากำไร'), t('Projected profit', 'กำไรคาดการณ์'), t('Variance', 'ผลต่าง'), t('Action', 'ดำเนินการ')], rows, t('Draft annual operating budget in THB', 'ร่างงบดำเนินงานรายปีเป็นบาท')), t('Every target can be edited and is saved on this browser.', 'แก้ไขเป้าหมายแต่ละเดือนได้และบันทึกในเบราว์เซอร์นี้'))}${panel(t('Actual costs against the supplied budget', 'ต้นทุนจริงเทียบงบที่มีในข้อมูล'), table([t('Hotel / category', 'โรงแรม / หมวด'), t('Period', 'ช่วงเวลา'), t('Budget', 'งบ'), t('Actual', 'จริง'), t('Actual − budget', 'จริง − งบ')], actuals.map(x => [`${e(A.scopeName(x.propertyId))}<small>${e(x.name)}</small>`, e(x.period), fullMoney(x.budget), fullMoney(x.actual), `<span class="${x.actual > x.budget ? 'fp-negative' : ''}">${fullMoney(x.actual - x.budget)}</span>`]), t('Supplied same-period cost comparison', 'เปรียบเทียบต้นทุนในช่วงเดียวกันตามข้อมูล')), t('These historical budget records cover their stated period; they are not the forward annual budget.', 'งบย้อนหลังเหล่านี้ใช้ช่วงเวลาที่ระบุ แยกจากงบรายปีล่วงหน้า'))}`;
  }
  function actualPage(scope) {
    const selected = [30, 90, 365].includes(Number(A.ui.route?.q.financeDays)) ? Number(A.ui.route.q.financeDays) : 30, s = A.stats(scope, selected);
    const fields = [
      [t('Room revenue', 'รายได้ห้องพัก'), s.roomsRevenue], [t('Food & beverage revenue', 'รายได้อาหารและเครื่องดื่ม'), sum(s.rows, 'foodRevenue')], [t('Event revenue', 'รายได้อีเวนต์'), sum(s.rows, 'eventRevenue')], [t('Other revenue', 'รายได้อื่น'), sum(s.rows, 'otherRevenue')],
      [t('TOTAL REVENUE', 'รายได้รวม'), s.revenue, true], [t('Property payroll', 'ค่าแรงโรงแรม'), sum(s.rows, 'payrollCost')], [t('Food cost', 'ต้นทุนอาหาร'), sum(s.rows, 'foodCost')], [t('Utilities accrued', 'ค่าสาธารณูปโภคค้างจ่าย'), sum(s.rows, 'utilitiesAccrual')], [t('Other operating costs', 'ค่าใช้จ่ายดำเนินงานอื่น'), sum(s.rows, 'otherOperatingCost')],
      ...(scope === 'group' ? [[t('Shared group overhead', 'ค่าใช้จ่ายส่วนกลาง'), s.sharedOverhead]] : []), [t('TOTAL OPERATING COST', 'ต้นทุนดำเนินงานรวม'), s.cost, true], [t('OPERATING PROFIT', 'กำไรดำเนินงาน'), s.profit, true]
    ];
    return `<div class="fp-controls"><div class="fp-scenarios" role="group" aria-label="${t('Actual reporting period', 'ช่วงรายงานผลจริง')}">${[30, 90, 365].map(d => `<button type="button" class="${d === selected ? 'active' : ''}" aria-pressed="${d === selected}" data-action="fp-actual-days" data-days="${d}">${d} ${t('closed days', 'วันปิดบัญชี')}</button>`).join('')}</div>${btn(t('Ledger & source records', 'บัญชีแยกประเภทและต้นทาง'), 'fp-open-ledger', `data-scope="${e(scope)}"`)}</div>${panel(t('Operating profit & loss', 'กำไรขาดทุนดำเนินงาน'), `<div class="fp-statement">${fields.map(([label, value, total]) => `<div class="${total ? 'total' : ''}"><span>${e(label)}</span><strong>${fullMoney(value)}</strong></div>`).join('')}</div>`, `${A.date(s.dates[0])} – ${A.date(s.dates.at(-1))} · ${s.dates.length} ${t('closed days · THB', 'วันปิดบัญชี · บาท')}`, tag(t('ACTUAL · DEMO RECORDS', 'ผลจริง · ข้อมูลสาธิต')))}${note(t('This is an operating statement based on the supplied closes. It excludes tax, interest, depreciation and capital expenditure. Utility invoices remain separate review records because the daily closes already include utility accruals.', 'งบดำเนินงานนี้อ้างอิงยอดปิดที่มี ไม่รวมภาษี ดอกเบี้ย ค่าเสื่อมและเงินลงทุน ใบแจ้งหนี้สาธารณูปโภคเป็นรายการตรวจสอบแยก เพราะยอดปิดรวมค่าใช้จ่ายค้างจ่ายแล้ว'))}`;
  }
  function balancePage(scope, cf) {
    const p = position(scope, cf), o = cf.opening;
    const rows = [
      [t('Cash', 'เงินสด'), o.openingCash, cf.totals.closingCash], [t('Receivables', 'ลูกหนี้'), o.openingReceivables, cf.totals.receivables], [t('Inventory (held constant)', 'สต็อก (คงที่ตามสมมติฐาน)'), o.openingInventory, o.openingInventory], [t('Net fixed assets', 'สินทรัพย์ถาวรสุทธิ'), o.openingFixedAssets, Number(o.openingFixedAssets) + cf.totals.capitalPayments], [t('TOTAL ASSETS', 'สินทรัพย์รวม'), p.openingAssets, p.closingAssets, true],
      [t('Payables', 'เจ้าหนี้'), o.openingPayables, cf.totals.payables], [t('Debt (held constant)', 'หนี้เงินกู้ (คงที่ตามสมมติฐาน)'), o.openingDebt, o.openingDebt], [t('TOTAL LIABILITIES', 'หนี้สินรวม'), p.openingLiabilities, p.closingLiabilities, true], [t('Equity', 'ส่วนทุน'), p.openingEquity, p.closingEquity], [t('LIABILITIES + EQUITY', 'หนี้สิน + ส่วนทุน'), p.openingLiabilities + p.openingEquity, p.closingLiabilities + p.closingEquity, true]
    ];
    return `${note(t('This is an illustrative planning balance sheet, not an imported or audited statement. Opening equity is the balancing amount. Closing equity adds projected operating profit; no tax, interest, depreciation, borrowing or debt repayment is modeled.', 'นี่คืองบดุลจำลองเพื่อวางแผน ไม่ใช่งบนำเข้าหรือสอบบัญชี ส่วนทุนต้นงวดคือยอดดุล ส่วนทุนปลายงวดบวกกำไรดำเนินงานคาดการณ์ แบบจำลองไม่รวมภาษี ดอกเบี้ย ค่าเสื่อม การกู้หรือชำระเงินกู้'))}${panel(t('Financial position under this scenario', 'ฐานะการเงินตามสถานการณ์นี้'), table([t('Balance', 'รายการ'), t('Opening assumption', 'สมมติฐานต้นงวด') + ' · ' + A.date(cf.start), t('Projected closing', 'ประมาณการปลายงวด') + ' · ' + A.date(cf.end)], rows.map(([name, open, close, total]) => [total ? `<strong>${e(name)}</strong>` : e(name), fullMoney(open), total ? `<strong>${fullMoney(close)}</strong>` : fullMoney(close)]), t('Planning balance sheet in THB', 'งบดุลวางแผนเป็นบาท')), t('Uses the same 13-week cash model and capital plan.', 'ใช้แบบจำลองเงินสด 13 สัปดาห์และแผนลงทุนชุดเดียวกัน'), btn(t('Edit opening balances', 'แก้ยอดต้นงวด'), 'fp-edit-cash', `data-scope="${e(scope)}"`))}<div class="fp-check-banner ${Math.abs(p.difference) > .05 ? 'warning' : ''}">${A.icon(Math.abs(p.difference) > .05 ? 'alert' : 'check')}<span>${t('Assets − liabilities − equity', 'สินทรัพย์ − หนี้สิน − ส่วนทุน')}</span><strong>${fullMoney(p.difference)}</strong></div>`;
  }
  function receivableBalances(scope) {
    const reservations = A.scoped('reservations', scope).filter(x => !['cancelled', 'no_show'].includes(x.status));
    return reservations.map(x => {
      const balance = A.frontOffice?.balance?.(x), gross = Number(balance?.charges ?? balance?.total ?? x.totalRoomValue ?? 0), paid = Number(balance?.paid ?? x.depositAmount ?? 0), due = Number(balance?.balance ?? balance?.due ?? Math.max(0, gross - paid));
      return { row: x, gross, paid, due: Math.max(0, due) };
    }).filter(x => x.due > 0).sort((a, b) => String(a.row.departureDate).localeCompare(String(b.row.departureDate)));
  }
  function invoicePage(scope) {
    const invoices = A.scoped('invoices', scope), outstanding = invoices.filter(x => !['paid', 'cancelled', 'void'].includes(x.status)), receivables = receivableBalances(scope);
    const pastDue = outstanding.filter(x => x.dueDate < A.today());
    const buckets = [[t('Overdue', 'เลยกำหนด'), outstanding.filter(x => x.dueDate < A.today())], [t('Next 7 days', '7 วันถัดไป'), outstanding.filter(x => x.dueDate >= A.today() && x.dueDate <= addDays(A.today(), 7))], [t('Later', 'ภายหลัง'), outstanding.filter(x => !x.dueDate || x.dueDate > addDays(A.today(), 7))]];
    return `<div class="fp-kpis">${stat(t('Supplier invoices', 'ใบแจ้งหนี้ผู้ขาย'), money(sum(outstanding, x => x.amount ?? x.total)), outstanding.length + ' ' + t('unpaid / unposted review records', 'รายการรอจ่าย / รอลงบัญชี'))}${stat(t('Past due', 'เลยกำหนด'), money(sum(pastDue, x => x.amount ?? x.total)), pastDue.length + ' ' + t('records', 'รายการ'))}${stat(t('Guest balances to settle', 'ยอดแขกรอชำระ'), money(sum(receivables, 'due')), t('Reservation charges less recorded payments', 'ค่าจองหักเงินรับที่บันทึก'))}${stat(t('Planning receivables', 'ลูกหนี้เพื่อวางแผน'), money(state(scope).opening.openingReceivables), t('Explicit cash-model assumption', 'สมมติฐานแบบจำลองเงินสด'))}</div>${panel(t('Supplier payment review', 'ตรวจสอบการจ่ายผู้ขาย'), `<div class="fp-three-col">${buckets.map(([name, rows]) => stat(name, money(sum(rows, x => x.amount ?? x.total)), rows.length + ' ' + t('invoices', 'ใบ'))).join('')}</div>` + table([t('Invoice', 'ใบแจ้งหนี้'), t('Due', 'ครบกำหนด'), t('Amount', 'ยอด'), t('Review status', 'สถานะตรวจ'), t('Action', 'ดำเนินการ')], invoices.map(x => [e(x.number || x.id) + `<small>${e(A.scopeName(x.propertyId))}</small>`, e(A.date(x.dueDate)), fullMoney(x.amount ?? x.total), e(A.statusLabel(x.status)), A.button(t('Open record', 'เปิดข้อมูล'), 'record', { id: x.id, attrs: 'data-collection="invoices"' })]), t('Supplier invoice register', 'ทะเบียนใบแจ้งหนี้ผู้ขาย')), t('Review status is separate from posting or payment. These invoices are not added again to operating costs.', 'สถานะตรวจแยกจากลงบัญชีหรือจ่ายเงิน ไม่บวกใบแจ้งหนี้ซ้ำในต้นทุนดำเนินงาน'))}${panel(t('Guest balances to follow up', 'ยอดแขกที่ควรติดตาม'), table([t('Reservation', 'การจอง'), t('Settlement date', 'วันชำระ'), t('Recorded paid', 'เงินรับที่บันทึก'), t('Balance', 'คงค้าง'), t('Action', 'ดำเนินการ')], receivables.slice(0, 25).map(({ row: x, paid, due }) => [e(x.guestAlias || x.guestName || x.id) + `<small>${e(A.scopeName(x.propertyId))}</small>`, e(A.date(x.departureDate)), fullMoney(paid), fullMoney(due), A.button(t('Open stay', 'เปิดการพัก'), 'record', { id: x.id, attrs: 'data-collection="reservations"' })]), t('First 25 guest balances ordered by departure date', '25 ยอดแขกแรกเรียงวันออก')), `${receivables.length} ${t('open balances. Reservation balances are not a complete trade-receivables ledger or an opening bank balance.', 'ยอดคงค้าง ยอดจองไม่ใช่บัญชีลูกหนี้การค้าครบถ้วนหรือยอดธนาคารต้นงวด')}`)}`;
  }
  function capitalPage(scope) {
    const rows = capital(scope), included = state(scope).opening.includeCapex;
    return `<div class="fp-kpis">${stat(t('Project budgets', 'งบโครงการ'), money(sum(rows, 'budget')), t('Supplied capital project register', 'ทะเบียนโครงการลงทุนที่มี'))}${stat(t('Spent to date', 'ใช้แล้ว'), money(sum(rows, 'spent')), t('Existing project record', 'จากข้อมูลโครงการ'))}${stat(t('Remaining plan', 'แผนคงเหลือ'), money(sum(rows, 'remaining')), t('Budget less spent', 'งบหักใช้แล้ว'))}${stat(t('Cash forecast treatment', 'การใช้ในแผนเงินสด'), included ? t('Included', 'รวม') : t('Excluded', 'ไม่รวม'), t('Remaining plan on each due date', 'แผนคงเหลือตามกำหนดโครงการ'))}</div>${panel(t('Capital plans and cash impact', 'แผนลงทุนและผลต่อเงินสด'), table([t('Project', 'โครงการ'), t('Budget', 'งบ'), t('Spent', 'ใช้แล้ว'), t('Remaining', 'คงเหลือ'), t('Planned payment', 'วันจ่ายตามแผน'), t('Action', 'ดำเนินการ')], rows.map(x => [e(x.name) + `<small>${e(A.scopeName(x.propertyId))}</small>`, fullMoney(x.budget), fullMoney(x.spent), fullMoney(x.remaining), e(A.date(x.date)), A.button(t('Open project', 'เปิดโครงการ'), 'record', { id: x.id, attrs: 'data-collection="projects"' })]), t('Capital project plans', 'แผนโครงการลงทุน')), t('The demo cash model pays the remaining budget on the recorded due date. Review the schedule before treating it as a commitment.', 'แบบจำลองจ่ายงบคงเหลือในวันกำหนดโครงการ ต้องตรวจตารางก่อนถือเป็นภาระผูกพัน'), btn(included ? t('Exclude from cash scenario', 'ไม่นับในกรณีเงินสดนี้') : t('Include in cash scenario', 'นับในกรณีเงินสดนี้'), 'fp-toggle-capex', `data-scope="${e(scope)}"`))}${note(t('Capital expenditure reduces cash and increases fixed assets in this model. It is not deducted again from operating profit. No depreciation or investment return is asserted.', 'เงินลงทุนลดเงินสดและเพิ่มสินทรัพย์ถาวรในแบบจำลอง ไม่หักจากกำไรดำเนินงานซ้ำ และไม่สมมติค่าเสื่อมหรือผลตอบแทนลงทุน'))}`;
  }
  function checksPage(scope) {
    const c = checks(scope), cash = A.scoped('cashReconciliations', scope), log = state(scope).history;
    return `${panel(t('Check the numbers behind the story', 'ตรวจตัวเลขเบื้องหลังผลลัพธ์'), `<div class="fp-check-list">${c.map(x => `<div><span class="fp-check-icon ${Math.abs(x.difference) > .05 ? 'warning' : ''}">${A.icon(Math.abs(x.difference) > .05 ? 'alert' : 'check')}</span><span><strong>${e(x.name)}</strong><small>${e(x.explanation)}</small></span><b>${fullMoney(x.difference)}</b></div>`).join('')}</div>`, t('These checks compare the selected data. A non-zero difference stays visible.', 'ตรวจเทียบข้อมูลที่เลือก แสดงผลต่างที่ไม่เป็นศูนย์เสมอ'))}${panel(t('Cash-control exceptions still need a person', 'ผลต่างเงินสดที่ยังต้องตรวจ'), table([t('Property / date', 'โรงแรม / วันที่'), t('Expected cash', 'เงินที่ควรมี'), t('Counted cash', 'เงินที่นับได้'), t('Difference', 'ผลต่าง'), t('Action', 'ดำเนินการ')], cash.map(x => [e(A.scopeName(x.propertyId)) + `<small>${e(A.date(x.date))}</small>`, fullMoney(x.expectedCash), fullMoney(x.countedCash), `<span class="${x.variance ? 'fp-negative' : ''}">${fullMoney(x.variance)}</span>`, A.button(t('Review', 'ตรวจสอบ'), 'record', { id: x.id, attrs: 'data-collection="cashReconciliations"' })]), t('Till cash-control records', 'ข้อมูลควบคุมเงินสดหน้าร้าน')), t('Till counts are control records. They are not the opening bank balance used in the cash forecast.', 'การนับเงินหน้าร้านเป็นข้อมูลควบคุม ไม่ใช่ยอดธนาคารต้นงวดในแผนเงินสด'))}${panel(t('Planning changes', 'ประวัติแก้แผน'), log.length ? `<ol class="fp-history">${log.map(x => `<li><span>${e(x.description)}</span><time>${e(A.date(x.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</time></li>`).join('')}</ol>` : `<p class="fp-empty">${t('No planning edits saved yet. Scenario and assumption changes appear here.', 'ยังไม่มีการแก้แผนที่บันทึก การเปลี่ยนสถานการณ์และสมมติฐานจะแสดงที่นี่')}</p>`, t('Saved in this browser together with the demonstration workspace.', 'บันทึกในเบราว์เซอร์นี้พร้อมพื้นที่ทำงานสาธิต'))}`;
  }
  A.financePlanningPage = (scope = A.ui.route?.scope || 'group', requestedSection) => {
    const requested = requestedSection || A.ui.route?.q.finance || sectionAliases[A.ui.route?.q.tab] || 'overview', section = sections.some(x => x[0] === requested) ? requested : 'overview';
    const current = state(scope), f = calculate(scope, current.scenario), b = budget(scope), cf = cashFlow(scope, current.scenario, undefined, f);
    if (f.missing) return A.empty(t('No closed financial data for this scope', 'ไม่มีข้อมูลการเงินปิดบัญชีในขอบเขตนี้'), t('Choose a hotel with supplied records before creating a projection.', 'เลือกโรงแรมที่มีข้อมูลก่อนสร้างประมาณการ'), 'report');
    const content = ({ overview: () => overview(scope, f, b, cf), forecast: () => forecastPage(scope, f, b), cash: () => cashPage(scope, cf), budget: () => budgetPage(scope, f, b), actuals: () => actualPage(scope), balance: () => balancePage(scope, cf), invoices: () => invoicePage(scope), capital: () => capitalPage(scope), checks: () => checksPage(scope) })[section]();
    return `<div class="fp-page" data-fp-scope="${e(scope)}" data-fp-section="${section}"><header class="fp-heading"><div><span class="fp-eyebrow">${t('FINANCE & PLANNING', 'การเงินและวางแผน')}</span><h1>${e(sectionName(section))}</h1><p>${e(A.scopeName(scope))} · ${['actuals', 'invoices', 'checks'].includes(section) ? t('Supplied operating records', 'ข้อมูลดำเนินงานที่มี') : e(periodName(f.months[0].start)) + ' – ' + e(periodName(f.months.at(-1).start))}</p></div><div class="fp-control-actions">${['actuals', 'invoices', 'checks'].includes(section) ? btn(t('Export CSV', 'ส่งออก CSV'), 'fp-export', `data-scope="${e(scope)}"`) : ''}${btn(t('How the numbers work', 'วิธีอ่านตัวเลข'), 'fp-help', `data-scope="${e(scope)}"`)}</div></header>${section === 'forecast' ? annualTotals(f) : ''}<nav class="fp-nav" aria-label="${t('Finance sections', 'หัวข้อการเงิน')}">${sections.map(([id, en, th]) => `<button type="button" data-action="fp-nav" data-scope="${e(scope)}" data-section="${id}" class="${id === section ? 'active' : ''}" ${id === section ? 'aria-current="page"' : ''}>${e(t(en, th))}</button>`).join('')}</nav>${['actuals', 'invoices', 'checks'].includes(section) ? '' : controls(scope, current.scenario)}${content}<p class="fp-footnote">${t('Planning scenario · THB · Source records are fictional · Changes save on this browser', 'สถานการณ์วางแผน · บาท · ข้อมูลต้นทางเป็นข้อมูลสมมติ · การแก้บันทึกในเบราว์เซอร์นี้')}</p></div>`;
  };
  A.financePlanningSummary = (scope = A.ui.route?.scope || 'group') => {
    const f = calculate(scope, state(scope).scenario), cf = cashFlow(scope, f.scenario, undefined, f);
    if (f.missing) return '';
    return `<div class="fp-summary"><div>${tag(t('LOOKING AHEAD', 'มองล่วงหน้า'), 'projected')}<h2>${t('Your financial outlook', 'แนวโน้มการเงิน')}</h2><p>${e(scenarioName(f.scenario))} · ${e(periodName(f.months[0].start))} – ${e(periodName(f.months.at(-1).start))}</p></div><div><span>${t('Projected revenue', 'รายได้ประมาณการ')}</span><strong>${money(f.totals.totalRevenue)}</strong></div><div><span>${t('Projected operating profit', 'กำไรดำเนินงานประมาณการ')}</span><strong>${money(f.totals.operatingProfit)}</strong></div><div><span>${t('Lowest cash · 13 weeks', 'เงินสดต่ำสุด · 13 สัปดาห์')}</span><strong>${money(cf.minimum)}</strong></div>${btn(t('Open projections', 'เปิดประมาณการ'), 'fp-open', `data-scope="${e(scope)}"`, true)}</div>`;
  };
  function currentScope(node) { return node?.dataset?.scope || document.querySelector('[data-fp-scope]')?.dataset.fpScope || A.ui.route?.scope || 'group'; }
  function navigate(section, scope) {
    const r = A.ui.route;
    if (r?.page === 'staff') A.navigate(r.scope, r.page, r.sub, { ...r.q, tab: 'operations', register: 'financePlanning', finance: section });
    else A.navigate(scope || r?.scope, 'departments', 'finance', { ...r?.q, tab: 'planning', finance: section });
  }
  H['fp-nav'] = node => { navigate(node.dataset.section || 'overview', currentScope(node)); return true; };
  H['fp-open'] = node => { navigate('forecast', currentScope(node)); return true; };
  H['fp-open-ledger'] = node => { const r = A.ui.route, scope = currentScope(node); if (r.page === 'staff') A.navigate(r.scope, 'staff', '', { ...r.q, tab: 'operations', register: 'ledger', finance: '' }); else A.navigate(scope, 'departments', 'finance', { tab: 'ledger' }); return true; };
  H['fp-actual-days'] = node => { A.filter('financeDays', node.dataset.days); return true; };
  H['fp-scenario'] = node => {
    const scope = currentScope(node), id = node.dataset.scenario;
    if (!scenarios[id]) return true;
    if (save(scope, { scenario: id }, 'Scenario: ' + scenarios[id].name[0])) { A.render(); A.toast(t('Scenario updated. Actuals and budget targets are unchanged.', 'อัปเดตสถานการณ์แล้ว ผลจริงและเป้างบไม่เปลี่ยน')); } return true;
  };
  const inputField = (key, label, value, unit, min, max, step = 1) => `<label class="fp-field"><span>${e(label)}</span><div><input type="number" name="${e(key)}" value="${e(value)}" min="${min}" max="${max}" step="${step}" required inputmode="decimal">${unit ? `<small>${e(unit)}</small>` : ''}</div></label>`;
  H['fp-edit-drivers'] = node => {
    const scope = currentScope(node), s = state(scope), a = assumptions(scope, s.scenario);
    A.dialog(t('Edit projection assumptions', 'แก้สมมติฐานประมาณการ'), `<form id="fp-driver-form" data-scope="${e(scope)}" data-scenario="${s.scenario}" class="fp-form" onsubmit="return false"><p>${e(scenarioName(s.scenario))} · ${e(A.scopeName(scope))}</p><p>${t('Changes apply to this scenario and property scope. Values are relative to the supplied historical seasonal baseline.', 'การแก้ใช้กับสถานการณ์และขอบเขตโรงแรมนี้ โดยเปรียบเทียบกับข้อมูลฤดูกาลเดิม')}</p><div class="fp-form-grid">${driverFields.map(([k, en, th, u, uth, min, max, step]) => inputField(k, t(en, th), a[k], t(u, uth), min, max, step)).join('')}</div><div class="form-error" id="fp-driver-error" role="alert"></div></form>`, btn(t('Cancel', 'ยกเลิก'), 'close-overlay') + btn(t('Update projections', 'อัปเดตประมาณการ'), 'fp-save-drivers', '', true), { type: 'finance-assumptions' }); return true;
  };
  H['fp-save-drivers'] = () => {
    const form = document.getElementById('fp-driver-form'); if (!form) return true;
    if (!form.reportValidity()) return true;
    const fd = new FormData(form), values = {};
    for (const [key, , , , , min, max] of driverFields) { const n = Number(fd.get(key)); if (!String(fd.get(key)).trim() || !Number.isFinite(n) || n < min || n > max) { document.getElementById('fp-driver-error').textContent = t('Check every assumption and its allowed range.', 'ตรวจสมมติฐานทุกช่องและช่วงที่กำหนด'); return true; } values[key] = n; }
    const scope = form.dataset.scope, scenario = form.dataset.scenario, current = state(scope);
    if (save(scope, { scenarios: { ...current.scenarios, [scenario]: values } }, 'Updated ' + scenario + ' operating assumptions')) { A.closeOverlay(); A.render(); A.toast(t('Assumptions saved. Projections recalculated.', 'บันทึกสมมติฐานและคำนวณประมาณการใหม่แล้ว')); } return true;
  };
  const cashFields = [
    ['openingCash', 'Opening cash', 'เงินสดต้นงวด', 'THB', 0, 1000000000000], ['openingReceivables', 'Opening receivables', 'ลูกหนี้ต้นงวด', 'THB', 0, 1000000000000], ['openingPayables', 'Opening payables', 'เจ้าหนี้ต้นงวด', 'THB', 0, 1000000000000], ['minimumCash', 'Minimum cash target', 'เงินสดขั้นต่ำเป้าหมาย', 'THB', 0, 1000000000000],
    ['cashCollectionPct', 'Revenue collected immediately', 'รายได้ที่รับเงินทันที', '%', 0, 100], ['collectionLagDays', 'Remaining revenue collected after', 'รายได้ที่เหลือรับหลัง', 'days', 0, 90], ['creditCostPct', 'Non-payroll costs paid on credit', 'ต้นทุนอื่นที่ใช้เครดิต', '%', 0, 100], ['paymentLagDays', 'Credit costs paid after', 'ต้นทุนเครดิตจ่ายหลัง', 'days', 0, 90],
    ['openingInventory', 'Opening inventory', 'สต็อกต้นงวด', 'THB', 0, 1000000000000], ['openingFixedAssets', 'Opening net fixed assets', 'สินทรัพย์ถาวรสุทธิต้นงวด', 'THB', 0, 1000000000000], ['openingDebt', 'Opening debt', 'เงินกู้ต้นงวด', 'THB', 0, 1000000000000]
  ];
  H['fp-edit-cash'] = node => {
    const scope = currentScope(node), o = state(scope).opening;
    A.dialog(t('Cash timing and opening balances', 'เวลารับจ่ายและยอดต้นงวด'), `<form id="fp-cash-form" data-scope="${e(scope)}" class="fp-form" onsubmit="return false"><p>${t('These are explicit sample planning assumptions. Enter your own figures to explore a scenario; they do not overwrite accounting records.', 'ยอดเหล่านี้เป็นสมมติฐานวางแผนสาธิต ป้อนตัวเลขเพื่อทดลองสถานการณ์ โดยไม่แก้ข้อมูลบัญชี')}</p><div class="fp-form-grid">${cashFields.map(([k, en, th, unit, min, max]) => inputField(k, t(en, th), o[k], unit === 'days' ? t('days', 'วัน') : unit, min, max, k.endsWith('Days') || unit === '%' ? 1 : .01)).join('')}</div><label class="fp-checkbox"><input name="includeCapex" type="checkbox" ${o.includeCapex ? 'checked' : ''}><span>${t('Include remaining capital budgets on their planned due dates', 'รวมงบลงทุนคงเหลือในวันกำหนดตามแผน')}</span></label><p class="fp-small">${t('Default cash is ½ of the last 30-day cost, receivables 15% of 30-day revenue, payables 20% of 30-day cost; fixed assets THB 600,000 and debt THB 180,000 per room. These are illustrative model inputs, not valuations or bank records. Inventory uses the supplied stock quantity × unit cost.', 'ค่าเริ่มต้นเงินสดเป็นครึ่งหนึ่งของต้นทุน 30 วัน ลูกหนี้ 15% ของรายได้ เจ้าหนี้ 20% ของต้นทุน สินทรัพย์ถาวร 600,000 บาทและเงินกู้ 180,000 บาทต่อห้อง เป็นค่าจำลอง ไม่ใช่มูลค่าประเมินหรือข้อมูลธนาคาร สต็อกใช้จำนวน × ต้นทุนต่อหน่วย')}</p><div class="form-error" id="fp-cash-error" role="alert"></div></form>`, btn(t('Cancel', 'ยกเลิก'), 'close-overlay') + btn(t('Save cash plan', 'บันทึกแผนเงินสด'), 'fp-save-cash', '', true), { type: 'finance-cash' }); return true;
  };
  H['fp-save-cash'] = () => {
    const form = document.getElementById('fp-cash-form'); if (!form || !form.reportValidity()) return true;
    const fd = new FormData(form), values = {};
    for (const [key, , , , min, max] of cashFields) { const n = Number(fd.get(key)); if (!String(fd.get(key)).trim() || !Number.isFinite(n) || n < min || n > max || (key.endsWith('Days') && !Number.isInteger(n))) { document.getElementById('fp-cash-error').textContent = t('Check the balance and timing values. Days must be whole numbers.', 'ตรวจยอดและเวลา จำนวนวันต้องเป็นจำนวนเต็ม'); return true; } values[key] = n; }
    values.includeCapex = fd.has('includeCapex');
    if (save(form.dataset.scope, { opening: values }, 'Updated cash timing and opening balances')) { A.closeOverlay(); A.render(); A.toast(t('Cash plan and planning balance sheet updated.', 'อัปเดตแผนเงินสดและงบดุลวางแผนแล้ว')); } return true;
  };
  H['fp-edit-budget'] = node => {
    const scope = currentScope(node), month = node.dataset.month, m = budget(scope).months.find(x => x.month === month); if (!m) return true;
    A.dialog(t('Set monthly budget', 'ตั้งงบรายเดือน'), `<form id="fp-budget-form" data-scope="${e(scope)}" data-month="${e(month)}" class="fp-form" onsubmit="return false"><p>${e(periodName(m.start))} · ${e(A.scopeName(scope))}</p><div class="fp-form-grid">${inputField('revenue', t('Revenue target', 'เป้ารายได้'), m.totalRevenue, 'THB', 0, 1000000000000, .01)}${inputField('cost', t('Operating cost budget', 'งบต้นทุนดำเนินงาน'), m.totalCost, 'THB', 0, 1000000000000, .01)}</div><p>${t('Saved as a draft target. No purchase or accounting posting is created.', 'บันทึกเป็นเป้าหมายร่าง ไม่สร้างการซื้อหรือรายการบัญชี')}</p></form>`, btn(t('Cancel', 'ยกเลิก'), 'close-overlay') + btn(t('Save budget', 'บันทึกงบ'), 'fp-save-budget', '', true), { type: 'finance-budget', size: 'small' }); return true;
  };
  H['fp-save-budget'] = () => {
    const form = document.getElementById('fp-budget-form'); if (!form || !form.reportValidity()) return true;
    const fd = new FormData(form), revenue = Number(fd.get('revenue')), cost = Number(fd.get('cost')); if (![revenue, cost].every(x => Number.isFinite(x) && x >= 0 && x <= 1000000000000)) return true;
    const scope = form.dataset.scope, month = form.dataset.month, s = state(scope);
    if (save(scope, { budgets: { ...s.budgets, [month]: { revenue: R(revenue), cost: R(cost), savedAt: A.now(), status: 'draft' } } }, 'Draft budget updated: ' + month)) { A.closeOverlay(); A.render(); A.toast(t('Monthly target saved.', 'บันทึกเป้าหมายรายเดือนแล้ว')); } return true;
  };
  H['fp-toggle-capex'] = node => { const scope = currentScope(node), s = state(scope); if (save(scope, { opening: { ...s.opening, includeCapex: !s.opening.includeCapex } }, (s.opening.includeCapex ? 'Excluded' : 'Included') + ' capital plan in cash scenario')) { A.render(); A.toast(t('Capital treatment updated in cash and balance-sheet projections.', 'อัปเดตเงินลงทุนในประมาณการเงินสดและงบดุลแล้ว')); } return true; };
  H['fp-help'] = node => {
    const watch = typeof A.v9OpenHelp === 'function' && A.v9GuideCatalog?.['finance-projections'] ? btn(t('Watch projection guide', 'ดูวิดีโอประมาณการ'), 'fp-help-watch', '', true) : '';
    A.dialog(t('Finance: read the numbers clearly', 'การเงิน: อ่านตัวเลขให้ชัด'), `<div class="fp-help"><h3>${t('Start with the question', 'เริ่มจากคำถาม')}</h3><p>${t('Overview shows the current result and the outlook. Projections answers what could happen. Cash flow answers when money is available. People approve the assumptions before using a real plan.', 'ภาพรวมแสดงผลปัจจุบันและแนวโน้ม ประมาณการตอบว่าอาจเกิดอะไร กระแสเงินสดตอบว่าเงินพร้อมเมื่อใด ผู้รับผิดชอบตรวจสมมติฐานก่อนใช้แผนจริง')}</p><h3>${t('Try a scenario', 'ทดลองสถานการณ์')}</h3><p>${t('Select Conservative, Base case or Optimistic. Choose Edit assumptions, change a driver and save. All monthly results and cash flow recalculate together. Budget targets stay separate.', 'เลือกระมัดระวัง กรณีฐาน หรือเติบโตดี กดแก้สมมติฐาน เปลี่ยนปัจจัยแล้วบันทึก ผลรายเดือนและเงินสดคำนวณใหม่พร้อมกัน เป้างบยังแยกต่างหาก')}</p><h3>${t('Trace and export', 'ตรวจที่มาและส่งออก')}</h3><p>${t('Profit & loss uses posted demo operating records. Reconciliation shows any differences. Export CSV gives the detailed figures for the section you are viewing.', 'กำไรขาดทุนใช้ข้อมูลดำเนินงานสาธิตที่บันทึกแล้ว หน้ากระทบยอดแสดงผลต่าง ส่งออก CSV ให้รายละเอียดของหน้าที่เปิด')}</p><h3>${t('Know the boundaries', 'เข้าใจขอบเขต')}</h3><p>${t('This demonstration has no live bank, PMS or accounting connection. Opening cash and balance-sheet inputs are editable assumptions. Tax, interest and depreciation are excluded. This is a planning model, not a statutory filing.', 'สาธิตนี้ไม่ได้เชื่อมธนาคาร PMS หรือบัญชีจริง เงินต้นงวดและงบดุลเป็นสมมติฐานที่แก้ได้ ไม่รวมภาษี ดอกเบี้ย และค่าเสื่อม เป็นแบบจำลองวางแผน ไม่ใช่แบบยื่นตามกฎหมาย')}</p></div>`, btn(t('Close', 'ปิด'), 'close-overlay') + watch, { type: 'finance-help' }); return true;
  };
  H['fp-help-watch'] = () => { if (typeof A.v9OpenHelp === 'function' && A.v9GuideCatalog?.['finance-projections']) A.v9OpenHelp('finance-projections', 'watch'); else A.toast(t('Use the written guidance while the current video is unavailable.', 'ใช้คู่มืออ่านในขณะที่วิดีโอปัจจุบันยังไม่พร้อม')); return true; };
  H['fp-export'] = node => {
    const scope = currentScope(node), section = document.querySelector('[data-fp-section]')?.dataset.fpSection || 'forecast', s = state(scope), f = calculate(scope, s.scenario), b = budget(scope), cf = cashFlow(scope, s.scenario, undefined, f);
    let data;
    if (section === 'cash') data = cf.weeks.map(w => ({ ...w, openingCashAssumption: cf.opening.openingCash, collectionLagDays: cf.opening.collectionLagDays, paymentLagDays: cf.opening.paymentLagDays, dataType: 'illustrative_cash_projection', scope, scenario: s.scenario }));
    else if (section === 'actuals') {
      const days = [30, 90, 365].includes(Number(A.ui.route?.q.financeDays)) ? Number(A.ui.route.q.financeDays) : 30, actual = A.stats(scope, days);
      data = actual.rows.map(x => ({ date: x.date, propertyId: x.propertyId, roomRevenue: x.roomRevenue, foodRevenue: x.foodRevenue, eventRevenue: x.eventRevenue, otherRevenue: x.otherRevenue, totalRevenue: x.totalRevenue, payrollCost: x.payrollCost, foodCost: x.foodCost, utilitiesAccrual: x.utilitiesAccrual, otherOperatingCost: x.otherOperatingCost, sharedOverhead: 0, totalCost: x.totalOperatingCost, operatingProfit: R(x.totalRevenue - x.totalOperatingCost), sourceId: x.sourceId, dataType: 'posted_demo_operating_close' }));
      data.push(...actual.overheadRows.map(x => ({ date: x.date, propertyId: 'group', totalRevenue: 0, sharedOverhead: x.total, totalCost: x.total, operatingProfit: -x.total, sourceId: x.sourceId, dataType: 'posted_demo_group_overhead' })));
    }
    else if (section === 'invoices') data = [
      ...A.scoped('invoices', scope).map(x => ({ recordType: 'supplier_invoice', id: x.id, propertyId: x.propertyId, number: x.number, dueDate: x.dueDate, amount: x.amount ?? x.total, reviewStatus: x.status, postingStatus: x.postingStatus, sourceId: x.sourceId })),
      ...receivableBalances(scope).map(({ row, gross, paid, due }) => ({ recordType: 'reservation_balance', id: row.id, propertyId: row.propertyId, number: row.guestAlias || row.id, dueDate: row.departureDate, charges: gross, recordedPaid: paid, amount: due, reviewStatus: row.status, sourceId: row.sourceId }))
    ];
    else if (section === 'checks') data = checks(scope).map(x => ({ ...x, scope, dataType: 'demo_reconciliation_check' }));
    else if (section === 'capital') data = capital(scope).map(({ id, propertyId, name, budget, spent, remaining, date }) => ({ id, propertyId, name, budget, spent, remaining, plannedPaymentDate: date }));
    else if (section === 'budget') data = b.months.map((m, i) => ({ month: m.month, draftRevenue: m.totalRevenue, draftCost: m.totalCost, draftProfit: m.operatingProfit, projectedProfit: f.months[i].operatingProfit, variance: R(f.months[i].operatingProfit - m.operatingProfit) }));
    else if (section === 'balance') data = [{ ...position(scope, cf), ...cf.opening, projectedClosingCash: cf.totals.closingCash, projectedReceivables: cf.totals.receivables, projectedPayables: cf.totals.payables }];
    else data = f.months.map(({ properties, ...m }) => ({ ...m, scenario: s.scenario, scope, currency: 'THB', dataType: 'illustrative_projection', occupancyChangePp: f.assumptions.occupancyChange, adrChangePct: f.assumptions.adrGrowth, ancillaryChangePct: f.assumptions.ancillaryGrowth, eventChangePct: f.assumptions.eventGrowth, payrollChangePct: f.assumptions.payrollGrowth, costInflationPct: f.assumptions.costInflation }));
    A.download('ORBIT_' + scope + '_' + section + '_' + s.scenario + '.csv', A.csv(data), 'text/csv;charset=utf-8'); A.toast(t('CSV exported with the current scenario.', 'ส่งออก CSV ตามสถานการณ์ปัจจุบันแล้ว')); return true;
  };
  A.financePlanning = { forecast: calculate, baseline, budget, cashFlow, position, checks, state, assumptions, save, defaults, sections, forecastStart, capital };
})();
