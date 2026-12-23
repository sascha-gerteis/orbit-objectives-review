/* ORBIT 12 hospitality: canonical selectors and explicit fictional operating fixtures. */
(function(){'use strict';
const A=window.Orbit,R=A.release12={},D='2026-12-21';
R.DATE=D;R.CLOCK=D+'T10:30:00+07:00';R.CLOSED=A.seed.lastClosedDate;
R.closed=x=>['completed','done','closed','cancelled','resolved','rejected'].includes(x.status||x.stage);
R.day=(d,n=1)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
R.overlap=(a,b,c,d)=>Date.parse(a)<Date.parse(d)&&Date.parse(b)>Date.parse(c);
R.interval=l=>l.startsAt&&l.endsAt?{start:l.startsAt,end:l.endsAt}:{start:l.startDate+'T00:00:00+07:00',end:R.day(l.endDate)+'T00:00:00+07:00'};
R.hours=(a,b,c,d)=>Math.max(0,(Math.min(Date.parse(b),Date.parse(d))-Math.max(Date.parse(a),Date.parse(c)))/3600000);
R.scope=()=>A.ui.route?.scope||'group';R.rows=(key,scope=R.scope())=>A.get(key).filter(x=>scope==='group'||x.propertyId===scope);
R.people=(scope=R.scope())=>A.get('people').filter(p=>p.status==='active'&&(scope==='group'||A.personAssigned(p,scope,D)));
R.actor=()=>A.ui.route?.page==='staff'?A.staff.person():{id:'owner-preview',level:'group_executive',propertyId:'group',departmentCode:'management',isLocalPreview:true};
R.canManage=(actor,propertyId,department)=>!!actor&&(actor.isLocalPreview||A.v8Engine.managerFor(actor,propertyId,department)||actor.departmentCode==='people'&&A.v8Engine.propertyIds(actor).includes(propertyId));
R.todayLeave=(scope=R.scope(),date=A.today())=>R.rows('leave',scope).filter(l=>l.status==='approved'&&R.overlap(R.interval(l).start,R.interval(l).end,date+'T00:00:00+07:00',R.day(date)+'T00:00:00+07:00'));
R.currentPlans=(scope=R.scope(),date=A.today())=>R.rows('roster',scope).filter(r=>['published','approved_leave','needs_replanning'].includes(r.status)&&r.startsAt&&r.endsAt&&R.overlap(r.startsAt,r.endsAt,date+'T00:00:00+07:00',R.day(date)+'T00:00:00+07:00'));
R.availability=(personId,at=R.CLOCK)=>{
 const p=A.person(personId);if(!p||p.status!=='active')return {state:'inactive',label:'Inactive',tone:'neutral'};
 const leave=A.get('leave').find(l=>l.personId===personId&&l.status==='approved'&&Date.parse(R.interval(l).start)<=Date.parse(at)&&Date.parse(R.interval(l).end)>Date.parse(at));
 if(leave)return {state:'leave',label:'On approved leave',tone:'amber',leave};
 const plans=A.get('roster').filter(r=>r.personId===personId&&r.status==='published').sort((a,b)=>a.startsAt.localeCompare(b.startsAt));
 const plan=plans.find(r=>Date.parse(r.startsAt)<=Date.parse(at)&&Date.parse(r.endsAt)>Date.parse(at));
 if(plan){const observed=A.get('attendance').find(r=>r.personId===personId&&r.status!=='void'&&r.clockInAt&&Date.parse(r.clockInAt)<=Date.parse(at)&&(!r.clockOutAt||Date.parse(r.clockOutAt)>Date.parse(at))&&R.overlap(r.clockInAt,r.clockOutAt||R.day(D)+'T00:00:00+07:00',plan.startsAt,plan.endsAt));return {state:observed?'on_shift':'planned',label:observed?'Clocked in':'Scheduled · no clock-in',tone:observed?'green':'neutral',plan,observed};}
 const next=plans.find(r=>r.date===at.slice(0,10)&&Date.parse(r.startsAt)>Date.parse(at));return next?{state:'later',label:'Starts '+A.time(next.startsAt),tone:'blue',plan:next}:{state:'off',label:'Not scheduled now',tone:'neutral'};
};
R.workIndex=(scope=R.scope(),personId=null)=>{
 const out=[],seen=new Set();const add=(kind,row,extra={})=>{const source=extra.sourceKey||row.relatedRecord?.obligationId||kind+':'+row.id;if(seen.has(source))return;seen.add(source);const w={id:row.id,kind,sourceKey:source,title:row.title||row.name||row.id,propertyId:row.propertyId,departmentCode:row.departmentCode||A.person(row.assigneeId)?.departmentCode||'',assigneeId:row.assigneeId||row.ownerId||null,reviewerId:row.reviewerId||row.responsibleManagerId||null,status:row.status||row.stage||'open',priority:row.priority||'normal',dueAt:row.dueAt||row.dueDate||'',row,...extra};if(!personId||w.assigneeId===personId||w.reviewerId===personId)out.push(w);};
 for(const r of R.rows('v8Assignments',scope))add('assignment',r);
 const linkedTaskIds=new Set();for(const c of R.rows('operationCases',scope))for(const s of c.steps||[])if(s.taskId)linkedTaskIds.add(s.taskId);
 for(const r of R.rows('tasks',scope))if(!linkedTaskIds.has(r.id))add('ticket',r);
 for(const c of R.rows('operationCases',scope)){
   if(R.closed(c))continue;
   const steps=(c.steps||[]).filter(s=>!['done','completed','skipped','cancelled'].includes(s.status));
   for(const s of steps)add('case-step',{...c,...s,id:c.id+'::'+s.id,propertyId:c.propertyId,title:c.title+' · '+s.title,ownerId:c.ownerId,priority:c.priority},{caseId:c.id,stepId:s.id,sourceKey:'case-step:'+c.id+':'+s.id,status:s.status||'waiting',dueAt:s.dueAt||c.dueAt||''});
   if(!steps.length&&!R.closed(c))add('case',c,{caseId:c.id});
 }
 return out.sort((a,b)=>({critical:0,urgent:0,high:1,normal:2,medium:2,low:3}[a.priority]??2)-({critical:0,urgent:0,high:1,normal:2,medium:2,low:3}[b.priority]??2)||String(a.dueAt).localeCompare(String(b.dueAt)));
};
R.qualified=(personId,code,start,end)=>A.get('v12Qualifications').some(q=>q.personId===personId&&q.code===code&&q.status==='verified'&&q.validFrom<=start.slice(0,10)&&q.validThrough>=end.slice(0,10));
R.coverChoices=leave=>{
 const p=A.person(leave.personId),iv=R.interval(leave),code=leave.requiredQualification||'relief-'+p?.departmentCode;
 return A.get('people').filter(x=>x.id!==leave.personId&&x.status==='active'&&A.personAssigned(x,leave.propertyId,D)&&x.departmentCode===p?.departmentCode&&R.qualified(x.id,code,iv.start,iv.end)&&A.get('roster').some(r=>r.personId===x.id&&r.propertyId===leave.propertyId&&r.status==='published'&&Date.parse(r.startsAt)<=Date.parse(iv.start)&&Date.parse(r.endsAt)>=Date.parse(iv.end))&&!A.get('leave').some(l=>l.id!==leave.id&&l.personId===x.id&&l.status==='approved'&&R.overlap(iv.start,iv.end,R.interval(l).start,R.interval(l).end))&&!A.get('v12Relief').some(r=>r.leaveId!==leave.id&&r.personId===x.id&&r.status==='confirmed'&&R.overlap(iv.start,iv.end,r.startsAt,r.endsAt)));
};
R.leaveCovered=l=>{const r=A.get('v12Relief').find(r=>r.leaveId===l.id&&r.status==='confirmed'),iv=R.interval(l);return !!r&&R.coverChoices(l).some(p=>p.id===r.personId)&&Date.parse(r.startsAt)<=Date.parse(iv.start)&&Date.parse(r.endsAt)>=Date.parse(iv.end);};
R.coverageGaps=(scope=R.scope(),date=A.today())=>R.rows('coverageGaps',scope).filter(x=>x.date===date&&Number(x.gap)>0&&x.status!=='covered');
R.leaveGaps=(scope=R.scope())=>R.todayLeave(scope).filter(l=>!R.leaveCovered(l));
R.createLeave=(values,actor=R.actor())=>{
 const person=A.person(values.personId),start=String(values.startsAt||''),end=String(values.endsAt||'');
 if(!person||!actor||(!R.canManage(actor,values.propertyId,person.departmentCode)&&actor.id!==person.id))throw Error('This role can only request its own leave or manage its assigned team.');
 if(!A.personAssigned(person,values.propertyId,D)||!Number.isFinite(Date.parse(start))||!Number.isFinite(Date.parse(end))||Date.parse(end)<=Date.parse(start))throw Error('Choose an assigned employee and a valid start and end time.');
 if(Date.parse(start)<Date.parse(D+'T00:00:00+07:00'))throw Error('Choose the demo operating date or a later date.');
 if(String(values.reason||'').trim().length<10)throw Error('Add at least ten characters explaining the request.');
 if(A.get('leave').some(l=>l.personId===person.id&&['approved','pending'].includes(l.status)&&R.overlap(start,end,R.interval(l).start,R.interval(l).end)))throw Error('This employee already has an overlapping pending or approved request.');
 const row={id:A.uid('LEAVE12'),propertyId:values.propertyId,personId:person.id,name:values.name||'Leave request',startsAt:start,endsAt:end,startDate:start.slice(0,10),endDate:end.slice(0,10),requestedHours:(Date.parse(end)-Date.parse(start))/3600000,days:null,status:'pending',description:values.reason,requiredQualification:'relief-'+person.departmentCode,requestedById:actor.id,revision:1,createdAt:A.now(),history:[{at:A.now(),actorId:actor.id,text:'Requested a dated leave interval.'}]};
 A.add('leave',row);return row;
};
R.decideLeave=(id,decision,coverId,reason,actor=R.actor(),expectedRevision)=>{
 const l=A.row('leave',id),person=A.person(l?.personId);if(!l||!R.canManage(actor,l.propertyId,person?.departmentCode)||actor.id===l.personId)throw Error('An independent responsible manager or HR reviewer is required.');
 if(expectedRevision!==undefined&&Number(l.revision||1)!==Number(expectedRevision))throw Error('This request changed. Reopen it before deciding.');
 if(!['approved','returned','cancelled'].includes(decision)||String(reason||'').trim().length<10)throw Error('Choose a decision and explain it in at least ten characters.');
 if(decision==='approved'&&l.status==='approved')throw Error('This leave is already approved.');
 if(l.status==='cancelled')throw Error('Cancelled requests remain in history. Create a new request.');
 if(coverId&&!R.coverChoices(l).some(p=>p.id===coverId))throw Error('This cover is unavailable, unqualified or already assigned to another relief interval.');
 const iv=R.interval(l);if(!A.atomic(()=>{
  A.patch('leave',id,{status:decision,reviewedById:actor.id,reviewedAt:A.now(),coverPersonId:decision==='approved'?coverId||null:null,coverageState:decision==='approved'?(coverId?'named_cover':'uncovered'):'not_required',revision:Number(l.revision||1)+1,history:[...(l.history||[]),{at:A.now(),actorId:actor.id,text:decision+': '+reason,coverPersonId:coverId||null}]});
  for(const old of A.get('v12Relief').filter(x=>x.leaveId===id&&x.status==='confirmed'))A.patch('v12Relief',old.id,{status:'cancelled',cancelledAt:A.now()});
  if(decision==='approved'&&coverId){const plan=A.get('roster').find(r=>r.personId===coverId&&r.status==='published'&&Date.parse(r.startsAt)<=Date.parse(iv.start)&&Date.parse(r.endsAt)>=Date.parse(iv.end));A.add('v12Relief',{id:A.uid('RELIEF'),propertyId:l.propertyId,leaveId:id,personId:coverId,coversPersonId:l.personId,startsAt:iv.start,endsAt:iv.end,reassignedFromRosterId:plan?.id,status:'confirmed',reason,approvedById:actor.id,at:A.now(),note:'Explicit relief allocation; not an extra employee or an additional shift.'});}
  // Do not delete the full planned shift for partial leave. Availability is interval-derived.
  for(const r of A.get('roster').filter(r=>r.personId===l.personId&&r.propertyId===l.propertyId&&R.overlap(iv.start,iv.end,r.startsAt,r.endsAt))){if(r.status==='approved_leave'&&r.leaveId===id)A.patch('roster',r.id,{status:r.leaveOriginalStatus||'published',leaveId:null});}
  A.workforce.refreshCoverage(l.propertyId);
 }))throw Error('The decision could not be saved.');return A.row('leave',id);
};
R.positionState=(position,date=D)=>{const cover=A.get('v12Acting').find(x=>x.positionId===position.id&&x.status==='active'&&x.effectiveFrom<=date&&x.effectiveTo>=date);return {position,person:A.person(position.incumbentId||position.personId),acting:cover?A.person(cover.personId):null,cover,vacant:!position.incumbentId&&!position.personId};};
R.validatePositionParent=(id,parentId)=>{const all=A.get('positions'),map=new Map(all.map(p=>[p.id,p]));if(id===parentId)return 'A position cannot report to itself.';if(parentId&&!map.has(parentId))return 'Choose an existing reporting position.';const seen=new Set([id]);let p=parentId;while(p){if(seen.has(p))return 'This would create a reporting cycle.';seen.add(p);p=map.get(p)?.reportsToPositionId;}return null;};
R.installFixtures=()=>{
 if(A.seed.release12Ready)return;A.seed.release12Ready=true;A.today=()=>D;A.seed.demoOperatingDate=D;
 const add=(key,row)=>{A.seed[key]||=[];if(!A.seed[key].some(r=>r.id===row.id))A.seed[key].push(row);};
 // Explicit release-12 fixture publication of existing dated plans; day-off and future plans stay unchanged.
 for(const r of A.seed.roster||[])if(r.status==='draft'&&r.startsAt&&r.endsAt&&R.overlap(r.startsAt,r.endsAt,D+'T00:00:00+07:00',R.day(D)+'T00:00:00+07:00')){r.status='published';r.publishedById='release12-fixture';r.publishedAt='2026-12-20T16:00:00+07:00';r.note='Published fictional operating-day plan for release 12. Attendance is observed separately; prior day-off and later-shift plans are preserved.';}
 A.invalidateReadCache?.();
 for(const prop of A.properties()){
  const staff=A.get('people').filter(p=>p.propertyId===prop.id&&p.status==='active'),plans=A.get('roster').filter(r=>r.propertyId===prop.id&&r.date===D&&r.status==='published');
  // Current clock-in fixtures cover named published shifts only. Remaining plans remain unobserved.
  const deptSeen=new Set();for(const r of plans){const p=A.person(r.personId);if(deptSeen.has(p.departmentCode)||Date.parse(r.startsAt)>Date.parse(R.CLOCK)||Date.parse(r.endsAt)<=Date.parse(R.CLOCK))continue;deptSeen.add(p.departmentCode);add('attendance',{id:'V12-CLOCK-'+p.id,propertyId:prop.id,personId:p.id,date:D,rosterId:r.id,clockInAt:r.startsAt,clockOutAt:null,recordedPaidHours:null,status:'on_shift',sourceId:'V12-FICTIONAL-CLOCK',isDemo:true});}
  const groups=['housekeeping','rooms','security'];groups.forEach((code,i)=>{
   const candidates=plans.filter(r=>A.person(r.personId)?.departmentCode===code),plan=candidates.find(r=>Date.parse(r.startsAt)<=Date.parse(D+'T13:00:00+07:00')&&Date.parse(r.endsAt)>=Date.parse(D+'T15:00:00+07:00'))||candidates[0];if(!plan)return;
   const p=A.person(plan.personId),start=i===1?D+'T13:00:00+07:00':plan.startsAt,end=i===1?D+'T15:00:00+07:00':plan.endsAt;
   const leave={id:'V12-LEAVE-'+prop.id+'-'+code,propertyId:prop.id,personId:p.id,name:i===1?'Partial-day personal leave':'Approved shift leave',startDate:start.slice(0,10),endDate:end.slice(0,10),startsAt:start,endsAt:end,requestedHours:(Date.parse(end)-Date.parse(start))/3600000,days:null,status:i===2?'pending':'approved',description:'Fictional operating-day example with a named interval. Confirm the relief allocation before service.',requiredQualification:'relief-'+code,requestedById:p.id,reviewedById:prop.generalManagerId,revision:1,isDemo:true,history:[{at:D+'T08:00:00+07:00',actorId:prop.generalManagerId,text:i===2?'Requested; review pending.':'Approved sample leave interval.'}]};add('leave',leave);
   for(const c of candidates){if(c.personId===p.id)continue;add('v12Qualifications',{id:'V12-QUAL-'+c.personId,personId:c.personId,code:'relief-'+code,status:'verified',validFrom:'2026-01-01',validThrough:'2027-12-31',source:'Fictional relief training record'});}
   const cover=candidates.find(c=>c.personId!==p.id&&Date.parse(c.startsAt)<=Date.parse(start)&&Date.parse(c.endsAt)>=Date.parse(end));
   if(cover&&i===1)add('v12Relief',{id:'V12-RELIEF-'+prop.id,propertyId:prop.id,leaveId:leave.id,personId:cover.personId,coversPersonId:p.id,startsAt:start,endsAt:end,reassignedFromRosterId:cover.id,status:'confirmed',approvedById:prop.generalManagerId,note:'Fictional named relief; reassigned, not additional headcount.'});
  });
  const gm=A.person(prop.generalManagerId),pos=A.row('positions',gm.positionId),dutymgr=staff.find(p=>p.departmentCode==='rooms'&&p.level==='department_manager');
  add('positions',{id:prop.id+'-position-v12-vacant',propertyId:prop.id,departmentId:prop.id+'-engineering',departmentCode:'engineering',title:'Maintenance planning coordinator',level:'specialist',reportsToPositionId:staff.find(p=>p.departmentCode==='engineering'&&['director','department_manager'].includes(p.level))?.positionId||pos.id,personId:null,incumbentId:null,status:'vacant',budgetedFte:1,effectiveFrom:D,isDemo:true,reason:'Optional service-based sample position, not a star-rating requirement.'});
  if(dutymgr)add('v12Acting',{id:'V12-ACTING-'+prop.id,positionId:pos.id,propertyId:prop.id,personId:dutymgr.id,effectiveFrom:D,effectiveTo:'2026-12-23',status:'active',authority:'Daily operating coordination only; finance/payroll and safety release remain with their named approvers.',reason:'Illustrative temporary operating cover; substantive GM reporting remains unchanged.'});
 }
 // Camera inventory has no live source. A synthetic online flag must never imply surveillance.
 for(const c of A.seed.cameras||[])if(!c.streamUrl){c.status='not_connected';c.recordingStatus='not_connected';}
 A.workforce.leaveInterval=R.interval;A.invalidateReadCache?.();
};
R.installFixtures();
})();
