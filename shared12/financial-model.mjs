/* ORBIT 12. Fictional same-origin demo financial records. No live payment or payroll. */
const cache = new Map();
const clone = value => JSON.parse(JSON.stringify(value));
const cents = value => Math.round(Number(value) * 100);
const amount = value => Math.round(value) / 100;
const permitted = (role, roles) => roles.includes(role);
const safeId = value => String(value || '').replace(/[^a-zA-Z0-9_-]/g, '-');
export function normalizeOptions(input = {}) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : '2026-12-21';
  return { ...input, industry: input.industry === 'park' ? 'park' : 'hotel', propertyId: safeId(input.propertyId || 'city'), actorId: String(input.actorId || 'demo-owner'), actorName: String(input.actorName || 'Demo owner'), role: input.role || 'owner', date, period: input.period || date.slice(0, 7) };
}
export function financialKey(input) { const o = normalizeOptions(input); return 'orbit12-financial-' + o.industry + '-' + o.propertyId; }
function peopleFrom(input) {
  const seen = new Set();
  return (input.employees || []).filter(p => p && p.id && !seen.has(String(p.id)) && seen.add(String(p.id))).map(p => ({ id: String(p.id), name: String(p.name || p.fullName || p.id), department: typeof p.department === 'object' ? String(p.department.name || p.department.id || '') : String(p.department || p.dept || 'Operations'), role: String(p.role || p.title || 'Employee'), employmentStatus: String(p.employmentStatus || 'active') }));
}
function nonStaffProfile(o, p) { return o.industry === 'park' && o.propertyId === 'aquaverse' && p?.id === 'mgr' && /^owner representative$/i.test(String(p.role || p.title || '').trim()); }
function defaultPeople() { return [{ id: 'sample-01', name: 'Sample employee 01', department: 'Operations', role: 'Team member' }, { id: 'sample-02', name: 'Sample employee 02', department: 'Guest services', role: 'Team member' }, { id: 'sample-03', name: 'Sample employee 03', department: 'Finance', role: 'Officer' }]; }
function eligibleRows(people, o) { return people.map((p, i) => nonStaffProfile(o,p) ? ({employeeId:p.id,name:p.name,department:p.department,eligible:false,hours:0,points:0,note:'Owner representative: a non-employee profile, excluded from the sample staff-benefit pool.'}) : ({ employeeId: p.id, name: p.name, department: p.department, eligible: p.employmentStatus !== 'terminated', hours: i % 11 === 0 ? 152 : i % 7 === 0 ? 160 : 176, points: 1, note: 'Sample eligible hours; replace with approved attendance and policy.' })); }
function newPeriod(o, people, period = o.period) {
  const park = o.industry === 'park';
  return { period, revision: 1, applicable: true, payments: [], status: 'draft', policyVersion: 'SAMPLE-SC-1', policyName: 'Sample collected-pool / eligible-hours policy', billed: park ? 386000 : 684000, collected: park ? 332000 : 612000, carryForward: park ? 10000 : 18000, adjustment: 0, refunds: park ? 6000 : 12000, excluded: park ? 22000 : 42000, basis: 'Collected charges through ' + o.date, preparerId: 'sample-finance-preparer', preparerName: 'Sample finance preparer', eligibility: eligibleRows(people,o), approvedBy: null, lockedAt: null, paymentReference: null, paidAt: null, history: [], events: [] };
}
function seed(o) {
  const actual = peopleFrom(o), people = actual.length ? actual : defaultPeople(), park = o.industry === 'park';
  const type = park ? 'Park admission' : 'Food & beverage';
  const price = park ? 690 : 500, cost = park ? 95 : 180;
  const specifications = [ ['requested', 2, 0], ['issued', 2, 0], ['partially_redeemed', 3, 1], ['redeemed', 2, 2], ['cancelled', 1, 0] ];
  const foc = specifications.map((entry, i) => {
    const candidate = people[(i + 1) % people.length], staff = people.filter(p => !nonStaffProfile(o,p)), person = nonStaffProfile(o,candidate) ? staff[i % staff.length] : candidate;
    if(!person)return null;
    const status = entry[0], quantity = entry[1], redeemed = entry[2];
    return { id: 'FOC-' + o.propertyId.toUpperCase() + '-' + String(i + 1).padStart(3, '0'), employeeId: person.id, employeeName: person.name, department: person.department, requestedBy: person.id, requesterName: person.name, beneficiary: i % 2 ? 'Employee guest' : 'Employee', beneficiaryName: i % 2 ? 'Sample guest of ' + person.name : person.name, purpose: i % 2 ? 'Staff guest entitlement' : 'Staff benefit', type, quantity, unitPrice: price, unitCost: cost, status, issueDate: status === 'requested' ? null : o.date, requestedDate: o.period + '-18', expiryDate: o.period + '-28', approvedBy: status === 'requested' ? null : 'sample-independent-approver', approvalPolicy: 'SAMPLE-FOC-1', allowanceLimit: 5000, events: [{ id: 'seed-' + i, type: 'requested', actorId: person.id, actorName: person.name, at: o.period + '-18T10:30:00+07:00', quantity, note: 'Fictional demonstration record' }].concat(redeemed ? [{ id: 'seed-redeem-' + i, type: 'redeemed', actorId: 'sample-redemption-desk', actorName: 'Sample outlet cashier', at: o.date + 'T10:20:00+07:00', quantity: redeemed, note: 'Sample consumption' }] : []) };
  }).filter(Boolean);
  return { schema: 12, industry: o.industry, propertyId: o.propertyId, sample: true, seedSource: actual.length ? 'directory' : 'fallback', employees: people, policy: { focVersion: 'SAMPLE-FOC-1', focMonthlyLimit: 5000, focRevision: 1, serviceChargeUsed: true, serviceChargeVersion: 'SAMPLE-SC-1', approvedForLiveUse: false }, foc, periods: { [o.period]: newPeriod(o, people) }, events: [], sequence: 5, updatedAt: o.date + 'T10:30:00+07:00' };
}
function storeState(o, state, emit = true) {
  const key = financialKey(o), serialized = JSON.stringify(state);
  if (typeof localStorage !== 'undefined') localStorage.setItem(key, serialized);
  globalThis.window?.ORBIT_SHARED?.saveKey(key,serialized);
  cache.set(key, clone(state));
  if (emit && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('orbit12:financial-change', { detail: { key, industry: o.industry, propertyId: o.propertyId } }));
}
export function getFinancialState(input = {}) {
  const o = normalizeOptions(input), key = financialKey(o); let state;
  try { const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null; state = raw ? JSON.parse(raw) : cache.get(key); } catch { state = cache.get(key); }
  const people = peopleFrom(o);
  if (!state || state.schema !== 12 || (state.seedSource === 'fallback' && people.length)) { state = seed(o); storeState(o, state, false); }
  if (people.length && state.seedSource === 'directory') {
    const existing = new Map(state.employees.map(p => [p.id, p]));
    people.forEach(p => existing.set(p.id, p)); state.employees = [...existing.values()];
  }
  let migrated=false;
  state.policy.serviceChargeUsed ??= true; state.policy.focRevision ??= 1;
  for(const period of Object.values(state.periods)){
    period.applicable ??= period.status!=='not_used';
    // Release 13 corrects only an untouched sample draft. Approved/locked/paid periods and their historical allocations remain unchanged.
    const nonStaff = state.employees.filter(p=>nonStaffProfile(o,p));
    const untouchedSampleDraft = o.industry==='park' && o.propertyId==='aquaverse' && state.sample===true && state.policy.approvedForLiveUse===false && period.status==='draft' && period.policyVersion==='SAMPLE-SC-1' && period.preparerId==='sample-finance-preparer' && !period.approvedBy && !period.lockedAt && !(period.payments||[]).length && !(period.history||[]).length && !(period.events||[]).length;
    if(untouchedSampleDraft){
      const rows=(period.eligibility||[]).filter(r=>nonStaff.some(p=>p.id===r.employeeId)&&(r.eligible||Number(r.hours)||Number(r.points)));
      if(rows.length){for(const row of rows)Object.assign(row,{eligible:false,hours:0,points:0,note:'Owner representative: a non-employee profile, excluded from the sample staff-benefit pool.'});(period.events||=[]).push({id:'sample-eligibility-13-'+period.period,type:'sample_eligibility_corrected',actorId:'release13',actorName:'ORBIT sample-data correction',at:o.date+'T10:30:00+07:00',note:'Excluded the non-employee owner representative from an untouched sample draft. The distributable pool and historical approved periods are unchanged.'});migrated=true;}
    }

    if(!Array.isArray(period.payments)){
      period.payments=[];
      if(period.status==='paid'){
        const rows=period.lockedAllocations||allocateServiceCharge(period);
        period.payments.push({id:'SC-PAY-LEGACY-'+period.period,revision:period.revision,reference:period.paymentReference||'LEGACY-DEMO-PAYMENT',amount:amount(rows.reduce((n,r)=>n+cents(r.allocation),0)),at:period.paidAt||state.updatedAt,actorId:'legacy-demo',actorName:'Earlier demo record',allocations:rows.filter(r=>r.allocation>0).map(r=>({employeeId:r.employeeId,amount:r.allocation})),legacy:true});
      }
      migrated=true;
    }
  }
  if(migrated)storeState(o,state,false);
  return clone(state);
}
export function focQuantity(record) {
  return record.events.reduce((total, event) => total + (event.type === 'redeemed' ? event.quantity : event.type === 'reversed' ? -event.quantity : 0), 0);
}
export function serviceChargePool(period) {
  if (!period) return 0;
  if(period.applicable===false||period.status==='not_used')return null;
  return amount(cents(period.collected) + cents(period.carryForward) + cents(period.adjustment) - cents(period.refunds) - cents(period.excluded));
}
export function allocateServiceCharge(period) {
  if(period?.applicable===false||period?.status==='not_used')return [];
  const rows = (period?.eligibility || []).map(row => ({ ...row, units: row.eligible ? Math.round(Number(row.hours) * Number(row.points) * 10000) : 0 }));
  const units = rows.reduce((sum, row) => sum + row.units, 0), pool = cents(serviceChargePool(period));
  if (pool < 0) throw new Error('The distributable pool cannot be negative. Check the adjustments.');
  if (!units) return rows.map(row => ({ ...row, units: 0, allocation: 0 }));
  const allocations = rows.map(row => { const numerator = BigInt(pool) * BigInt(row.units), divisor = BigInt(units); const share = Number(numerator / divisor); return { ...row, cents: share, remainder: Number(numerator % divisor) }; });
  let remainder = pool - allocations.reduce((sum, row) => sum + row.cents, 0);
  const order = [...allocations].sort((a, b) => b.remainder - a.remainder || a.employeeId.localeCompare(b.employeeId));
  for (let i = 0; i < remainder; i++) order[i % order.length].cents++;
  return allocations.map(({ cents: c, remainder: unused, ...row }) => ({ ...row, units: row.units / 10000, allocation: amount(c) }));
}
export function serviceChargeReconciliation(period) {
  if(!period||period.applicable===false||period.status==='not_used')return {pool:null,paid:null,remaining:null,overpaid:null,rows:[]};
  const source=['locked','partially_paid','paid'].includes(period.status)&&period.lockedAllocations?period.lockedAllocations:allocateServiceCharge(period);
  const paidBy=new Map();for(const payment of period.payments||[])for(const row of payment.allocations||[])paidBy.set(row.employeeId,(paidBy.get(row.employeeId)||0)+cents(row.amount));
  const rows=source.map(r=>{const paid=paidBy.get(r.employeeId)||0,target=cents(r.allocation);return {...r,paid:amount(paid),remaining:amount(Math.max(0,target-paid)),overpaid:amount(Math.max(0,paid-target))};});
  for(const [employeeId,paid]of paidBy)if(!rows.some(r=>r.employeeId===employeeId))rows.push({employeeId,name:employeeId,department:'Prior payment',eligible:false,hours:0,points:0,units:0,allocation:0,paid:amount(paid),remaining:0,overpaid:amount(paid)});
  return {pool:serviceChargePool(period),paid:amount([...paidBy.values()].reduce((a,b)=>a+b,0)),remaining:amount(rows.reduce((n,r)=>n+cents(r.remaining),0)),overpaid:amount(rows.reduce((n,r)=>n+cents(r.overpaid),0)),rows};
}
function paymentShares(rows,totalCents){
  const eligible=rows.filter(r=>cents(r.remaining)>0),denominator=eligible.reduce((n,r)=>n+cents(r.remaining),0);
  if(!Number.isInteger(totalCents)||totalCents<=0||totalCents>denominator)throw new Error('Payment must be positive and cannot exceed the remaining liability.');
  const shares=eligible.map(r=>{const numerator=BigInt(totalCents)*BigInt(cents(r.remaining)),divisor=BigInt(denominator);return {employeeId:r.employeeId,cents:Number(numerator/divisor),remainder:Number(numerator%divisor),cap:cents(r.remaining)};});
  let left=totalCents-shares.reduce((n,r)=>n+r.cents,0);const order=[...shares].sort((a,b)=>b.remainder-a.remainder||a.employeeId.localeCompare(b.employeeId));
  for(const r of order){if(!left)break;if(r.cents<r.cap){r.cents++;left--;}}
  if(left)throw new Error('Payment rounding could not reconcile.');
  return shares.filter(r=>r.cents>0).map(r=>({employeeId:r.employeeId,amount:amount(r.cents)}));
}
function visiblePayment(payment,o){if(canSeeAll(o))return clone(payment);const allocations=(payment.allocations||[]).filter(r=>r.employeeId===o.actorId);return {id:payment.id,revision:payment.revision,reference:payment.reference,at:payment.at,amount:amount(allocations.reduce((n,r)=>n+cents(r.amount),0)),allocations};}
function canSeeAll(o) { return permitted(o.role, ['owner', 'finance', 'hr']); }
export function getFinancialSummary(input = {}) {
  const o = normalizeOptions(input), state = getFinancialState(o), period = state.periods[o.period];
  const foc = state.foc.filter(r => r.requestedDate.startsWith(o.period) && (canSeeAll(o) || r.employeeId === o.actorId));
  const reconciliation=serviceChargeReconciliation(period),allocation=reconciliation.rows,own=allocation.find(r=>r.employeeId===o.actorId);
  return { sample: true, period: o.period, foc: { issuedCount: foc.filter(r => ['issued', 'partially_redeemed', 'redeemed'].includes(r.status)).reduce((n, r) => n + r.quantity, 0), redeemedCount: foc.reduce((n, r) => n + focQuantity(r), 0), redeemedValue: amount(foc.reduce((n, r) => n + focQuantity(r) * cents(r.unitPrice), 0)), estimatedCost: amount(foc.reduce((n, r) => n + focQuantity(r) * cents(r.unitCost), 0)), pendingCount: foc.filter(r => r.status === 'requested').length }, serviceCharge: { pool: serviceChargePool(period), totalUnits: allocation.reduce((sum, r) => sum + r.units, 0), employeeEstimate: own?.allocation ?? null, status: period?.applicable===false?'not_used':period?.status || 'not_prepared', paid:reconciliation.paid,remaining:reconciliation.remaining,overpaid:reconciliation.overpaid,employeePaid:own?.paid??null,employeeRemaining:own?.remaining??null,period: o.period, revision: period?.revision || 0, employees: allocation.filter(r => r.eligible && r.units > 0).length } };
}
export function getFinancialView(input = {}) {
  const o = normalizeOptions(input), state = getFinancialState(o), period = state.periods[o.period];
  return { sample: true, policy: state.policy, employees: (canSeeAll(o) ? state.employees : state.employees.filter(p => p.id === o.actorId)).filter(p=>!nonStaffProfile(o,p)), foc: state.foc.filter(r => r.requestedDate.startsWith(o.period) && (canSeeAll(o) || r.employeeId === o.actorId)), period: period ? { ...period,payments:(period.payments||[]).map(p=>visiblePayment(p,o)).filter(p=>canSeeAll(o)||p.allocations.length), eligibility: canSeeAll(o) ? period.eligibility : period.eligibility.filter(r => r.employeeId === o.actorId), lockedAllocations: (period.lockedAllocations || []).filter(r => canSeeAll(o) || r.employeeId === o.actorId), history: (period.history || []).map(h => canSeeAll(o) ? h : { period: h.period, revision: h.revision, status: h.status, collected: h.collected, carryForward: h.carryForward, adjustment: h.adjustment, refunds: h.refunds, excluded: h.excluded, paymentReference:h.paymentReference,paymentCount:(h.payments||[]).filter(p=>(p.allocations||[]).some(r=>r.employeeId===o.actorId&&r.amount>0)).length }), events: (period.events || []).filter(e => canSeeAll(o) || !e.employeeId || e.employeeId === o.actorId) } : null, allocations: serviceChargeReconciliation(period).rows.filter(r => canSeeAll(o) || r.employeeId === o.actorId), summary: getFinancialSummary(o), canManageFOC: permitted(o.role, ['owner', 'finance']), canManagePool: permitted(o.role, ['owner', 'finance']), canManageEligibility: canSeeAll(o),canManagePolicy:permitted(o.role,['owner','finance']),canSeeAll: canSeeAll(o) };
}
function requireRole(o, roles) { if (!permitted(o.role, roles)) throw new Error('This action belongs to ' + roles.join(' / ') + '. Your demo role can view its own records.'); }
function requireNumber(value, name, min = 0, max = 100000000) { const n = Number(value); if (!Number.isFinite(n) || n < min || n > max) throw new Error(name + ' must be between ' + min + ' and ' + max + '.'); return n; }
function requireText(value, name) { const text = String(value || '').trim(); if (text.length < 3) throw new Error('Add a clear ' + name + ' (at least 3 characters).'); return text.slice(0, 600); }
function activeReserved(state, employeeId, month, exceptId) { return state.foc.filter(r => r.employeeId === employeeId && r.requestedDate.startsWith(month) && r.id !== exceptId && ['approved', 'issued', 'partially_redeemed', 'redeemed'].includes(r.status)).reduce((sum, r) => sum + cents(r.unitPrice) * r.quantity, 0); }
export function performFinancialAction(input, action, payload = {}) {
  const o = normalizeOptions(input), state = getFinancialState(o);
  const at = o.date + 'T10:' + String(30 + Math.floor(state.events.length / 60) % 30).padStart(2, '0') + ':' + String(state.events.length % 60).padStart(2, '0') + '+07:00';
  const operationId = String(payload.operationId || action + '-' + state.sequence + '-' + (state.events.length + 1));
  if (state.events.some(e => e.id === operationId)) return { state, duplicate: true };
  const event = { id: operationId, type: action, actorId: o.actorId, actorName: o.actorName, at, note: String(payload.reason || payload.note || '').slice(0, 600) };
  let changed;
  if(action==='policy.foc'){
    requireRole(o,['owner','finance']);const limit=amount(cents(requireNumber(payload.monthlyLimit,'Monthly reference-value limit',0,100000000)));event.note=requireText(payload.reason,'policy change reason');
    state.policyHistory||=[];state.policyHistory.push({at,actorId:o.actorId,policy:clone(state.policy),reason:event.note});state.policy.focRevision=Number(state.policy.focRevision||1)+1;state.policy.focVersion='SAMPLE-FOC-'+state.policy.focRevision;state.policy.focMonthlyLimit=limit;changed=state.policy;
  }else if(action==='policy.sc_usage'){
    requireRole(o,['owner','finance']);const period=state.periods[o.period];if(!period||!['draft','review','not_used'].includes(period.status))throw new Error('Service-charge usage can only change before approval.');
    if((period.payments||[]).length||period.history.some(h=>['approved','locked','partially_paid','paid'].includes(h.status)))throw new Error('This period already has approved or paid history. Keep it applicable and reconcile a correction revision.');
    const used=payload.used===true||payload.used==='true';event.note=requireText(payload.reason,'service-charge policy reason');
    state.policyHistory||=[];state.policyHistory.push({at,actorId:o.actorId,policy:clone(state.policy),reason:event.note});state.policy.serviceChargeUsed=used;period.applicable=used;period.status=used?'draft':'not_used';period.preparerId=o.actorId;period.preparerName=o.actorName;period.events.push(event);changed=period;
  }else if (action === 'foc.request') {
    const personId = canSeeAll(o) ? String(payload.employeeId || o.actorId) : o.actorId;
    const person = state.employees.find(p => p.id === personId); if (!person) throw new Error('Choose an employee from this property.');
    if(nonStaffProfile(o,person))throw new Error('The owner representative is not an employee eligible for this sample staff benefit. Choose an employee.');
    const quantity = requireNumber(payload.quantity, 'Quantity', 1, 50); if (!Number.isInteger(quantity)) throw new Error('Quantity must be a whole number.');
    const unitPrice = amount(cents(requireNumber(payload.unitPrice, 'Reference price', 0, 100000))), unitCost = amount(cents(requireNumber(payload.unitCost, 'Estimated unit cost', 0, 100000)));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.expiryDate || '') || payload.expiryDate < o.date) throw new Error('Choose an expiry on or after the demo date.');
    const purpose = requireText(payload.purpose, 'business purpose / benefit reason');
    const type = requireText(payload.type, 'benefit type');
    changed = { id: 'FOC-' + o.propertyId.toUpperCase() + '-' + String(++state.sequence).padStart(3, '0'), employeeId: person.id, employeeName: person.name, department: person.department, requestedBy: o.actorId, requesterName: o.actorName, beneficiary: String(payload.beneficiary || 'Employee'), beneficiaryName: String(payload.beneficiaryName || person.name).slice(0, 120), purpose, type, quantity, unitPrice, unitCost, status: 'requested', requestedDate: o.date, issueDate: null, expiryDate: payload.expiryDate, approvedBy: null, approvalPolicy: state.policy.focVersion, allowanceLimit: state.policy.focMonthlyLimit, events: [{ ...event, type: 'requested', quantity }] };
    state.foc.push(changed); event.recordId = changed.id;
  } else if (action.startsWith('foc.')) {
    requireRole(o, ['owner', 'finance']);
    changed = state.foc.find(r => r.id === payload.id); if (!changed) throw new Error('FOC record not found.');
    event.recordId = changed.id;
    if (action === 'foc.approve') {
      if (changed.status !== 'requested') throw new Error('Only pending requests can be approved.');
      if ([changed.requestedBy, changed.employeeId].includes(o.actorId)) throw new Error('A different approver must approve a request you made or benefit from.');
      if (changed.expiryDate < o.date) throw new Error('This request has expired. Create a new request with a valid date.');
      const reserved = activeReserved(state, changed.employeeId, changed.requestedDate.slice(0, 7), changed.id);
      if (reserved + changed.quantity * cents(changed.unitPrice) > cents(changed.allowanceLimit)) throw new Error('This exceeds the sample monthly allowance. Ask Finance to review the policy before issuing.');
      changed.status = 'approved'; changed.approvedBy = o.actorId; changed.approvalAt = at;
    } else if (action === 'foc.reject') {
      if (changed.status !== 'requested') throw new Error('Only pending requests can be declined.');
      event.note = requireText(payload.reason, 'decline reason'); changed.status = 'declined';
    } else if (action === 'foc.issue') {
      if (changed.status !== 'approved') throw new Error('Independent approval is required before issue.');
      if (changed.expiryDate < o.date) throw new Error('This approved request has expired.');
      changed.status = 'issued'; changed.issueDate = o.date;
    } else if (action === 'foc.redeem') {
      if (!['issued', 'partially_redeemed'].includes(changed.status)) throw new Error('Issue this benefit before recording consumption.');
      if (changed.expiryDate < o.date) throw new Error('This benefit has expired. Redemption is blocked.');
      const quantity = requireNumber(payload.quantity, 'Quantity redeemed', 1, changed.quantity - focQuantity(changed)); if (!Number.isInteger(quantity)) throw new Error('Quantity must be a whole number.');
      event.quantity = quantity; event.type = 'redeemed';
      changed.status = focQuantity(changed) + quantity === changed.quantity ? 'redeemed' : 'partially_redeemed';
    } else if (action === 'foc.reverse') {
      const quantity = requireNumber(payload.quantity, 'Quantity to reverse', 1, focQuantity(changed)); if (!Number.isInteger(quantity)) throw new Error('Quantity must be a whole number.');
      event.quantity = quantity; event.note = requireText(payload.reason, 'reversal reason'); event.type = 'reversed';
      changed.status = focQuantity(changed) - quantity > 0 ? 'partially_redeemed' : 'issued';
    } else if (action === 'foc.cancel') {
      if (focQuantity(changed) > 0) throw new Error('Reverse recorded consumption before cancelling.');
      if (['cancelled', 'declined'].includes(changed.status)) throw new Error('This request is already closed.');
      event.note = requireText(payload.reason, 'cancellation reason'); changed.status = 'cancelled';
    } else if (action === 'foc.expire') {
      if (changed.expiryDate >= o.date) throw new Error('The expiry date has not passed.');
      if (['cancelled', 'declined', 'redeemed'].includes(changed.status)) throw new Error('This record is already closed.');
      changed.status = 'expired';
    } else throw new Error('Unknown FOC action.');
    changed.events.push(event);
  } else if (action.startsWith('sc.')) {
    let period = state.periods[o.period];
    if (!period) { requireRole(o, ['owner', 'finance']); period = newPeriod(o,state.employees);period.applicable=state.policy.serviceChargeUsed!==false;period.status=period.applicable?'draft':'not_used';state.periods[o.period]=period; }
    changed=period;event.recordId='SC-'+o.period+'-r'+period.revision;if(period.applicable===false||period.status==='not_used')throw new Error('Service charge is not used by this business for this period.');
    if (action === 'sc.edit_pool') {
      requireRole(o, ['owner', 'finance']); if (!['draft', 'review'].includes(period.status)) throw new Error('Reopen a new revision before changing an approved statement.');
      for (const field of ['billed', 'collected', 'carryForward', 'adjustment', 'refunds', 'excluded']) if (payload[field] !== undefined) period[field] = amount(cents(requireNumber(payload[field], field, field === 'adjustment' ? -100000000 : 0)));
      if (serviceChargePool(period) < 0) throw new Error('The distributable pool cannot be negative.');
      period.preparerId = o.actorId; period.preparerName = o.actorName; period.status = 'draft'; event.note = requireText(payload.reason, 'change reason');
    } else if (action === 'sc.edit_eligibility') {
      requireRole(o, ['owner', 'finance', 'hr']); if (!['draft', 'review'].includes(period.status)) throw new Error('Reopen a new revision before changing eligibility.');
      const row = period.eligibility.find(r => r.employeeId === payload.employeeId); if (!row) throw new Error('Employee is not in this period.');
      row.eligible = payload.eligible === true || payload.eligible === 'true' || payload.eligible === 'on';
      row.hours = requireNumber(payload.hours, 'Eligible hours', 0, 744); row.points = requireNumber(payload.points, 'Points', 0, 20); row.note = requireText(payload.reason, 'eligibility reason');
      period.preparerId = o.actorId; period.preparerName = o.actorName; period.status = 'draft'; event.employeeId = row.employeeId;
    } else if (action === 'sc.submit') {
      requireRole(o, ['owner', 'finance', 'hr']); if (period.status !== 'draft') throw new Error('Only a draft can be sent for review.');
      if (!allocateServiceCharge(period).some(r => r.units > 0)) throw new Error('Add eligible hours before review.'); period.status = 'review';
    } else if (action === 'sc.approve') {
      requireRole(o, ['owner', 'finance']); if (period.status !== 'review') throw new Error('Send this draft for review first.');
      if (period.preparerId === o.actorId) throw new Error('A different Finance or owner reviewer must approve this revision.');
      if (!allocateServiceCharge(period).some(r => r.units > 0)) throw new Error('This pool has no eligible employee units.');
      if(serviceChargeReconciliation(period).overpaid>0)throw new Error('This correction would allocate less than an employee has already received. Reconcile the prior payment before approving.');
      period.status = 'approved'; period.approvedBy = o.actorId; period.approvedAt = at;
    } else if (action === 'sc.lock') {
      requireRole(o, ['owner', 'finance']); if (period.status !== 'approved') throw new Error('Independent approval is required before locking.');
      period.status='locked';period.lockedAt=at;period.lockedAllocations=allocateServiceCharge(period);const totals=serviceChargeReconciliation(period);if((period.payments||[]).length)period.status=totals.remaining>0?'partially_paid':'paid';
    } else if (action === 'sc.pay') {
      requireRole(o,['owner','finance']);if(!['locked','partially_paid'].includes(period.status))throw new Error('Lock the approved statement before recording payment.');
      const reference=requireText(payload.reference,'demo payment reference');if((period.payments||[]).some(p=>p.reference.toLowerCase()===reference.toLowerCase()))throw new Error('That payment reference is already recorded. Use a different reference for a new payment.');
      const totals=serviceChargeReconciliation(period),value=requireNumber(payload.amount===undefined?totals.remaining:payload.amount,'Payment amount',0.01,totals.remaining),paidCents=cents(value);if(Math.abs(amount(paidCents)-value)>0.0000001)throw new Error('Payment amount supports at most two decimal places.');
      const payment={id:'SC-PAY-'+o.propertyId+'-'+(++state.sequence),revision:period.revision,reference,amount:amount(paidCents),at,actorId:o.actorId,actorName:o.actorName,allocations:paymentShares(totals.rows,paidCents)};
      period.payments||=[];period.payments.push(payment);period.paymentReference=reference;period.paidAt=at;period.status=serviceChargeReconciliation(period).remaining>0?'partially_paid':'paid';event.amount=payment.amount;event.paymentId=payment.id;event.note='Demonstration payment record only. No bank instruction was sent.';
    } else if (action === 'sc.reopen') {
      requireRole(o, ['owner', 'finance']); if (!['approved','locked','partially_paid','paid'].includes(period.status)) throw new Error('This period is already editable.');
      event.note = requireText(payload.reason, 'revision reason');
      const snapshot = clone(period); delete snapshot.history;
      period.history.push(snapshot); period.revision++; period.status = 'draft'; period.preparerId = o.actorId; period.preparerName = o.actorName; period.approvedBy = null; period.approvedAt = null; period.lockedAt=null;delete period.lockedAllocations; // Prior payment records remain cumulative across revisions.
    } else throw new Error('Unknown service-charge action.');
    period.events.push(event);
  } else throw new Error('Unknown financial action.');
  state.events.push(event); state.updatedAt = at; storeState(o, state); return { state: clone(state), record: clone(changed), duplicate: false };
}
export function resetFinancialDemo(input) { const o = normalizeOptions(input); requireRole(o, ['owner']); const state = seed(o); storeState(o, state); return clone(state); }
