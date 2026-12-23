/* Selected-period source records and current-work reporting use the existing models. */
(function () {
  'use strict';
  const A = window.Orbit, R = A.release12, H = A.actionHandlers, e = A.e, t = A.t;
  const previousPreview = A.reportPreview, previousExport = H['report-csv'];
  const previousLedger = H['fp-open-ledger'], previousGo = H['v9-go'];
  const scope = () => R.scope(), query = () => A.ui.route?.q || {};
  const button = (label, action, attrs = '', kind = 'secondary') => A.button(label, action, { kind, attrs });
  const money = value => A.money(value), rounded = value => { const n = Math.round((Number(value) + Number.EPSILON) * 100) / 100; return Object.is(n, -0) ? 0 : n; };
  const workKind = kind => ({ assignment: t('Assignment', 'งานมอบหมาย'), ticket: t('Operational ticket', 'งานปฏิบัติการ'), 'case-step': t('Case step', 'ขั้นตอนเคส'), case: t('Case', 'เคส') })[kind] || kind;
  const name = id => id ? A.personName(id) : t('Not assigned', 'ยังไม่ระบุ');
  const selectedPeriod = type => A.reportPeriod(type || query().type || 'finance');
  const currentWork = (selected = scope()) => {
    const actor = R.actor();
    return R.workIndex(selected).filter(w => !R.closed(w) && (R.canManage(actor, w.propertyId, w.departmentCode) || w.assigneeId === actor?.id || w.reviewerId === actor?.id));
  };
  function data(type = query().type || 'finance', selected = scope(), period = selectedPeriod(type)) {
    const stats = A.stats(selected, period), dates = new Set(stats.dates);
    const ledger = A.scoped('ledger', selected).filter(row => row.status === 'posted' && dates.has(row.date));
    const postedRevenue = A.sum(ledger.filter(row => row.type === 'revenue'), 'amount');
    const postedCost = A.sum(ledger.filter(row => row.type === 'expense'), 'amount');
    return { type, scope: selected, period, stats, ledger, work: currentWork(selected), postedRevenue, postedCost,
      revenueDifference: rounded(postedRevenue - stats.revenue), costDifference: rounded(postedCost - stats.cost) };
  }
  function sources(d) {
    const period = t('Selected closed dates', 'วันปิดบัญชีที่เลือก'), snapshot = t('Current operating snapshot', 'ภาพรวมการปฏิบัติงานปัจจุบัน');
    const list = [
      { id: 'closes', key: 'revenueDaily', label: t('Operating closes & room nights', 'ยอดปิดดำเนินงานและห้อง-คืน'), basis: period, rows: d.stats.rows },
      { id: 'ledger', key: 'ledger', label: t('Posted ledger', 'บัญชีที่ลงรายการแล้ว'), basis: period, rows: d.ledger },
      { id: 'overhead', key: 'sharedOverheadDaily', label: t('Shared group overhead', 'ค่าใช้จ่ายส่วนกลาง'), basis: period, rows: d.stats.overheadRows },
      { id: 'energy', key: 'energyDaily', label: t('Meter readings', 'ข้อมูลมิเตอร์'), basis: period, rows: d.stats.energyRows },
      { id: 'work', key: 'currentWork', label: t('Open work obligations', 'ภาระงานที่เปิดอยู่'), basis: snapshot, rows: d.work },
      { id: 'rooms', key: 'rooms', label: t('Current room states', 'สถานะห้องปัจจุบัน'), basis: snapshot, rows: A.scoped('rooms', d.scope) }
    ];
    const extra = { people: ['people', 'positions', 'payroll'], food: ['outlets', 'menuItems', 'orders'], marketing: ['socialMetrics', 'campaigns'], guests: ['guestFeedback', 'events'], stock: ['inventory', 'purchaseOrders'], engineering: ['assets', 'maintenancePlans'], security: ['cameras', 'systems'] }[d.type] || [];
    for (const key of extra) {
      const dated = key === 'socialMetrics', days = new Set(d.stats.dates);
      list.push({ id: key, key, label: A.collectionName(key), basis: dated ? period : snapshot, rows: A.scoped(key, d.scope).filter(row => !dated || days.has(String(row.date || '').slice(0, 10))) });
    }
    return list;
  }
  function selectedSource(d, id = query().source) { return sources(d).find(s => s.id === id) || sources(d)[0]; }
  function filteredRows(source, search = query().sourceSearch || '') {
    const needle = String(search).trim().toLowerCase();
    return needle ? source.rows.filter(row => (JSON.stringify(row) + ' ' + name(row.assigneeId) + ' ' + name(row.reviewerId)).toLowerCase().includes(needle)) : source.rows;
  }
  function exportRows(d, selection = null, search = '') {
    const exportedAt = A.now(), list = selection ? [selectedSource(d, selection)] : sources(d);
    const context = { reportScope: d.scope, reportType: d.type, selectedPeriod: typeof d.period === 'object' ? 'custom' : String(d.period), periodStart: d.stats.dates[0] || '', periodEnd: d.stats.dates.at(-1) || '', closedThrough: R.CLOSED, operatingSnapshot: R.CLOCK, exportedAt, sourceMode: 'fictional_demo_workspace', sourceSearch: search };
    return list.flatMap(source => filteredRows(source, search).map(row => {
      if (source.id === 'work') return { ...context, sourceCollection: row.kind === 'assignment' ? 'v8Assignments' : row.kind === 'ticket' ? 'tasks' : 'operationCases', recordType: 'work_obligation', basis: 'current_snapshot', id: row.id, sourceRecordId: row.caseId || row.id, obligationKey: row.sourceKey, kind: row.kind, propertyId: row.propertyId, departmentCode: row.departmentCode, title: row.title, assigneeId: row.assigneeId, assignee: name(row.assigneeId), reviewerId: row.reviewerId, reviewer: name(row.reviewerId), status: row.status, dueAt: row.dueAt, caseId: row.caseId || '', stepId: row.stepId || '' };
      return { ...row, ...context, sourceCollection: source.key, sourceRecordId: row.id || row.sourceId || '', recordType: 'source_record', basis: ['closes', 'ledger', 'overhead', 'energy', 'socialMetrics'].includes(source.id) ? 'closed_period' : 'current_snapshot' };
    }));
  }
  const dateRange = d => d.stats.dates.length ? A.date(d.stats.dates[0]) + ' – ' + A.date(d.stats.dates.at(-1)) : t('No closed dates in this range', 'ไม่มีวันปิดบัญชีในช่วงนี้');
  function metric(label, value, note, icon, sourceId = 'closes') {
    return `<button type="button" class="stat-card r14-report-metric" data-action="r14-report-sources" data-source="${e(sourceId)}"><span class="stat-label"><span>${e(label)}</span>${A.icon(icon)}</span><span class="stat-value">${e(value)}</span><span class="stat-sub">${e(note)}</span><span class="r14-source-link">${t('Inspect source records', 'ตรวจข้อมูลต้นทาง')} ${A.icon('arrow')}</span></button>`;
  }
  function workRows(rows) {
    return rows.map(w => `<tr><td><button type="button" class="r14-report-work-link" data-action="v12-work-open" data-kind="${e(w.kind)}" data-id="${e(w.id)}" data-case="${e(w.caseId || '')}"><strong>${e(w.title)}</strong><span>${e(workKind(w.kind))} · ${e(A.scopeName(w.propertyId))} · ${e(w.id)}</span></button></td><td>${e(name(w.assigneeId))}</td><td>${w.dueAt ? e(A.date(w.dueAt)) + (String(w.dueAt).length > 10 ? ' ' + e(A.time(w.dueAt)) : '') : t('Not recorded', 'ยังไม่ระบุ')}</td><td>${e(A.statusLabel(w.status))}</td></tr>`).join('');
  }
  function reconciliation(d) {
    const s = d.stats, labels = [t('Metric', 'ตัวชี้วัด'), t('Operating close', 'ยอดปิดดำเนินงาน'), t('Posted ledger', 'บัญชีที่ลงแล้ว'), t('Difference', 'ผลต่าง')];
    return `<section class="r14-reconcile"><h2>${t('Reconcile this period', 'กระทบยอดช่วงเวลานี้')}</h2><p>${e(dateRange(d))} · ${e(A.scopeName(d.scope))} · ${t('THB; same closed dates and property scope', 'บาท ใช้วันปิดบัญชีและขอบเขตโรงแรมเดียวกัน')}</p><div class="table-wrap"><table><thead><tr>${labels.map(label => `<th scope="col">${e(label)}</th>`).join('')}</tr></thead><tbody>${[[t('Revenue', 'รายได้'), s.revenue, d.postedRevenue, d.revenueDifference], [t('Operating costs', 'ต้นทุนดำเนินงาน'), s.cost, d.postedCost, d.costDifference]].map(([label, close, posted, difference]) => `<tr><th scope="row">${label}</th><td>${money(close)}</td><td>${money(posted)}</td><td class="${Math.abs(difference) >= .01 ? 'r14-source-difference' : ''}">${money(difference)}</td></tr>`).join('')}</tbody></table></div><p>${d.scope === 'group' ? t('Group cost includes shared overhead once. Property costs and shared-overhead rows remain separately inspectable.', 'ต้นทุนกลุ่มรวมค่าใช้จ่ายส่วนกลางครั้งเดียว ตรวจแยกต้นทุนโรงแรมและข้อมูลส่วนกลางได้') : t('Property costs exclude shared group overhead.', 'ต้นทุนโรงแรมไม่รวมค่าใช้จ่ายส่วนกลาง')} ${t('Only posted ledger entries on the selected close dates enter this comparison. A non-zero difference remains visible.', 'เปรียบเทียบเฉพาะบัญชีที่ลงแล้วในวันปิดที่เลือก และแสดงผลต่างที่ไม่เป็นศูนย์')}</p><div class="r14-formula"><strong>${t('Occupancy', 'อัตราเข้าพัก')}: ${s.available ? A.pct(s.occupancy) : '—'}</strong><span>${A.n(s.sold)} ${t('sold room nights', 'ห้อง-คืนที่ขาย')} ÷ ${A.n(s.available)} ${t('available room nights × 100', 'ห้อง-คืนที่มี × 100')}</span><span>${t('ADR = room revenue ÷ sold room nights. RevPAR = room revenue ÷ available room nights.', 'ADR = รายได้ห้อง ÷ ห้อง-คืนที่ขาย RevPAR = รายได้ห้อง ÷ ห้อง-คืนที่มี')}</span></div></section>`;
  }
  function basis(d, compact = false) {
    const s = d.stats, expected = (d.scope === 'group' ? A.properties().length : 1) * s.dates.length;
    return `<section class="r14-report-basis ${compact ? 'compact' : ''}" aria-label="${t('Report source and time basis', 'แหล่งข้อมูลและฐานเวลารายงาน')}"><h2>${t('Records behind this report', 'ข้อมูลเบื้องหลังรายงานนี้')}</h2><dl><div><dt>${t('Financial period', 'ช่วงข้อมูลการเงิน')}</dt><dd>${e(dateRange(d))} · ${s.dates.length} ${t('closed dates', 'วันปิดบัญชี')}</dd></div><div><dt>${t('Close coverage', 'ข้อมูลยอดปิดที่มี')}</dt><dd>${s.rows.length} / ${expected} ${t('property-days within these dates', 'โรงแรม-วันในช่วงวันที่นี้')}</dd></div><div><dt>${t('Work, rooms and people', 'งาน ห้อง และบุคลากร')}</dt><dd>${t('Current snapshot', 'ภาพรวมปัจจุบัน')} · ${e(A.date(R.DATE))} · 10:30 Bangkok</dd></div><div><dt>${t('Source refresh', 'การอัปเดตต้นทาง')}</dt><dd>${t('Not supplied; fictional workspace records', 'ไม่มีเวลาอัปเดตต้นทาง เป็นข้อมูลพื้นที่ทำงานสมมติ')}</dd></div></dl><p>${t('Changing the financial period does not turn current open work into historical work. Saved workspace changes are included. Closed-day totals are not live revenue.', 'การเปลี่ยนช่วงการเงินไม่ได้เปลี่ยนงานเปิดปัจจุบันเป็นงานย้อนหลัง รวมการแก้ที่บันทึกในพื้นที่ทำงาน ยอดวันปิดไม่ใช่รายได้สด')}</p><div class="r14-source-actions no-print">${button(t('Operating sources', 'ต้นทางดำเนินงาน'), 'r14-report-sources', 'data-source="closes"')}${button(t('Posted ledger & reconciliation', 'บัญชีและกระทบยอด'), 'r14-report-sources', 'data-source="ledger"')}${button(t('Current work', 'งานปัจจุบัน') + ' · ' + d.work.length, 'r14-report-sources', 'data-source="work"')}</div></section>`;
  }
  const sourceColumns = {
    closes: [['date', 'Date'], ['totalRevenue', 'Revenue · THB'], ['totalOperatingCost', 'Operating cost · THB'], ['roomRevenue', 'Room revenue · THB'], ['soldRoomNights', 'Sold room nights'], ['availableRoomNights', 'Available room nights'], ['sourceId', 'Source ID']],
    ledger: [['date', 'Date'], ['category', 'Category'], ['type', 'Type'], ['amount', 'Amount · THB'], ['status', 'Status'], ['sourceId', 'Source ID']],
    overhead: [['date', 'Date'], ['payroll', 'Payroll · THB'], ['total', 'Total · THB'], ['sourceId', 'Source ID']],
    energy: [['date', 'Date'], ['electricityKwh', 'Electricity · kWh'], ['waterM3', 'Water · m³'], ['estimatedCost', 'Estimated cost · THB'], ['verificationStatus', 'Review'], ['sourceId', 'Source ID']],
    people: [['name', 'Person'], ['role', 'Role'], ['departmentCode', 'Department'], ['managerId', 'Manager'], ['status', 'Status']],
    positions: [['title', 'Position'], ['personId', 'Incumbent'], ['reportsToPositionId', 'Reports to position'], ['departmentCode', 'Department']]
  };
  function sourceView(type) {
    const d = data(type), list = sources(d), source = selectedSource(d), rows = filteredRows(source), size = 20;
    const page = Math.max(1, Math.min(Number(query().p) || 1, Math.ceil(rows.length / size) || 1)), visible = rows.slice((page - 1) * size, page * size);
    const invalid = query().period === 'custom' && query().start && query().end && query().start > query().end;
    const workTable = `<div class="table-wrap"><table><thead><tr>${[t('Work', 'งาน'), t('Assignee', 'ผู้รับผิดชอบ'), t('Due', 'กำหนด'), t('Status', 'สถานะ')].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${workRows(visible)}</tbody></table></div>`;
    return `<div class="v9-owner-page r14-report-sources" data-source="${e(source.id)}"><header><div><span class="v9-eyebrow">${t('REPORT SOURCE RECORDS', 'ข้อมูลต้นทางรายงาน')} · ${e(A.scopeName(d.scope))}</span><h1>${e(source.label)}</h1><p>${e(source.basis)}${source.id === 'work' ? ' · ' + e(A.date(R.DATE)) + ' · 10:30 Bangkok' : ''}</p></div><div class="r14-source-actions">${button(t('Return to report', 'กลับรายงาน'), 'r14-report-back')}${button(t('Export these rows', 'ส่งออกแถวที่เลือก'), 'r14-source-export', !rows.length || invalid ? 'disabled' : '', 'primary')}</div></header>${A.periodControls(type)}${invalid ? `<p class="r14-source-error" role="alert">${t('Start date must be on or before end date.', 'วันที่เริ่มต้องไม่เกินวันที่สิ้นสุด')}</p>` : ''}${basis(d, true)}${['closes', 'ledger', 'overhead'].includes(source.id) ? reconciliation(d) : ''}<div class="r14-source-filters"><label><span>${t('Source collection', 'ชุดข้อมูลต้นทาง')}</span><select data-filter="source">${list.map(item => `<option value="${e(item.id)}" ${item.id === source.id ? 'selected' : ''}>${e(item.label)} · ${item.rows.length}</option>`).join('')}</select></label><label><span>${t('Search source records', 'ค้นข้อมูลต้นทาง')}</span><input type="search" data-filter="sourceSearch" value="${e(query().sourceSearch || '')}" placeholder="${t('Record ID, person or value', 'รหัสรายการ บุคคล หรือค่า')}"></label><p>${rows.length} / ${source.rows.length} ${t('matching records', 'รายการที่ตรง')}<small>${t('Export includes all matching pages.', 'ส่งออกทุกรายการที่ตรงทุกหน้า')}</small></p></div>${source.id === 'work' ? `<p class="r14-source-note">${t('One row per open assignment, operational ticket or case obligation. Linked case tickets are deduplicated by the shared work index. Open an item to use its existing task workflow.', 'หนึ่งแถวต่อภาระงานมอบหมาย งานปฏิบัติการ หรือขั้นตอนเคสที่เปิดอยู่ รวมรายการซ้ำด้วยดัชนีงานเดียวกัน เปิดรายการเพื่อใช้กระบวนงานเดิม')}</p>` : ''}${rows.length ? source.id === 'work' ? workTable : A.recordsTable(source.key, visible, { columns: sourceColumns[source.id] || A.schemas[source.key] }) : `<p class="r14-source-empty">${t('No source records match this selection. No missing values have been filled in.', 'ไม่มีข้อมูลต้นทางตรงกับตัวเลือกนี้ ไม่ได้เติมค่าที่ขาด')}</p>`}${rows.length > size ? `<div class="page-pagination"><span>${(page - 1) * size + 1}–${Math.min(page * size, rows.length)} / ${rows.length}</span><div>${button(t('Previous', 'ก่อนหน้า'), 'filter', `data-key="p" data-value="${page - 1}" ${page === 1 ? 'disabled' : ''}`)}${button(t('Next', 'ถัดไป'), 'filter', `data-key="p" data-value="${page + 1}" ${page * size >= rows.length ? 'disabled' : ''}`)}</div></div>` : ''}<p class="r14-source-note">${t('Amounts and ratios retain the existing model. Reconciliation compares loaded source records; it is not an audit of a production accounting system.', 'จำนวนเงินและอัตราส่วนใช้แบบจำลองเดิม กระทบยอดข้อมูลต้นทางที่โหลด ไม่ใช่การตรวจสอบบัญชีระบบจริง')}</p></div>`;
  }
  function openSources(sourceId = 'closes', type = query().type || 'finance', selected = scope(), period = null) {
    const next = { ...query(), type, reportView: 'sources', source: sourceId };
    for (const key of ['p', 'sourceSearch', 'tab', 'finance', 'financeDays', 'deptView', 'view']) delete next[key];
    if (period) {
      if (typeof period === 'object') { next.period = 'custom'; next.start = period.start || ''; next.end = period.end || ''; }
      else { next.period = String(period); delete next.start; delete next.end; }
    }
    A.navigate(selected, 'reports', '', next);
  }
  H['r14-report-sources'] = node => { openSources(node?.dataset?.source || 'closes'); return true; };
  H['r14-report-back'] = () => { const next = { ...query() }; for (const key of ['reportView', 'source', 'sourceSearch', 'p']) delete next[key]; A.navigate(scope(), 'reports', '', next); return true; };
  H['r14-source-export'] = () => {
    const d = data(), source = selectedSource(d), rows = exportRows(d, source.id, query().sourceSearch || '');
    if (!rows.length || query().period === 'custom' && query().start && query().end && query().start > query().end) { A.toast(t('No source records in this selection.', 'ไม่มีข้อมูลต้นทางในตัวเลือกนี้')); return true; }
    A.download(`ORBIT_${d.scope}_${source.id}_${d.stats.dates[0] || R.DATE}_${d.stats.dates.at(-1) || R.DATE}.csv`, A.csv(rows), 'text/csv;charset=utf-8');
    A.toast(rows.length + ' ' + t('matching source rows exported.', 'แถวต้นทางที่ตรงถูกส่งออก')); return true;
  };
  H['report-csv'] = node => {
    if (A.ui.route?.page === 'staff') return previousExport?.(node);
    const type = node?.dataset?.id || query().type || 'finance', d = data(type), rows = exportRows(d);
    if (!rows.length || query().period === 'custom' && query().start && query().end && query().start > query().end) { A.toast(t('No source records in this selection.', 'ไม่มีข้อมูลต้นทางในตัวเลือกนี้')); return true; }
    A.download(`ORBIT_${d.scope}_${type}_sources_${d.stats.dates[0] || R.DATE}_${d.stats.dates.at(-1) || R.DATE}.csv`, A.csv(rows), 'text/csv;charset=utf-8');
    A.toast(t('Period records and current snapshots exported with their separate time basis.', 'ส่งออกข้อมูลช่วงเวลาและภาพรวมปัจจุบัน พร้อมระบุฐานเวลาแยกกัน')); return true;
  };
  H['fp-open-ledger'] = node => {
    if (A.ui.route?.page === 'staff') return previousLedger?.(node);
    const selected = node?.dataset?.scope || scope(), days = [30, 90, 365].includes(Number(query().financeDays)) ? Number(query().financeDays) : 30;
    const s = A.stats(selected, days);
    openSources('ledger', 'finance', selected, { start: s.dates[0] || R.CLOSED, end: s.dates.at(-1) || R.CLOSED }); return true;
  };
  H['v9-go'] = node => {
    if (A.ui.route?.page === 'home' && node?.matches?.('.v9-kpi') && ['finance', 'rooms'].includes(node.dataset.sub)) {
      const days = [7, 30, 90].includes(Number(query().days)) ? Number(query().days) : 30;
      openSources('closes', 'finance', node.dataset.scope || scope(), days); return true;
    }
    return previousGo?.(node);
  };
  A.reportPreview = type => {
    if (query().reportView === 'sources') return sourceView(type);
    const html = previousPreview(type), marker = '<div class="report-note">', at = html.lastIndexOf(marker);
    return at < 0 ? html : html.slice(0, at) + basis(data(type)) + html.slice(at);
  };
  A.release14Reporting = { currentWork, data, sources, selectedSource, filteredRows, exportRows, metric, workRows, reconciliation, sourceView, openSources };
})();
