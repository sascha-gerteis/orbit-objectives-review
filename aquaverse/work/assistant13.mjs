/* ORBIT 13: read-only, role-scoped answers calculated from the displayed demo records. */
import {DEPARTMENTS,getRegistry,getDailyOperations,parkSummary,departmentFor,recordsForDepartment} from './domain11.mjs';
import {DEMO_DATE,DEMO_NOW,DEMO_LABEL,staffingSummary,staffStatus,leaveToday,currentShift,capability} from './operations12.mjs';
import {getFinancialView,focQuantity} from '../../shared12/financial-model.mjs';
import {financeSnapshot13} from './finance11.mjs';

const money=n=>'฿'+Number(n||0).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const number=n=>Number(n||0).toLocaleString('en-GB');
const date=x=>new Date(x).toLocaleString('en-GB',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const closed=x=>['accepted','Closed','Resolved','Cancelled','cancelled','completed'].includes(x.status);
const trim=(x,n=230)=>String(x||'').slice(0,n);
const words=q=>String(q||'').normalize('NFKC').toLowerCase().replace(/[’']/g,'').trim();
const note='Demo records · '+DEMO_LABEL+'. No live HR, bank, camera or accounting feed.';
const denied=message=>({supported:true,title:'This is outside your workspace',lines:[message],metrics:[],links:[],sources:['Role permissions'],note});

export function answerParkQuestion(question,{state:s,owner=false,financialOptions={}}={}){
 const q=words(question),actor=s.actor,people=s.people||[],publicPeople=s.demoPeople||people;
 const person=id=>publicPeople.find(p=>p.id===id),name=id=>person(id)?.name||id||'Unassigned';
 const named=publicPeople.filter(p=>[p.name,p.nameTh,p.id].filter(Boolean).some(v=>q.includes(words(v))||words(v).split(' ').some(w=>w.length>3&&new RegExp('(^|[^a-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^a-z])').test(q))));
 const namedOther=named.some(p=>p.id!==actor.id);
 const mine=/\b(my|me|i|mine)\b|ของฉัน|ของผม/.test(q);
 const out=(title,lines=[],metrics=[],links=[],sources=[])=>({supported:true,title,lines,metrics,links,sources,note});
 const link=(label,section,panel='')=>({label,section,panel});
 const taskLink=link(owner?'Open all tasks':'Open my tasks',owner?'Tasks':'Today');
 const financeLink=panel=>link(panel==='foc'?(owner?'Open staff FOC':'Open my FOC'):(owner?'Open service charge':'Open my statement'),owner?'Money':'My Tools',panel);
 const financeRole=owner?'owner':actor.departmentId==='finance'?'finance':actor.departmentId==='people'&&capability(actor,'leave.all')?'hr':'employee';
 const financial=()=>getFinancialView({...financialOptions,industry:'park',propertyId:'aquaverse',date:DEMO_DATE,actorId:actor.id,actorName:actor.name,role:financeRole,employees:publicPeople});
 const financeAllowed=owner||capability(actor,'finance.edit');
 const commercialAllowed=owner||['sales','marketing','events','finance','management'].includes(actor.departmentId);
 const ownOrVisibleTasks=()=>s.tasks.filter(t=>!mine||owner||t.employeeId===actor.id).filter(t=>!named.length||named.some(p=>p.id===t.employeeId));
 if(!q)return out('What would you like to know?',['Type a question about your current work, people, leave, FOC, service charge or the park.']);
 if(/\b(hi|hello|hey|help)\b|สวัสดี/.test(q)&&q.length<35)return out('Ask a question in your own words',[owner?'Try “Who is on leave today?”, “Who used FOC and how much?”, “What is the service charge this month?” or “Which tasks are overdue?”':'Try “What should I do next?”, “What is my service charge?”, “When is my shift?” or “What should I learn?”','Answers are calculated from the current demo records. You can open the sources beneath each answer.']);
 const how=/\b(how|where|can i|steps?|guide)\b|วิธี|อย่างไร|ตรงไหน/.test(q);
 if(how&&/request.*leave|apply.*leave|book.*leave|ลางาน/.test(q))return out('Request leave in three steps',['Open Schedule (employees) or People → Leave (management), then choose Request leave.','Enter exact start and end times, the leave type and a reason.','Submit for review. Pending leave does not remove a person from the roster; an approved request shows its named cover.'],[],[link('Open leave',owner?'People':'Schedule',owner?'leave':'')],['Leave workflow']);
 if(how&&/assign|create.*task|delegate|มอบหมาย/.test(q))return out('Assign work with a clear outcome',owner||capability(actor,'task.assign')?['Choose Assign work. Select the employee and a published shift.','Describe the task, required result, deadline and reviewer. Add a checklist or learning focus when needed.','Save once. The employee sees the same task in Today and submits it back for review.']:['Your supervisor assigns work. Open a task to start it, complete its checklist, submit evidence or ask for help.'],[],[taskLink],['Task assignment and review workflow']);
 if(how&&/submit|finish|complete|ส่งงาน|สรุปงาน/.test(q))return out('Finish and hand over your work',['Open a task, complete the required checklist, then choose Submit work and describe the result.','Submission sends the task to its named reviewer. Only acceptance marks it accepted.','Use Finish my day for achievements, learning and any blockers. This update does not approve tasks or authorize attraction opening.'],[],[taskLink],['Task and daily-update workflow']);
 const benefitQuestion=/foc|complimentary|free\s*(?:of\s*charge|tickets?)|service\s*[- ]?charge|servicecharge|เซอร์วิส|ค่าบริการ|บัตรฟรี/.test(q);
 const explicitDate=q.match(/\b20\d{2}-\d{2}-\d{2}\b/)?.[0],explicitMonth=q.match(/\b20\d{2}-\d{2}\b/)?.[0],explicitYear=q.match(/\b20\d{2}\b/)?.[0],decemberDay=q.match(/\b(\d{1,2})\s*dec(?:ember)?\b/)?.[1]||q.match(/\bdec(?:ember)?\s*(\d{1,2})\b/)?.[1];
 const anotherBenefitPeriod=benefitQuestion&&(/last\s*month|previous\s*month|next\s*month|november|january|february|march|april|may\s+20|june|july|august|september|october|เดือนที่แล้ว|เดือนหน้า/.test(q)||explicitMonth&&explicitMonth!=='2026-12'||explicitYear&&explicitYear!=='2026'||/\b(?:nov|jan|feb|mar|apr|jun|jul|aug|sep|oct)\b|last\s*year/.test(q));
 const anotherOperatingDate=!benefitQuestion&&(/yesterday|tomorrow|last\s*week|last\s*month|previous\s*month|เมื่อวาน|พรุ่งนี้|เดือนที่แล้ว/.test(q)||explicitDate&&explicitDate!==DEMO_DATE||decemberDay&&Number(decemberDay)!==21)&&!/forecast|projection|cash|next\s*year|ประมาณการ|เงินสด/.test(q);
 if(anotherBenefitPeriod||anotherOperatingDate)return out('That requested period is not calculated in this view',[anotherBenefitPeriod?'The available benefit ledger is December 2026. I will not substitute this month’s FOC or service-charge figures for another month.':'The operating answers use 21 December 2026 at 10:30 Bangkok. I will not report those numbers as if they were for a different day or month.','Open the source records to inspect the recorded dates. There is no live historical data connection in this demonstration.'],[],[benefitQuestion?financeLink(/foc|complimentary|free|บัตรฟรี/.test(q)?'foc':'service-charge'):link('Open dated records',owner?'Reports':'Schedule')],['Sample date and available period']);
 if(/foc|complimentary|free\s*(?:of\s*charge|tickets?)|สิทธิ.*ฟรี|บัตรฟรี/.test(q)){
  const f=financial();if(namedOther&&!f.canSeeAll)return denied('You can view your own FOC requests and usage. Other employees’ benefit transactions are not available in your role.');
  let rows=f.foc.filter(r=>!named.length||named.some(p=>p.id===r.employeeId));if(mine)rows=rows.filter(r=>r.employeeId===actor.id);
  const used=rows.filter(r=>focQuantity(r)>0),units=used.reduce((n,r)=>n+focQuantity(r),0),value=used.reduce((n,r)=>n+focQuantity(r)*r.unitPrice,0),cost=used.reduce((n,r)=>n+focQuantity(r)*r.unitCost,0);
  return out((f.canSeeAll&&!mine?'Staff FOC used':'Your FOC used')+' · December 2026',[
   ...(used.length?used.slice(0,8).map(r=>`${r.employeeName}: ${focQuantity(r)} ${r.type.toLowerCase()} unit(s) used · reference value ${money(focQuantity(r)*r.unitPrice)} · estimated cost ${money(focQuantity(r)*r.unitCost)} (${r.id}).`):['No redeemed FOC units are recorded for this selection. Issued or pending entitlements are not counted as used.']),
   `${rows.filter(r=>r.status==='requested').length} request(s) awaiting approval. Reference value and estimated consumption cost are separate; neither is automatically lost revenue.`
  ],[['Used units',number(units)],['Used reference value',money(value)],['Estimated cost',money(cost)]],[financeLink('foc')],used.length?used.map(r=>r.id):['FOC request / redemption ledger']);
 }
 if(/service\s*[- ]?charge|servicecharge|เซอร์วิส|ค่าบริการ|ส่วนแบ่ง/.test(q)){
  const f=financial(),z=f.summary.serviceCharge;if(namedOther&&!f.canSeeAll)return denied('You can read your own service-charge statement. Another employee’s allocation and payment details are private to authorized Finance or HR roles.');
  if(z.status==='not_used')return out('Service charge is not used',['The sample operator policy marks service charge as not used. No pool or employee allocation is calculated.'],[],[financeLink('service-charge')],['Service-charge policy']);
  const rows=f.allocations.filter(r=>(!mine||r.employeeId===actor.id)&&(!named.length||named.some(p=>p.id===r.employeeId)));
  const personal=!f.canSeeAll||mine||named.length;
  const metrics=personal?rows.flatMap(r=>[['My allocation',money(r.allocation)],['Recorded paid',money(r.paid)],['Remaining',money(r.remaining)]]).slice(0,6):[['Distributable pool',money(z.pool)],['Recorded paid',money(z.paid)],['Remaining',money(z.remaining)]];
  return out('Service charge · December 2026',[
   `Status: ${String(z.status).replaceAll('_',' ')} · revision ${z.revision}. ${['draft','review'].includes(z.status)?'These amounts are draft estimates, not approved payroll.':'Recording a demo payment does not send money.'}`,
   ...(personal?rows.map(r=>`${r.name}: ${r.hours} eligible hours × ${r.points} point(s) = ${r.units} units; share ${money(r.allocation)}, paid ${money(r.paid)}, remaining ${money(r.remaining)}.`):[`${number(z.employees)} employees have positive eligible units. The collected pool is allocated by eligible hours × points, with exact-cent rounding.`]),
   'This is a configurable illustrative policy; Aquaverse’s actual policy has not been supplied.'
  ],metrics,[financeLink('service-charge')],['Service-charge period 2026-12 · revision '+z.revision]);
 }
 if(/leave|absen|holiday|off\s*today|ลาวันนี้|ใครลา|ลางาน/.test(q)){
  if(!owner&&namedOther&&!capability(actor,'leave.all')&&!named.every(p=>p.id===actor.id||(actor.subordinateIds||[]).includes(p.id)))return denied('Other employees’ private leave records are not available in your role. You can view your own requests and published team responsibilities.');
  const relevant=(s.leave||[]).filter(l=>(!mine||l.employeeId===actor.id)&&(!named.length||named.some(p=>p.id===l.employeeId)));
  const leaves=leaveToday({...s,leave:relevant}),current=leaves.filter(l=>Date.parse(l.start)<=Date.parse(DEMO_NOW)&&Date.parse(l.end)>Date.parse(DEMO_NOW)),pending=relevant.filter(l=>l.status==='Pending');
  return out(new Set(leaves.map(l=>l.employeeId)).size+' people on approved leave today',[
   ...leaves.map(l=>`${name(l.employeeId)} · ${person(l.employeeId)?.department||''} · ${date(l.start)} to ${date(l.end)}. ${l.coverId?'Cover: '+name(l.coverId):l.requiresCover?'Cover is not assigned.':'No cover required.'}`),
   !leaves.length?'No approved leave overlaps today in this authorized selection. Pending requests and off-roster days are different.':`${new Set(current.map(l=>l.employeeId)).size} are away at the sample time of 10:30 Bangkok; the total above includes partial-day and overnight leave.`,
   `${pending.length} pending request(s) in this selection.`
  ],[['Approved today',number(new Set(leaves.map(l=>l.employeeId)).size)],['Away now',number(new Set(current.map(l=>l.employeeId)).size)],['Pending requests',number(pending.length)]],[link('Open leave records',owner?'People':'Schedule',owner?'leave':'')],relevant.length?relevant.map(r=>r.id):['Authorized leave register']);
 }
 if(/cover|understaff|gap|ทดแทน|คนไม่พอ/.test(q)){
  const leaves=leaveToday(s).filter(l=>l.requiresCover),gaps=leaves.filter(l=>!l.coverId);
  return out(gaps.length+' leave coverage gap'+(gaps.length===1?'':'s'),leaves.map(l=>`${name(l.employeeId)} (${person(l.employeeId)?.department}): ${l.coverId?'covered by '+name(l.coverId):'no named cover'} · ${date(l.start)}–${date(l.end)}.`).concat('These are recorded leave-cover gaps. They do not certify that every safety post or qualification requirement is satisfied.'),[['Recorded gaps',number(gaps.length)],['Named cover',number(leaves.length-gaps.length)]],[link('Open named coverage',owner?'People':'Schedule',owner?'coverage':'')],leaves.map(l=>l.id));
 }
 if(/attendance|on\s*duty|working\s*(?:now|today)|clock|shift|schedule|roster|เข้าเวร|ทำงานวันนี้|ลงเวลา|ตาราง/.test(q)){
  if(owner&&!mine&&!named.length){const st=staffingSummary(s);return out('Who is working now',Object.entries(st.counts).map(([label,n])=>`${label}: ${n}.`).concat('A missing clock record remains “Attendance not recorded”; it is not counted as absence.'),[['On duty',number(st.counts['On duty'])],['Scheduled later',number(st.counts['Scheduled later'])],['Unrecorded',number(st.counts['Attendance not recorded'])]],[link('Open attendance and names','People','attendance')],['Published shifts','Attendance','Approved leave']);}
  const targets=named.length?named.filter(p=>people.some(v=>v.id===p.id)):[actor];if(named.length&&!targets.length)return denied('That person’s shift and attendance are outside your authorized view.');
  return out('Shift and availability',targets.map(p=>{const sh=currentShift(s,p.id);return `${p.name}: ${staffStatus(s,p)}. ${sh?'Shift '+date(sh.start)+'–'+date(sh.end)+' at '+sh.location+'. Supervisor: '+name(sh.supervisorId)+'.':'No assigned shift is recorded.'}`;}),[],[link(owner?'Open attendance':'Open my schedule',owner?'People':'Schedule',owner?'attendance':'')],['Published shifts and attendance']);
 }
 if((named.length&&/who|what.*do|ใคร|ทำอะไร/.test(q)||/org|hierarchy|report.*to|who.*(?:responsible|manager|supervisor)|who does what|employees?|staff|team|department|พนักงาน|หัวหน้า|แผนก/.test(q))&&!(/task|work|learn|help|เรียน|งาน/.test(q)&&!named.length)){
  const dept=DEPARTMENTS.find(d=>q.includes(d.id)||q.includes(d.name.toLowerCase()));
  const targets=named.length?named:mine?[actor]:dept?publicPeople.filter(p=>p.departmentId===dept.id):owner?publicPeople.filter(p=>p.id==='mgr'||p.id==='EMP-001'||p.managerId==='EMP-001'):[actor,...people.filter(p=>p.id===actor.managerId)];
  return out(named.length?'People and responsibilities':owner?'Organization and reporting lines':'Your reporting line',targets.slice(0,10).map(p=>`${p.name} · ${p.role} · ${p.department}. Reports to ${p.managerId?name(p.managerId):'Owner / board'}.`).concat(targets.length>10?['Showing the first 10 matches. Open the directory for the full list.']:[]).concat('Positions and names are fictional sample profiles; this is not Aquaverse’s confirmed organization.'),owner?[['Employee profiles',number(publicPeople.filter(p=>p.active&&p.id!=='mgr').length)],['Departments',number(DEPARTMENTS.length)]]:[],[link(owner?'Open organization chart':'Open my team',owner?'People':'My Team',owner?'org':'')],['Employee directory and manager relationships']);
 }
 if(/incident|security|cameras?|cctv|case|patrol|เหตุการณ์|กล้อง|ความปลอดภัย/.test(q)){
  if(/camera|cctv|กล้อง/.test(q))return out('No live cameras are connected',['The camera page is a readiness inventory. It does not show a live feed or run automated incident detection.','Use Report an Issue for a case and your established emergency process for immediate danger.'],[['Live feeds','0']],[link('Open security',owner?'Security':'My Tools',owner?'':'department')],['Camera connection status']);
  const rows=(s.incidents||[]).filter(r=>!['Closed','Resolved'].includes(r.status));return out(rows.length+' active cases in your view',rows.slice(0,8).map(r=>`${r.id}: ${r.title} · ${r.status} · ${r.location} · assigned to ${name(r.assigneeId)}.`).concat(rows.length?[]:['No active cases are recorded in this role.']).concat('Only cases available to this selected role are included. Case closure and qualified attraction release are separate.'),[['Active cases',number(rows.length)],['High / critical',number(rows.filter(r=>['high','critical'].includes(r.severity)).length)]],[link('Open incident queue',owner?'Security':'My Team')],rows.map(r=>r.id));
 }
 if(/forecast|projection|cash|budget|revenue|profit|finance|income|cost|รายได้|กำไร|ประมาณการ|เงินสด/.test(q)&&!/pipeline|leads?/.test(q)){
  if(!financeAllowed)return denied('The park-wide financial forecast and cash plan require Finance or management access. Your own FOC and service-charge statements remain available.');
  const m=financeSnapshot13(getDailyOperations());
  if(/cash|เงินสด/.test(q))return out('13-week cash forecast',[`${m.cash.start} to ${m.cash.end} · ${m.assumptions.label||m.scenario} assumptions.`,`Opening cash ${money(m.cash.totals.openingCash)}, collections ${money(m.cash.totals.collections)}, operating payments ${money(m.cash.totals.operatingPayments)}, capital ${money(m.cash.totals.capex)}.`,'Opening balances and timing are editable assumptions, not live bank balances.'],[['Lowest cash',money(m.cash.minimum)],['Closing cash',money(m.cash.totals.closingCash)],['Cash target',money(m.cashInputs.minimumCash)]],[link('Open cash plan','Money','plan')],['Saved finance scenario','Daily operating closes','Cash and capital assumptions']);
  if(/forecast|projection|budget|next\s*year|ประมาณการ/.test(q))return out('12-month financial projection',[`${m.forecast.months[0]?.month} to ${m.forecast.months.at(-1)?.month} · ${m.scenario} scenario.`,`Projected attendance: ${number(m.forecast.totals.attendance)}. Budget revenue is independently ${money(m.budget.totals.revenue)}.`,'The forecast uses the current saved visitor, spending, operating-calendar and cost assumptions. Tax, debt service and depreciation are not modeled.'],[['Projected revenue',money(m.forecast.totals.revenue)],['Operating costs',money(m.forecast.totals.operatingCosts)],['Operating result',money(m.forecast.totals.operatingProfit)]],[link('Open forecast and assumptions','Money','plan')],['Saved finance scenario','Daily operating closes']);
  const p=parkSummary(30);return out('Recorded financial result · 30 closed days',[`${p.start} to ${p.end}. These are closed sample records, not today’s cash or live sales.`,`Recorded visits: ${number(p.attendance)}; average spend per visitor ${money(p.spend)}.`], [['Revenue',money(p.revenue)],['Operating costs',money(p.cost)],['Operating result',money(p.result)]],[link('Open actuals and projections','Money','plan')],['Daily operating close']);
 }
 if(/sales|pipeline|leads?|quotes?|quotations?|bookings?|group\s*visits?|marketing|campaign|ยอดขาย|ลูกค้า|การตลาด/.test(q)){
  if(!commercialAllowed)return denied('Sales and marketing records are available to the relevant commercial teams and management. Your own assigned work is still available in Today.');
  const r=getRegistry();if(/market|campaign|การตลาด/.test(q)){const rows=r.campaigns.rows,spend=rows.reduce((n,x)=>n+Number(x.spend||0),0);return out('Marketing campaign summary',[`${rows.length} sample campaigns; recorded spend ${money(spend)}.`,...rows.slice(0,5).map(x=>`${x.name||x.title} · ${x.status||'status not recorded'} · ${money(x.spend)} spend.`),'Campaign attribution and sales pipeline are not accounting revenue.'],[['Campaigns',number(rows.length)],['Spend',money(spend)]],[link('Open marketing',owner?'Sales & Marketing':'My Tools')],rows.map(x=>x.id));}
  const rows=r.leads.rows.filter(x=>!['Won','Lost'].includes(x.status)),value=rows.reduce((n,x)=>n+Number(x.value||0),0),bookings=r.bookings.rows.filter(x=>x.date>=DEMO_DATE&&x.status!=='Cancelled');return out('Sales pipeline and upcoming visits',[`${rows.length} open opportunities worth ${money(value)}. This is pipeline value, not earned revenue.`,...rows.slice(0,5).map(x=>`${x.name||x.company||x.title} · ${x.status} · ${money(x.value)}.`),`${bookings.length} upcoming group bookings in the register.`],[['Open pipeline',money(value)],['Open opportunities',number(rows.length)],['Upcoming bookings',number(bookings.length)]],[link('Open sales workspace',owner?'Sales & Marketing':'My Tools')],rows.map(x=>x.id));
 }
 if(/learn|training|goal|เรียน|เป้าหมาย/.test(q)){
  const tasks=ownOrVisibleTasks().filter(t=>!closed(t)),learning=tasks.filter(t=>t.learning);return out('Learning attached to your work',learning.slice(0,6).map(t=>`${t.learning} — apply it in “${t.title}”. ${t.apply||''}`).concat(!learning.length?['No learning focus is assigned to the current open tasks. Ask your supervisor to add a practical learning goal.']:[]),[['Learning tasks',number(learning.length)]],[taskLink],learning.map(t=>t.id));
 }
 if(/help|blocked|stuck|support|ติดขัด|ช่วย/.test(q)){
  const rows=(s.help||[]).filter(h=>h.status==='open');return out(rows.length+' open requests for help',rows.slice(0,8).map(h=>`${name(h.employeeId)}: ${trim(h.message)} (${h.taskId}).`).concat(!rows.length?['No open help requests are recorded in this workspace.']:[]),[['Open help requests',number(rows.length)]],[taskLink],rows.map(h=>h.id));
 }
 if(/approvals?|decisions?|approve|อนุมัติ/.test(q)&&!/task|work|งาน/.test(q)){
  const work=s.tasks.filter(t=>t.status==='submitted'&&(owner||t.reviewerId===actor.id)),leave=(s.leave||[]).filter(l=>l.status==='Pending'&&(owner||l.approverId===actor.id||capability(actor,'leave.all'))),purchases=(s.purchases||[]).filter(p=>p.status==='Pending approval'&&(owner||capability(actor,'purchase.approve'))),total=work.length+leave.length+purchases.length;
  return out(total+' decisions waiting in your view',[...work.slice(0,4).map(t=>'Work review: '+t.title+' · '+name(t.employeeId)+' ('+t.id+').'),...leave.slice(0,4).map(l=>'Leave: '+name(l.employeeId)+' · '+date(l.start)+'–'+date(l.end)+' ('+l.id+').'),...purchases.slice(0,4).map(p=>'Purchase: '+(p.name||p.title)+' ('+p.id+').')].concat(!total?['No pending decision is recorded for your role.']:[]).concat('Open each request to inspect evidence and record a decision. Asking ORBIT never approves a request.'),[['Work reviews',number(work.length)],['Leave requests',number(leave.length)],['Purchases',number(purchases.length)]],[link(owner?'Open all approvals':'Open my reviews',owner?'Approvals':'Today')],[...work,...leave,...purchases].map(r=>r.id));
 }
 if(/task|work|next|do\s*today|attention|overdue|approv|decision|งาน|ค้าง|อนุมัติ/.test(q)){
  let rows=ownOrVisibleTasks().filter(t=>!closed(t));if(/overdue|late|เกินกำหนด/.test(q))rows=rows.filter(t=>Date.parse(t.due)<Date.parse(DEMO_NOW));if(/review|approv|decision|อนุมัติ/.test(q))rows=rows.filter(t=>t.status==='submitted');
  rows.sort((a,b)=>({urgent:0,high:1,normal:2}[a.priority]??3)-({urgent:0,high:1,normal:2}[b.priority]??3)||Date.parse(a.due)-Date.parse(b.due));
  return out(rows.length+' matching open tasks',rows.slice(0,6).map(t=>`${t.title} · ${name(t.employeeId)} · ${String(t.status).replaceAll('_',' ')} · due ${date(t.due)} · reviewer ${name(t.reviewerId)} (${t.id}).`).concat(!rows.length?['No tasks match this question in your authorized workspace.']:[]).concat(rows.length>6?['Showing the six highest-priority matches. Open the full task queue to filter every matching record.']:[]),[['Matching work',number(rows.length)],['Urgent',number(rows.filter(t=>t.priority==='urgent').length)],['Awaiting review',number(rows.filter(t=>t.status==='submitted').length)]],[taskLink],rows.slice(0,6).map(t=>t.id));
 }
 if(/attraction|rides?|ready|open|park|เครื่องเล่น|สวน/.test(q)){
  const p=parkSummary(30),r=getRegistry().attractions.rows;return out('Attraction readiness in the sample register',r.filter(x=>x.status!=='Operating sample').slice(0,6).map(x=>`${x.name}: ${x.status}.`).concat('Task acceptance does not release a ride. Qualified operational approval remains a separate process.'),[['Operating sample',number(p.operating)+' / '+p.attractions],['Maintenance holds',number(p.holds)],['Awaiting opening review',number(p.awaitingOpening)]],[link('Open park operations',owner?'Operations':'My Tools')],['Attraction readiness register']);
 }
 return {supported:false,title:'I do not have a reliable record answer yet',lines:['Try asking about leave, attendance, employees, tasks, FOC, service charge, security, sales or financial projections.','A live AI service can be connected separately for broader questions; the static demo never invents an answer or claims a live connection.'],metrics:[],links:[],sources:[],note};
}

export function safeAssistantContext13(s,owner){
 const own=s.tasks.filter(t=>owner||t.employeeId===s.actor.id);
 return {product:'ORBIT Aquaverse',dataMode:'fictional demo',asOf:DEMO_LABEL,role:s.actor.role,department:s.actor.department,scope:owner?'management':'own work only',openTasks:own.filter(t=>!closed(t)).length,tasks:own.filter(t=>!closed(t)).slice(0,5).map(t=>({title:trim(t.title,160),status:t.status,due:t.due})),capabilities:['Tasks and evidence','Published schedules','Leave requests','FOC redemption ledger','Service-charge statements','Role-scoped incident records'],limits:['No live systems connected','No emergency or attraction release authority','No data beyond this supplied context']};
}
