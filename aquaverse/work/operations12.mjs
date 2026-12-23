import {validateRecordingReference14} from './recording-samples14.mjs';
/* ORBIT Aquaverse 12. Fictional, configurable operating model. No live HR, security or safety system. */
export const DEMO_DATE='2026-12-21';
export const DEMO_NOW='2026-12-21T03:30:00.000Z';
export const DEMO_LABEL='21 December 2026 · 10:30 · Bangkok';
export const LEADS={management:'EMP-001',operations:'EMP-003',lifeguards:'EMP-015',admissions:'EMP-027',guest:'EMP-035',engineering:'EMP-043',water:'EMP-053',services:'EMP-058',security:'EMP-066',food:'EMP-073',retail:'EMP-083',sales:'EMP-088',marketing:'EMP-093',events:'EMP-098',people:'EMP-102',finance:'EMP-107',purchasing:'EMP-112',it:'EMP-117'};
const FUNCTION_PARENTS={operations:'EMP-001',lifeguards:'EMP-001',engineering:'EMP-001',security:'EMP-001',food:'EMP-001',sales:'EMP-001',finance:'EMP-001',admissions:'EMP-003',guest:'EMP-003',services:'EMP-003',water:'EMP-043',retail:'EMP-073',marketing:'EMP-088',events:'EMP-088',people:'EMP-107',purchasing:'EMP-107',it:'EMP-107'};
const TITLES={mgr:'Owner representative','EMP-001':'Park Director / General Manager','EMP-003':'Head of Park Operations & Guest Experience','EMP-015':'Head of Aquatic Safety','EMP-043':'Head of Technical Services','EMP-066':'Head of Security','EMP-073':'Head of F&B and Retail','EMP-088':'Head of Sales, Marketing & Events','EMP-107':'Head of Finance & Business Support'};
export const bkkTime=(date,time)=>new Date(date+'T'+time+':00+07:00').toISOString();
export const overlaps=(a,b)=>Date.parse(a.start)<Date.parse(b.end)&&Date.parse(a.end)>Date.parse(b.start);
export const capability=(actor,key)=>!!actor?.capabilities?.includes(key)||actor?.capabilities?.includes('*');
export function managementScope(actor,person){return !!person&&(actor?.id!==person.id)&&(capability(actor,'people.all')||(actor?.subordinateIds||[]).includes(person.id));}
export function currentShift(s,id,date=DEMO_DATE,now=DEMO_NOW){const shifts=(s.shifts||[]).filter(x=>x.employeeId===id);return shifts.find(x=>Date.parse(x.start)<=Date.parse(now)&&Date.parse(x.end)>Date.parse(now))||shifts.filter(x=>x.workDate===date).sort((a,b)=>a.start.localeCompare(b.start))[0]||shifts.filter(x=>x.start>now).sort((a,b)=>a.start.localeCompare(b.start))[0];}
export const onLeave=(s,id,at=DEMO_NOW)=>(s.leave||[]).some(l=>l.employeeId===id&&l.status==='Approved'&&Date.parse(l.start)<=Date.parse(at)&&Date.parse(l.end)>Date.parse(at));
export function leaveToday(s,date=DEMO_DATE){const window={start:bkkTime(date,'00:00'),end:new Date(Date.parse(bkkTime(date,'00:00'))+86400000).toISOString()};return (s.leave||[]).filter(l=>l.status==='Approved'&&overlaps(l,window));}
export function staffStatus(s,p,at=DEMO_NOW){
 if(p.id==='mgr')return 'Owner access';
 if(!p.active)return 'Inactive';
 if(onLeave(s,p.id,at))return 'On approved leave';
 const shifts=(s.shifts||[]).filter(sh=>sh.employeeId===p.id&&sh.workDate===DEMO_DATE);
 const shift=shifts.find(sh=>Date.parse(sh.start)<=Date.parse(at)&&Date.parse(sh.end)>Date.parse(at));
 if(!shift)return shifts.some(sh=>Date.parse(sh.start)>Date.parse(at))?'Scheduled later':shifts.length?'Shift finished':'Off roster';
 const attendance=(s.attendance||[]).find(r=>r.employeeId===p.id&&r.date===DEMO_DATE);
 return attendance?.status==='Present'?'On duty':attendance?.status==='Absent'?'Absent':'Attendance not recorded';
}
export function staffingSummary(s){const people=(s.people||[]).filter(p=>p.active&&p.id!=='mgr');const counts={};for(const p of people){const key=staffStatus(s,p);counts[key]=(counts[key]||0)+1;}const leaves=leaveToday(s);return {people:people.length,counts,leave:leaves,leavePeople:new Set(leaves.map(l=>l.employeeId)).size,pending:(s.leave||[]).filter(l=>l.status==='Pending').length,coverageGaps:leaves.filter(l=>l.requiresCover&&!l.coverId).length};}
export const PURCHASE_SEED_ITEMS=['Life jackets','Rescue tubes','Wristbands','Chlorine supplies','Pump seals','Food packaging'];
export function sampleSupplyDepartment(item){const text=String(item||'').toLowerCase();if(/life jackets|rescue tubes/.test(text))return 'lifeguards';if(/chlorine/.test(text))return 'water';if(/pump seals/.test(text))return 'engineering';if(/wristbands/.test(text))return 'admissions';if(/food packaging/.test(text))return 'food';return null;}
export function normalizeSeedPurchase(row,departments){
 const match=String(row.id||'').match(/^PO-(\d{3})$/),index=match?Number(match[1])-1:-1;
 if(index<0||index>=18||row.name!=='Replenish '+PURCHASE_SEED_ITEMS[index%6]||row.vendor!=='SUP-'+String(index%6+1).padStart(3,'0')||row.createdBy||row.userCreated||row.classificationVersion12)return false;
 const departmentId=sampleSupplyDepartment(row.name),department=departments.find(d=>d.id===departmentId),prior={department:row.department,departmentId:row.departmentId||null,requesterId:row.requesterId||null};
 row.departmentId=departmentId;row.department=department.name;row.requesterId=LEADS[departmentId];row.buyerId=LEADS.purchasing;row.classificationVersion12=1;row.sampleSeed='aq11-purchases';
 row.sampleSourceNote='Imported fictional purchase example. Release 12 maps the requesting department to the item category; Purchasing is the buyer. The original 12 December due date is retained as historical sample backlog.';
 row.classificationAudit={at:DEMO_NOW,action:'Corrected imported sample department and requester',previous:prior,departmentId,requesterId:row.requesterId,buyerId:row.buyerId};
 return true;
}
export function normalizeSeedRegisterLabels(r,departments){
 const names={Admissions:'admissions',Operations:'operations','Guest Service':'guest','Food & Beverage':'food',Retail:'retail',Engineering:'engineering',Security:'security',Marketing:'marketing',Finance:'finance','Human Resources':'people',Management:'management'};
 const deptName=id=>departments.find(d=>d.id===id)?.name||id;
 for(const row of r.purchases?.rows||[])normalizeSeedPurchase(row,departments);
 for(const [i,row]of (r.budgets?.rows||[]).entries()){
  const id=names[row.name],legacyOwner='EMP-'+String(i*10+1).padStart(3,'0');
  if(id&&row.id==='BUD-'+String(i+1).padStart(3,'0')&&row.owner===legacyOwner&&!row.createdBy){row.sampleSourceNote='Fictional imported department budget. Release 12 corrected the department label and accountable owner; figures are unchanged.';row.sampleOwnerBefore=row.owner;row.name=deptName(id);row.departmentId=id;row.owner=LEADS[id];}
 }
 for(const [i,row]of (r.recruitment?.rows||[]).entries()){
  const id=names[row.department],legacyOwner='EMP-'+String(i+1).padStart(3,'0');
  if(id&&row.id==='HR-'+String(i+1).padStart(3,'0')&&row.owner===legacyOwner&&!row.createdBy){row.sampleSourceNote='Fictional imported onboarding record. Release 12 corrected the requesting department and responsible department lead; HR coordinates onboarding.';row.sampleOwnerBefore=row.owner;row.departmentId=id;row.department=deptName(id);row.owner=LEADS[id];row.coordinatorId=LEADS.people;if(i===1)row.name='Park Operations onboarding';if(i===7)row.name='Marketing onboarding';}
 }
 for(const row of r.inventory?.rows||[]){
  if(!/^SKU-\d{3}$/.test(row.id)||row.createdBy||row.sampleClassification12)continue;
  const id=sampleSupplyDepartment(row.name);if(!id){if(row.departmentId==='food')row.department=deptName('food');continue;}
  row.departmentId=id;row.department=deptName(id);row.fulfilmentTeam='Purchasing & Inventory';row.sampleClassification12=1;
  row.category=({lifeguards:'Aquatic rescue equipment',water:'Water-treatment supplies',engineering:'Maintenance spares',admissions:'Admissions consumables',food:'F&B packaging'})[id];
  row.sampleStorageBefore=row.location;row.location=({lifeguards:'Water-safety stores',water:'Water-treatment stores',engineering:'Engineering stores',admissions:'Admissions stores',food:'F&B stores'})[id]+' · sample';
  row.sampleSourceNote='Fictional storage allocation corrected by item type in release 12. Purchasing coordinates replenishment; the user department is named separately.';
 }
 return r;
}
export function normalizeRegistry(r,departments){
 normalizeSeedRegisterLabels(r,departments);
 const people=r.employees.rows,byId=new Map(people.map(p=>[p.id,p]));
 for(const p of people){
  p.departmentId=p.id==='ploy'?'lifeguards':p.departmentId||departments.find(d=>d.name===p.department)?.id||'management';
  const d=departments.find(d=>d.id===p.departmentId);if(d)p.department=d.name;
  if(TITLES[p.id])p.role=TITLES[p.id];
  p.managerId=p.id==='mgr'?null:p.id==='EMP-001'?'mgr':p.id==='EMP-002'?'EMP-001':LEADS[p.departmentId]===p.id?FUNCTION_PARENTS[p.departmentId]||'EMP-001':LEADS[p.departmentId]||'EMP-001';
  p.demoRecord=true;p.salaryEffective='2026-12-01';
 }
 for(const key of ['attendance','payroll','leave'])for(const row of r[key]?.rows||[]){const p=byId.get(row.employee||row.employeeId);if(p){row.employee=p.id;row.employeeId=p.id;row.name=p.name;row.department=p.department;if(key==='payroll'){row.base=Number(p.salary)||0;row.month='Dec 2026';row.status='Draft';row.basis='Full-month base from employee directory; illustrative overtime and deductions; not approved payroll.';}}}
 for(const p of people)if(!r.payroll.rows.some(x=>x.employeeId===p.id))r.payroll.rows.push({id:'PAY12-'+p.id,employee:p.id,employeeId:p.id,name:p.name,department:p.department,month:'Dec 2026',base:Number(p.salary)||0,overtime:0,deductions:0,status:'Draft',basis:'Full-month base from employee directory; not approved payroll.'});
 r.payroll.desc='December 2026 draft for all 126 fictional employee profiles. IDs and full-month base pay match the directory effective 1 December. This is not payroll approval or a statutory calculation.';
 r.attendance.desc='21 December 2026 sample attendance. Roster, approved leave and clock records are separate; missing attendance is not zero attendance.';
 r.leave.desc='Read-only mirror of the shared leave workflow. Open People → Leave to request, review and name coverage. Dates and partial/overnight intervals are Asia/Bangkok.';
 r.incidents.desc='Read-only mirror of the shared case queue. Open Security for acknowledgement, assignment, resolution, verification, closure and reopening.';
 r.purchases.desc='Purchase register. Decisions happen in Approvals; approving this demo request does not place an order or make a payment.';
 return r;
}
function roleFor(p){
 if(p.id==='mgr')return {roleKey:'owner',level:'manager',capabilities:['*']};
 if(p.id==='EMP-001')return {roleKey:'executive',level:'manager',capabilities:['people.all','task.assign','task.review','leave.approve','incident.all','incident.respond','incident.close','incident.restricted','purchase.approve','finance.edit']};
 const lead=LEADS[p.departmentId]===p.id;
 const caps=['incident.report','leave.request'];
 if(lead)caps.push('task.assign','task.review','leave.approve','incident.assign','incident.close');
 if(['security','lifeguards','engineering','water','guest','operations'].includes(p.departmentId))caps.push('incident.respond');
 if(lead&&['security','lifeguards','people'].includes(p.departmentId))caps.push('incident.restricted');
 if(lead&&['finance','purchasing'].includes(p.departmentId))caps.push('purchase.approve');
 if(p.departmentId==='finance')caps.push('finance.edit');
 if(lead&&p.departmentId==='people')caps.push('leave.all');
 return {roleKey:lead?'department-lead':'employee',level:lead?'supervisor':'employee',capabilities:caps};
}
function setHierarchy(s){
 for(const p of s.people)Object.assign(p,roleFor(p),{subordinateIds:[]});
 for(const p of s.people){let next=p.managerId;const seen=new Set([p.id]);while(next){if(seen.has(next))throw new Error('Sample organisation contains a reporting cycle');seen.add(next);const parent=s.people.find(x=>x.id===next);if(!parent)break;parent.subordinateIds.push(p.id);next=parent.managerId;}}
}
function initialLeaves(s){
 const definitions=[['LV-001','EMP-008','Annual leave','21','09:00','22','18:00','Pending',''],['LV-002','EMP-028','Personal leave','22','09:00','22','18:00','Pending',''],['LV-003','EMP-004','Annual leave','21','09:00','21','18:00','Approved','EMP-007'],['LV-004','EMP-016','Personal leave','21','09:00','21','13:00','Approved','EMP-019'],['LV-005','EMP-074','Annual leave','21','09:00','21','18:00','Approved',''],['LV-006','night','Personal leave','21','22:00','22','02:00','Approved','chai'],['LV-007','EMP-106','Personal leave','21','13:00','21','17:00','Pending','']];
 return definitions.map(([id,employeeId,type,sd,st,ed,et,status,coverId])=>({id,employeeId,type,start:bkkTime('2026-12-'+sd,st),end:bkkTime('2026-12-'+ed,et),status,coverId:coverId||null,requiresCover:true,reason:'Fictional availability request; no sensitive personal details.',requestedAt:bkkTime('2026-12-18','14:00'),approverId:s.people.find(p=>p.id===employeeId)?.managerId,decisionNote:status==='Approved'?'Approved sample request; review named coverage before the shift.':'',history:[{at:bkkTime('2026-12-18','14:00'),actorId:employeeId,action:'Requested'},{at:bkkTime('2026-12-20','15:00'),actorId:'EMP-102',action:status==='Approved'?'Approved sample':'Awaiting decision'}],revision:1}));
}
function attachCover(s,l){
 if(!l.coverId||l.status!=='Approved')return;
 const id='cover-'+l.id;const target=s.people.find(p=>p.id===l.employeeId),cover=s.people.find(p=>p.id===l.coverId);
 if(!cover)return;
 const shift={id,employeeId:l.coverId,workDate:l.start.slice(0,10),start:l.start,end:l.end,location:target?.location||target?.department||'Assigned post',supervisorId:cover.managerId,coverFor:l.employeeId,leaveId:l.id};
 s.shifts=s.shifts.filter(sh=>sh.id!==id);s.shifts.push(shift);
}
function caseTeam(category){return ({'Aquatic safety':'lifeguards','Engineering':'engineering','Guest support':'guest','Water quality':'water','Operations':'operations','Security':'security'})[category]||'security';}
export function canSeeCase(s,a,r){if(capability(a,'incident.all')||capability(a,'*')||r.reporterId===a.id||r.assigneeId===a.id)return true;const same=r.responderDepartmentId===a.departmentId;if(r.restricted)return same&&capability(a,'incident.restricted');return same&&capability(a,'incident.respond');}
export function canRespond(a,r){return capability(a,'incident.all')||capability(a,'*')||((r.assigneeId===a.id||r.responderDepartmentId===a.departmentId)&&capability(a,'incident.respond'));}
export function canCloseCase(a,r){return capability(a,'incident.all')||capability(a,'*')||(r.responderDepartmentId===a.departmentId&&capability(a,'incident.close'));}
export function migrateOperations(s,r,departments,templates){
 const first=!s.migrated12;
 for(const row of r.employees.rows){let p=s.people.find(p=>p.id===row.id);if(!p){p={id:row.id,qualifications:[]};s.people.push(p);}Object.assign(p,{name:row.name,nameTh:row.name,department:row.department,departmentId:row.departmentId,role:row.role,roleTh:row.role,managerId:row.managerId,active:row.status!=='Inactive',salary:row.salary,location:row.location,rosterStatus:row.status,initials:row.name.split(' ').map(x=>x[0]).slice(0,2).join(''),color:'#285d4c'});}
 setHierarchy(s);
 if(first){
  s.demoDate=DEMO_DATE;s.demoNow=DEMO_NOW;s.modelVersion=12;
  const originalTaskIds=new Set(['promo-openings','content-plan','comment-review','pump-check','pool-inspection','guest-followup','night-handover']);
  s.shifts=s.shifts.filter(sh=>!sh.id.startsWith('shift-'));
  for(const p of s.people){if(p.id==='mgr'||!p.active||p.rosterStatus==='Off duty')continue;const start=p.id==='night'?'22:00':p.rosterStatus==='Scheduled later'?'13:00':'09:00';const end=p.id==='night'?bkkTime('2026-12-22','06:00'):bkkTime(DEMO_DATE,p.rosterStatus==='Scheduled later'?'21:00':'18:00');s.shifts.push({id:'shift-'+p.id+'-'+DEMO_DATE,employeeId:p.id,workDate:DEMO_DATE,start:bkkTime(DEMO_DATE,start),end,location:p.location||p.department,supervisorId:p.managerId});}
  s.leave=initialLeaves(s);s.leave.forEach(l=>attachCover(s,l));
  s.attendance=s.people.filter(p=>p.active&&p.id!=='mgr'&&s.shifts.some(sh=>sh.employeeId===p.id&&sh.workDate===DEMO_DATE)).map(p=>{const sh=currentShift(s,p.id),future=Date.parse(sh?.start)>Date.parse(DEMO_NOW);return {id:'ATT12-'+p.id,employeeId:p.id,employee:p.id,name:p.name,department:p.department,date:DEMO_DATE,scheduled:sh?.start+' / '+sh?.end,clockin:future||onLeave(s,p.id)?'':p.id==='EMP-029'?'':sh?.start,clockout:'',status:onLeave(s,p.id)?'On approved leave':future?'Not due':p.id==='EMP-029'?'Not recorded':'Present'};});
  s.tasks=s.tasks.filter(t=>!t.id.startsWith('aq11-'));
  for(const t of s.tasks){if(originalTaskIds.has(t.id)){const sh=currentShift(s,t.employeeId);if(sh){t.shiftId=sh.id;t.due=t.id==='night-handover'?sh.end:bkkTime(DEMO_DATE,t.priority==='urgent'?'11:00':'16:00');t.location=sh.location;}t.reviewerId=s.people.find(p=>p.id===t.employeeId)?.managerId||'EMP-001';}t.history=t.history||[];}
  for(const p of s.people.filter(p=>p.active&&p.id!=='mgr')){
   const sh=currentShift(s,p.id);if(!sh)continue;const entries=templates[p.departmentId]||templates.management;
   if(s.tasks.some(t=>t.employeeId===p.id&&t.shiftId===sh.id))continue;
   for(const [j,[title,done,learning]]of entries.entries())s.tasks.push({id:'aq12-'+p.id+'-'+sh.id+'-'+j,employeeId:p.id,shiftId:sh.id,title,done,dailyGoal:entries[0][0],learning,apply:learning?'Record what you applied and what happened.':'',resource:'./guide.html?topic='+p.departmentId,location:sh.location,priority:j===0?'high':'normal',status:'todo',revision:1,createdBy:p.managerId||'mgr',createdAt:bkkTime(DEMO_DATE,'08:30'),reviewerId:p.managerId||'EMP-001',due:j?sh.end:new Date(Date.parse(sh.start)+Math.min(4*3600000,(Date.parse(sh.end)-Date.parse(sh.start))/2)).toISOString(),checklist:[],checked:[],safety:false,requiredQualification:'',attachments:[],history:[{at:bkkTime(DEMO_DATE,'08:30'),actorId:p.managerId||'mgr',action:'Fictional shift assignment'}]});
  }
  for(const p of s.people.filter(p=>['EMP-015','EMP-053','ploy','EMP-019'].includes(p.id))){p.qualifications=[...new Set([...(p.qualifications||[]),'pool-safety'])];p.qualificationExpiry='2027-06-30';}
  s.incidents=s.incidents||[];
  for(const [i,r0]of r.incidents.rows.entries())if(!s.incidents.some(x=>x.id===r0.id)){
   const category=['Operations','Aquatic safety','Security','Engineering'][i%4],team=caseTeam(category),status=i===2?'Closed':i===1?'Acknowledged':'Open';
   s.incidents.push({id:r0.id,title:r0.name,description:r0.evidence||'Illustrative incident; verify observations through the approved process.',location:r0.location,category,responderDepartmentId:team,assigneeId:LEADS[team],reporterId:['EMP-058','EMP-015','EMP-066','EMP-043'][i%4],severity:i===1?'high':'normal',priority:i===1?'urgent':'normal',restricted:i===2,createdAt:bkkTime(DEMO_DATE,['09:15','09:35','08:20','10:00'][i%4]),status,acknowledgedAt:i===1?bkkTime(DEMO_DATE,'09:40'):null,resolution:i===2?'Sample case resolved and independently verified.':'',resolvedBy:i===2?'EMP-067':null,closedBy:i===2?'EMP-066':null,history:[{at:bkkTime(DEMO_DATE,'09:15'),actorId:'mgr',action:'Imported fictional register case'}],revision:1});
  }
  for(const r0 of s.incidents){r0.category=r0.category||'Security';r0.responderDepartmentId=r0.responderDepartmentId||caseTeam(r0.category);r0.assigneeId=r0.assigneeId||LEADS[r0.responderDepartmentId];r0.severity=r0.severity||(r0.priority==='urgent'?'high':'normal');r0.history=r0.history||[];r0.revision=r0.revision||1;}
  s.purchases=r.purchases.rows.map(x=>({...x,requesterId:x.requesterId||LEADS[x.departmentId]||'EMP-112',buyerId:x.buyerId||LEADS.purchasing,approverId:'EMP-107',history:[],revision:1}));
  const officers=s.people.filter(p=>p.departmentId==='security'&&p.id!=='EMP-066');
  s.patrols=r.patrols.rows.map((x,i)=>({...x,ownerId:officers[i%officers.length]?.id||'EMP-066',start:bkkTime(DEMO_DATE,i<3?'09:00':'11:00'),end:bkkTime(DEMO_DATE,i<3?'10:00':'12:00'),checkpoints:[{name:x.location,checked:i===0,at:i===0?bkkTime(DEMO_DATE,'09:20'):null,note:i===0?'Fictional completed checkpoint.':''}],status:i===0?'Completed':'Open'}));
  s.training=s.training||[];for(const p of s.people.filter(p=>p.qualificationExpiry))if(!s.training.some(t=>t.employeeId===p.id&&t.id==='pool-safety'))s.training.push({id:'pool-safety',employeeId:p.id,title:'Pool safety certification',status:'Verified in sample only',expires:p.qualificationExpiry});
  s.migrated12=true;s.version++;
 }
 let purchaseSeedChanged=false;for(const request of s.purchases||[]){if(normalizeSeedPurchase(request,departments)){purchaseSeedChanged=true;request.history=request.history||[];request.history.push({at:DEMO_NOW,actorId:'sample-migration',action:'Corrected imported sample department and requester',note:request.sampleSourceNote});request.revision=(request.revision||0)+1;}}if(purchaseSeedChanged)s.version++;
 if(!s.migrated121){const pendingAttendance=s.attendance?.find(r=>r.employeeId==='EMP-029');if(pendingAttendance){pendingAttendance.status='Not recorded';pendingAttendance.clockin='';}const futureAttendance=s.attendance?.find(r=>r.employeeId==='EMP-030');if(futureAttendance){futureAttendance.status='Not due';futureAttendance.clockin='';}for(const task of s.tasks){if(!s.people.some(p=>p.id===task.reviewerId))task.reviewerId=s.people.find(p=>p.id===task.employeeId)?.managerId||'mgr';}s.migrated121=true;s.version++;}
 return s;
}
export function operationsVisible(s,a){const mayLeave=l=>l.employeeId===a.id||managementScope(a,s.people.find(p=>p.id===l.employeeId))||capability(a,'leave.all');return {demoDate:DEMO_DATE,demoNow:DEMO_NOW,modelVersion:12,leave:(s.leave||[]).filter(mayLeave),attendance:(s.attendance||[]).filter(r=>r.employeeId===a.id||managementScope(a,s.people.find(p=>p.id===r.employeeId))||capability(a,'leave.all')),purchases:(s.purchases||[]).filter(r=>capability(a,'purchase.approve')||r.requesterId===a.id||capability(a,'people.all')),patrols:(s.patrols||[]).filter(r=>r.ownerId===a.id||capability(a,'people.all')||a.departmentId==='security'),incidents:(s.incidents||[]).filter(r=>canSeeCase(s,a,r))};}
export function executeOperations(s,a,command){
 const action=command.action,p=command.payload||{},now=DEMO_NOW,assert=(ok,msg)=>{if(!ok)throw Object.assign(new Error(msg),{status:403});},required=(x,name)=>{assert(String(x||'').trim(),name+' is required');return String(x).trim().slice(0,4000);},person=id=>s.people.find(x=>x.id===id&&x.active),history=(r,label,note='')=>{r.history=r.history||[];r.history.push({at:now,recordedAt:new Date().toISOString(),actorId:a.id,action:label,note});r.revision=(r.revision||0)+1;},notify=(id,title,caseId)=>{if(id)s.notifications.push({id:'n-'+crypto.randomUUID(),recipientId:id,title,caseId,at:now,read:false});};
 let result;
 if(action==='incident.create'){
  const recordingReference=validateRecordingReference14(p.recordingReference);
  const category=['Security','Aquatic safety','Engineering','Guest support','Water quality','Operations'].includes(p.category)?p.category:'Security',team=caseTeam(category);
  result={id:'CASE-'+crypto.randomUUID().slice(0,8).toUpperCase(),title:required(p.title,'Issue'),description:required(p.description,'What happened'),location:required(p.location,'Location'),category,responderDepartmentId:team,assigneeId:LEADS[team],severity:['normal','high','critical'].includes(p.severity)?p.severity:p.priority==='urgent'?'high':'normal',priority:p.severity==='critical'||p.priority==='urgent'?'urgent':'normal',restricted:!!p.restricted,reporterId:a.id,createdAt:now,status:'Open',revision:0,history:[],...(recordingReference?{recordingReference,isDemo:true}:{} )};history(result,'Reported');s.incidents.push(result);notify(result.assigneeId,'Case assigned: '+result.title,result.id);
 }else if(action.startsWith('incident.')){
  const r=s.incidents.find(x=>x.id===p.id);assert(r&&canSeeCase(s,a,r),'Case unavailable in this role');if(p.revision!==undefined)assert(r.revision===Number(p.revision),'This case changed. Refresh and try again.');
  if(action==='incident.acknowledge'){assert(canRespond(a,r),'Only the assigned response team can acknowledge');assert(['Open','Reopened'].includes(r.status),'This case is already acknowledged');r.status='Acknowledged';r.acknowledgedAt=now;history(r,'Acknowledged',p.note);}
  else if(action==='incident.assign'){assert(canCloseCase(a,r),'A response-team lead must assign this case');assert(!['Closed','Resolved'].includes(r.status),'Reopen the case before reassigning');const assignee=person(p.assigneeId);assert(assignee&&capability(assignee,'incident.respond'),'Choose an eligible responder');r.assigneeId=assignee.id;r.responderDepartmentId=assignee.departmentId;r.status='Assigned';r.acknowledgedAt=r.acknowledgedAt||now;history(r,'Assigned to '+assignee.name,required(p.note,'Handover note'));notify(r.assigneeId,'Case handed to you: '+r.title,r.id);}
  else if(action==='incident.resolve'){assert(canRespond(a,r),'Only an assigned responder can record resolution');assert(['Acknowledged','Assigned','In progress','Reopened'].includes(r.status),'Acknowledge the case before recording resolution');r.resolution=required(p.note,'Resolution and evidence reference');r.status='Resolved';r.resolvedAt=now;r.resolvedBy=a.id;history(r,'Resolution submitted',r.resolution);notify(LEADS[r.responderDepartmentId],'Verify case resolution: '+r.title,r.id);}
  else if(action==='incident.close'){assert(canCloseCase(a,r),'An authorised response lead must verify closure');assert(r.status==='Resolved','Record a resolution before closing the case');assert(r.resolvedBy!==a.id,'A different authorised person must verify and close this case');r.verification=required(p.note,'Verification note');r.status='Closed';r.closedAt=now;r.closedBy=a.id;history(r,'Verified and closed',r.verification);notify(r.reporterId,'Case closed: '+r.title,r.id);}
  else if(action==='incident.reopen'){assert(canRespond(a,r)||r.reporterId===a.id,'Only the reporter or response team can reopen');assert(['Resolved','Closed'].includes(r.status),'Only resolved or closed cases can be reopened');r.status='Reopened';r.closedAt=null;r.closedBy=null;history(r,'Reopened',required(p.note,'Reason for reopening'));notify(r.assigneeId,'Case reopened: '+r.title,r.id);}
  else return null;result=r;
 }else if(action==='leave.request'){
  const employeeId=p.employeeId||a.id;assert(employeeId===a.id||managementScope(a,person(employeeId)),'Choose yourself or someone in your reporting scope');assert(person(employeeId),'Employee unavailable');const start=new Date(p.start),end=new Date(p.end);assert(Number.isFinite(+start)&&Number.isFinite(+end)&&end>start,'End must be later than start, including overnight leave');assert(!s.leave.some(l=>l.employeeId===employeeId&&['Pending','Approved'].includes(l.status)&&overlaps(l,{start:start.toISOString(),end:end.toISOString()})),'An overlapping pending or approved request already exists');result={id:'LEAVE-'+crypto.randomUUID().slice(0,8),employeeId,type:required(p.type,'Leave type'),start:start.toISOString(),end:end.toISOString(),requiresCover:p.requiresCover!==false,coverId:null,reason:String(p.reason||'').slice(0,1000),status:'Pending',approverId:person(employeeId).managerId,requestedAt:now,revision:0,history:[]};history(result,'Requested');s.leave.push(result);notify(result.approverId,'Leave request: '+person(employeeId).name);
 }else if(action==='leave.review'||action==='leave.cover'){
  const r=s.leave.find(x=>x.id===p.id);assert(r,'Leave request unavailable');assert(a.id!==r.employeeId,'You cannot approve your own leave');assert(capability(a,'leave.approve')&&(managementScope(a,person(r.employeeId))||capability(a,'leave.all')),'The named manager or authorised HR approver must decide');
  if(action==='leave.review')assert(r.status==='Pending','This request has already been decided');else assert(r.status==='Approved','Only approved leave needs named coverage');
  const decision=action==='leave.cover'?'approve':p.decision;assert(['approve','decline'].includes(decision),'Choose approve or decline');
  if(decision==='approve'&&p.coverId){const cover=person(p.coverId),employee=person(r.employeeId);assert(cover&&cover.id!==employee.id,'Choose a different active employee for coverage');assert(cover.departmentId===employee.departmentId,'Choose coverage from the same department');assert(!s.leave.some(l=>l.employeeId===cover.id&&l.status==='Approved'&&overlaps(l,r)),'The covering employee is on approved leave');assert(!s.shifts.some(sh=>sh.employeeId===cover.id&&sh.leaveId!==r.id&&overlaps(sh,r)),'The covering employee has an overlapping shift or cover assignment');if(employee.departmentId==='lifeguards')assert(cover.qualifications?.includes('pool-safety')&&cover.qualificationExpiry>=DEMO_DATE,'Coverage needs a current sample pool-safety qualification');r.coverId=cover.id;}
  r.status=decision==='approve'?'Approved':'Declined';r.approvedBy=a.id;r.decidedAt=now;r.decisionNote=required(p.note,'Decision / coverage note');history(r,action==='leave.cover'?'Coverage assigned':r.status,r.decisionNote);if(r.status==='Approved')attachCover(s,r);notify(r.employeeId,'Leave '+r.status.toLowerCase());result=r;
 }else if(action==='purchase.review'){
  const r=s.purchases.find(x=>x.id===p.id);assert(r,'Purchase request unavailable');assert(capability(a,'purchase.approve'),'An authorised purchase approver must decide');assert(a.id!==r.requesterId,'You cannot approve your own request');assert(r.status==='Pending approval','This request is not awaiting approval');assert(['approve','decline'].includes(p.decision),'Choose a decision');r.status=p.decision==='approve'?'Approved':'Declined';r.approvedBy=a.id;r.decisionNote=required(p.note,'Decision note');history(r,r.status,r.decisionNote);result=r;
 }else if(action==='patrol.check'){
  const r=s.patrols.find(x=>x.id===p.id);assert(r&&(r.ownerId===a.id||capability(a,'people.all')||(a.departmentId==='security'&&capability(a,'incident.close'))),'Only the assigned officer or security lead can check this patrol');const checkpoint=r.checkpoints[Number(p.index)||0];assert(checkpoint,'Checkpoint unavailable');checkpoint.checked=true;checkpoint.at=now;checkpoint.by=a.id;checkpoint.note=required(p.note,'Checkpoint observations');r.status=r.checkpoints.every(c=>c.checked)?'Completed':'In progress';history(r,'Checkpoint recorded',checkpoint.note);result=r;
 }else return null;
 return {result};
}
