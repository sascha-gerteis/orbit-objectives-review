/* ORBIT 8 native workspace engine. Identical reducers run in the browser demo and authenticated server. */
(function(){'use strict';
const A=window.Orbit,copy=x=>JSON.parse(JSON.stringify(x)),modules=new Map(),aliases=new Map();
const managerLevels=new Set(['group_executive','general_manager','director','department_manager','assistant_manager','supervisor','shared_director','shared_manager']);
const E=A.v8Engine={version:'8.0'};
const fail=(message,code='DENIED')=>{const error=new Error(message);error.code=code;throw error;};
const requireValue=(value,message,code)=>{if(!value)fail(message,code);};
E.localOwner={id:'orbit-owner-preview',name:'Owner preview',role:'Owner preview',departmentCode:'management',level:'group_executive',status:'active',isLocalPreview:true};
E.actor=id=>id===E.localOwner.id&&!window.ORBIT_SERVER?E.localOwner:A.person(id);
E.propertyIds=actor=>{if(!actor||actor.status==='inactive')return [];const ids=A.properties().map(p=>p.id);if(actor.level==='group_executive')return ids;const date=A.today(),allocated=new Set(A.get('assignments').filter(x=>x.personId===actor.id&&x.type==='shared_service'&&A.assignmentActive(x,date)).map(x=>x.propertyId));return ids.filter(id=>actor.propertyId===id||allocated.has(id));};
E.managerFor=(actor,propertyId,dept)=>!!actor&&E.propertyIds(actor).includes(propertyId)&&(actor.level==='group_executive'||actor.departmentCode==='management'&&managerLevels.has(actor.level)||actor.departmentCode===dept&&managerLevels.has(actor.level));
E.managerOf=person=>A.person(person?.managerId)||A.person(A.row('positions',A.row('positions',person?.positionId||person?.primaryPositionId)?.reportsToPositionId)?.personId);
E.canAssign=(manager,person,propertyId)=>{if(!manager||!person||!E.managerFor(manager,propertyId,person.departmentCode))return false;if(manager.level==='group_executive'||manager.departmentCode==='management')return true;const seen=new Set();let current=person;while(current&&!seen.has(current.id)){seen.add(current.id);current=E.managerOf(current);if(current?.id===manager.id)return true;}return manager.id===person.id;};

E.collectionNames=()=>[...new Set([...aliases.values()].map(x=>x.key))];
E.collectionFor=alias=>aliases.get(alias)?.key||alias;
E.aliasFor=key=>[...aliases].find(([,x])=>x.key===key)?.[0]||key;
E.register=spec=>{
 requireValue(spec.namespace&&!modules.has(spec.namespace),'Duplicate workspace module.','CONFIG');modules.set(spec.namespace,spec);
 for(const [alias,key] of Object.entries(spec.collections||{})){requireValue(!aliases.has(alias),'Duplicate collection alias: '+alias,'CONFIG');aliases.set(alias,{key,spec});}
 const seeds=A.withReadCache?A.withReadCache(()=>spec.seed?.(A)||{}):(spec.seed?.(A)||{});
 for(const [alias,rows] of Object.entries(seeds)){const key=E.collectionFor(alias),base=A.seed[key]||=[];const existing=new Set(base.map(r=>r.id));for(const row of rows||[])if(!existing.has(row.id)){base.push(copy(row));existing.add(row.id);}}
 A.invalidateReadCache?.();
};
E.context=(actorId,action='read')=>{
 const actor=E.actor(actorId),propertyIds=E.propertyIds(actor),ctx={A,actor,actorId,propertyIds,now:()=>A.now(),uid:p=>A.uid(p),require:requireValue};
 ctx.canUseDepartment=(propertyId,codes)=>propertyIds.includes(propertyId)&&(actor?.level==='group_executive'||actor?.departmentCode==='management'||[].concat(codes||[]).includes(actor?.departmentCode));
 ctx.isManagerFor=(propertyId,dept)=>!!actor&&propertyIds.includes(propertyId)&&(actor.level==='group_executive'||actor.departmentCode==='management'&&managerLevels.has(actor.level)||actor.departmentCode===dept&&managerLevels.has(actor.level));
 ctx.people=(propertyId,departments=[])=>{if(!propertyIds.includes(propertyId))return [];const date=A.today();return A.get('people').filter(p=>p.status!=='inactive'&&(![].concat(departments).length||[].concat(departments).includes(p.departmentCode))&&A.personAssigned(p,propertyId,date));};
 ctx.visible=(alias,row)=>!!actor&&!!row&&(!row.propertyId||propertyIds.includes(row.propertyId)||(alias==='people'&&propertyIds.some(id=>A.personAssigned(row,id))))&&(!aliases.get(alias)?.spec.visible||!!aliases.get(alias).spec.visible(alias,row,ctx));
 ctx.rows=alias=>A.get(E.collectionFor(alias)).filter(row=>ctx.visible(alias,row));
 ctx.row=(alias,id)=>{const row=A.row(E.collectionFor(alias),id);return ctx.visible(alias,row)?row:null;};
 ctx.requireRow=(alias,id)=>{const row=ctx.row(alias,id);requireValue(row,'This record is unavailable in your workspace.','NOT_FOUND');return row;};
 ctx.add=(alias,row)=>{
  requireValue(aliases.has(alias),'This collection cannot be edited.','DENIED');requireValue(propertyIds.includes(row.propertyId),'This hotel is outside your assigned scope.','SCOPE');
  const created={...copy(row),id:row.id||A.uid('V8'),revision:1,createdAt:row.createdAt||A.now(),updatedAt:A.now(),history:[...(row.history||[]),{at:A.now(),actorId,action}]};
  requireValue(!A.row(E.collectionFor(alias),created.id),'This record already exists.','CONFLICT');A.add(E.collectionFor(alias),created);return copy(created);
 };
 ctx.patch=(alias,id,changes)=>{
  const row=ctx.requireRow(alias,id);requireValue(!changes.id||changes.id===id,'Record identity cannot change.','INVALID');requireValue(!changes.propertyId||changes.propertyId===row.propertyId,'A record cannot move to a different hotel.','INVALID');
  const patch={...copy(changes),id,propertyId:row.propertyId,revision:Number(row.revision||1)+1,updatedAt:A.now(),history:[...(changes.history||row.history||[]),{at:A.now(),actorId,action}]};A.patch(E.collectionFor(alias),id,patch);return copy({...row,...patch});
 };
 ctx.notify=note=>E.notify(note,actorId,action);
 return ctx;
};
E.visibleRecords=(alias,actorId)=>A.withReadCache?A.withReadCache(()=>E.context(actorId).rows(alias)):E.context(actorId).rows(alias);
E.notify=(note,actorId,action)=>{
 requireValue(A.prop(note.propertyId),'Notification hotel is missing.','INVALID');
 const ids=[...new Set(note.recipientIds||[])].filter(id=>{const p=A.person(id);return p?.status!=='inactive'&&p&&(p.level==='group_executive'||A.personAssigned(p,note.propertyId));});
 const made=[];for(const recipientId of ids){const key=note.dedupeKey?note.dedupeKey+':'+recipientId:null;if(key&&A.get('v8Notifications').some(n=>n.dedupeKey===key))continue;
  const row={id:A.uid('NOTICE'),propertyId:note.propertyId,recipientId,title:String(note.title||'Workspace update').slice(0,180),body:String(note.body||'').slice(0,1000),entity:copy(note.entity||{}),priority:note.priority||'normal',readAt:null,createdAt:A.now(),updatedAt:A.now(),revision:1,history:[{at:A.now(),actorId,action:action||'notify'}],dedupeKey:key};A.add('v8Notifications',row);made.push(row);
 }return made;
};
E.dispatch=(action,payload,actorId,expectedVersion)=>{
 try{
  requireValue(typeof action==='string'&&action.includes('.'),'Choose a supported workspace action.','INVALID');const [namespace,...rest]=action.split('.'),spec=modules.get(namespace),ctx=E.context(actorId,action);
  requireValue(ctx.actor&&ctx.actor.status!=='inactive','An active employee or local owner preview is required.','AUTH');requireValue(spec,'This workspace action is unavailable.','UNKNOWN');payload=copy(payload||{});
  requireValue(!payload.actorId&&!payload.authenticatedActorId,'The signed-in account determines the actor.','ACTOR_OVERRIDE');
  if(payload.propertyId)requireValue(ctx.propertyIds.includes(payload.propertyId),'This hotel is outside your assigned scope.','SCOPE');
  if(payload.id){let row;for(const alias of Object.keys(spec.collections||{})){row=ctx.row(alias,payload.id);if(row)break;}requireValue(row,'This record is unavailable in your workspace.','NOT_FOUND');requireValue(Number.isInteger(expectedVersion)&&expectedVersion===Number(row.revision||1),'This record changed. Refresh it before trying again.','STALE_VERSION');}
  let result,caught;const saved=A.atomic(()=>{try{result=spec.reduce(rest.join('.'),payload,ctx);requireValue(result&&result.row,'The workspace did not return a saved record.','INVALID');}catch(err){caught=err;throw err;}});
  if(caught)throw caught;requireValue(saved!==false,'Unable to save. No partial changes were kept.','STORAGE');return {ok:true,...copy(result)};
 }catch(error){return {ok:false,code:error.code||'INVALID',error:error.message||'Unable to complete this action.'};}
};
const assignmentVisible=(row,ctx)=>ctx.actor?.isLocalPreview||row.assigneeId===ctx.actorId||row.reviewerId===ctx.actorId||row.createdById===ctx.actorId||E.canAssign(ctx.actor,A.person(row.assigneeId),row.propertyId);
const duty={management:['Review today’s department handover','Check unresolved cases','Confirm owners for priority actions','Record the daily management note'],rooms:['Prepare the next arrival handover','Check arrivals and room readiness','Record guest requests for the next shift','Confirm outstanding follow-ups'],housekeeping:['Complete assigned room readiness checks','Inspect room presentation','Record supply and maintenance exceptions','Submit the shift inspection note'],engineering:['Check scheduled equipment maintenance','Verify equipment condition safely','Record readings and observed defects','Confirm the follow-up owner'],security:['Complete the public-area safety round','Check access points and public areas','Record any observed hazards','Hand over unresolved incidents'],food:['Complete outlet service preparation','Check labelled stock and service readiness','Record shortages or quality exceptions','Confirm the service handover'],finance:['Review the daily reconciliation queue','Match the recorded totals and references','Flag exceptions for the correct approver','Record the finance handover'],people:['Prepare the employee services handover','Check pending staff requests','Confirm the next roster and acknowledgements','Record any follow-up needed'],commercial:['Prepare the next guest campaign brief','Check audience, offer and dates','Review approved imagery and copy','Submit the brief for review'],purchasing:['Review purchase requests and delivery dates','Confirm requested quantities and budget owner','Record supplier quotation references','Flag any late delivery'],guest:['Follow up on guest experience requests','Review open guest feedback','Confirm the responsible department','Record the guest outcome'],it:['Complete the service-desk check','Review system and device requests','Record service availability and exceptions','Confirm the next support owner']};
E.register({namespace:'assignment',collections:{assignments:'v8Assignments'},visible:(a,r,c)=>assignmentVisible(r,c),seed(){
 const rows=[];for(const p of A.get('people').filter(p=>p.status!=='inactive')){const props=E.propertyIds(p),propertyId=props.includes(p.propertyId)?p.propertyId:props[0];if(!propertyId)continue;const reviewer=E.managerOf(p)||A.get('people').find(x=>x.propertyId===propertyId&&x.level==='general_manager'&&x.id!==p.id);if(!reviewer||reviewer.id===p.id)continue;const d=p.departmentCode==='commercial'&&!/marketing|content|digital|communications/i.test(p.role)?['Follow up today’s sales opportunities','Review the next contact for each assigned opportunity','Prepare the quotation details for review','Record the outcome and next follow-up']:duty[p.departmentCode]||duty.management,index=rows.length,status=index%13===0?'completed':index%11===0?'review':index%5===0?'in_progress':'assigned',id='WORK-'+p.id;
 rows.push({id,propertyId,departmentCode:p.departmentCode,assigneeId:p.id,reviewerId:reviewer.id,createdById:reviewer.id,title:d[0],description:'Complete this shift handover for '+(p.teamName||p.role)+'. Record exceptions and the action owner so the next shift can continue without repeating the checks.',priority:index%9===0?'high':'normal',status,dueAt:'2026-12-20T16:00:00+07:00',checklist:d.slice(1).map((text,i)=>({id:id+'-'+i,text,done:['review','completed'].includes(status)||status==='in_progress'&&i===0})),comments:['review','completed'].includes(status)?[{id:id+'-NOTE',actorId:p.id,at:'2026-12-17T05:30:00Z',text:'Checks completed. The next shift has the exception list and responsible contacts.'}]:[],history:[{at:'2026-12-17T02:00:00Z',actorId:reviewer.id,action:'assignment.create'}],revision:1,createdAt:'2026-12-17T02:00:00Z',updatedAt:'2026-12-17T05:30:00Z',isDemo:true});
 }return {assignments:rows};
},reduce(action,p,c){
 if(action==='create'){
  const person=A.person(p.assigneeId),propertyId=p.propertyId,reviewer=A.person(p.reviewerId);c.require(person&&person.status!=='inactive'&&A.personAssigned(person,propertyId),'Choose an active employee assigned to this hotel.','INVALID');c.require(E.canAssign(c.actor,person,propertyId),'Only the responsible manager may assign this employee.');
  c.require(reviewer&&reviewer.id!==person.id&&E.canAssign(reviewer,person,propertyId),'Choose an independent manager who can review this department.','INVALID');
  const title=String(p.title||'').trim(),description=String(p.description||'').trim(),steps=[].concat(p.checklist||[]).map(x=>String(typeof x==='string'?x:x.text||'').trim()).filter(Boolean);c.require(title.length>=5&&title.length<=180&&description.length>=12&&description.length<=4000,'Add a clear title and a useful task brief.','INVALID');c.require(steps.length>0&&steps.length<=30&&steps.every(s=>s.length<=500),'Add between one and 30 concise checklist steps.','INVALID');c.require(p.dueAt&&Number.isFinite(Date.parse(p.dueAt)),'Choose a valid deadline.','INVALID');c.require(['normal','high','urgent'].includes(p.priority||'normal'),'Choose a valid priority.','INVALID');
  const id=c.uid('WORK'),row=c.add('assignments',{id,propertyId,departmentCode:person.departmentCode,title,description,assigneeId:person.id,reviewerId:reviewer.id,createdById:c.actorId,priority:p.priority||'normal',dueAt:p.dueAt,status:'assigned',checklist:steps.map((text,i)=>({id:id+'-'+i,text,done:false})),comments:[],relatedRecord:p.relatedRecord||null});
  c.notify({propertyId,recipientIds:[person.id],title:'New task: '+title,body:'Your manager assigned this task. Open it to see the deadline and checklist.',entity:{kind:'assignment',id},priority:row.priority});return {row,message:'Task assigned. It is now in the employee’s work queue.'};
 }
 const row=c.requireRow('assignments',p.id),own=row.assigneeId===c.actorId,review=(row.reviewerId===c.actorId||E.canAssign(c.actor,A.person(row.assigneeId),row.propertyId))&&row.assigneeId!==c.actorId,closed=['completed','cancelled'].includes(row.status);let patch={},recipients=[],message;
 if(action==='start'){c.require(own&&['assigned','returned'].includes(row.status),'Only the assigned employee can start this task.');patch={status:'in_progress'};message='Task started.';}
 else if(action==='check'){c.require(own&&['in_progress','returned'].includes(row.status),'Start the task before updating its checklist.');c.require(row.checklist.some(x=>x.id===p.stepId),'Checklist step not found.','INVALID');patch={checklist:row.checklist.map(x=>x.id===p.stepId?{...x,done:!!p.done}:x)};message='Checklist saved.';}
 else if(action==='comment'){const text=String(p.text||'').trim();c.require(!closed&&text.length>=3&&text.length<=3000,'Add a note between 3 and 3,000 characters to an open task.','INVALID');patch={comments:[...(row.comments||[]),{id:c.uid('NOTE'),actorId:c.actorId,at:c.now(),text}]};recipients=[row.assigneeId,row.reviewerId].filter(id=>id!==c.actorId);message='Note added.';}
 else if(action==='submit'){c.require(own&&['in_progress','returned'].includes(row.status),'Only the assigned employee can submit active work.');c.require(row.checklist.length&&row.checklist.every(x=>x.done),'Complete every checklist step before submitting.','CHECKLIST');const text=String(p.text||'').trim();c.require(text.length>=10&&text.length<=3000,'Add a short result note for your manager.','INVALID');patch={status:'review',submittedAt:c.now(),comments:[...(row.comments||[]),{id:c.uid('NOTE'),actorId:c.actorId,at:c.now(),text}]};recipients=[row.reviewerId];message='Submitted to your manager for review.';}
 else if(action==='accept'){
  c.require(review&&row.status==='review','An independent manager must review submitted work.');
  const text=String(p.text||'').trim();c.require(text.length<=3000,'Keep manager feedback within 3,000 characters.','INVALID');
  patch={status:'completed',completedAt:c.now(),acceptedById:c.actorId};
  if(text)patch.comments=[...(row.comments||[]),{id:c.uid('NOTE'),actorId:c.actorId,at:c.now(),text}];
  recipients=[row.assigneeId];message='Work accepted and marked complete.';
 }
 else if(action==='return'){c.require(review&&row.status==='review','Only a reviewer can return submitted work.');const text=String(p.text||'').trim();c.require(text.length>=10,'Explain what the employee needs to change.','INVALID');patch={status:'returned',comments:[...(row.comments||[]),{id:c.uid('NOTE'),actorId:c.actorId,at:c.now(),text}]};recipients=[row.assigneeId];message='Returned with the manager’s feedback.';}
 else if(action==='block'){c.require(own&&!closed&&row.status!=='review','Only the assigned employee can report a blocker on active work.');const text=String(p.text||'').trim();c.require(text.length>=10,'Explain what is blocking the task.','INVALID');patch={status:'blocked',blockedReason:text};recipients=[row.reviewerId];message='Blocker sent to your manager.';}
 else if(action==='resume'){c.require((own||review)&&row.status==='blocked','This task is not blocked or is outside your role.');patch={status:'in_progress',blockedReason:null};recipients=[row.assigneeId].filter(id=>id!==c.actorId);message='Task resumed.';}
 else if(action==='cancel'){c.require(review&&!closed,'Only a manager can cancel active work.');const text=String(p.text||'').trim();c.require(text.length>=10,'Give a reason for cancelling this task.','INVALID');patch={status:'cancelled',cancelReason:text};recipients=[row.assigneeId];message='Task cancelled with a recorded reason.';}
 else c.require(false,'This task action is unavailable.','UNKNOWN');
 const saved=c.patch('assignments',row.id,patch);if(recipients.length)c.notify({propertyId:row.propertyId,recipientIds:recipients,title:row.title,body:message,entity:{kind:'assignment',id:row.id},priority:row.priority});return {row:saved,message};
}});
E.register({namespace:'notice',collections:{notifications:'v8Notifications'},visible:(a,r,c)=>r.recipientId===c.actorId||c.actor?.isLocalPreview,seed(){return {notifications:A.get('v8Assignments').filter(r=>!['completed','cancelled'].includes(r.status)).map(r=>({id:'NOTICE-'+r.id,propertyId:r.propertyId,recipientId:r.status==='review'?r.reviewerId:r.assigneeId,title:r.status==='review'?'Ready for review: '+r.title:r.title,body:r.status==='review'?'Your employee has completed the checklist and recorded a result.':'Your next shift task is ready. Open it for the checklist and deadline.',entity:{kind:'assignment',id:r.id},priority:r.priority,readAt:null,revision:1,history:[],createdAt:'2026-12-17T04:00:00Z',updatedAt:'2026-12-17T04:00:00Z',isDemo:true}))};},reduce(action,p,c){c.require(action==='read','This notification action is unavailable.','UNKNOWN');const row=c.requireRow('notifications',p.id);c.require(row.recipientId===c.actorId||c.actor.isLocalPreview,'Only the recipient can mark this notification read.');return {row:c.patch('notifications',p.id,{readAt:c.now()}),message:'Notification read.'};}});
E.syncCaseNotifications=(caseId,actorId)=>{
 const cases=caseId?[A.row('operationCases',caseId)].filter(Boolean):A.get('operationCases');const signals=A.saved.v8CaseSignals||={};
 for(const c of cases){const ready=A.workflow.readySteps(c)||[],ids=ready.map(s=>s.id).sort(),previous=signals[c.id];
  if(!previous){const participants=[c.ownerId,...(c.steps||[]).map(s=>s.assigneeId)].filter(Boolean);E.notify({propertyId:c.propertyId,recipientIds:participants,title:'Case opened: '+c.title,body:'Departments are coordinated in one case. Your step becomes actionable when its required approvals are complete.',entity:{kind:'case',id:c.id},priority:c.priority,dedupeKey:'case-open:'+c.id},actorId,'case.route');}
  for(const s of ready)if(!previous||!previous.ready.includes(s.id))E.notify({propertyId:c.propertyId,recipientIds:[s.assigneeId||c.ownerId],title:'Ready: '+s.title,body:c.title+' · the required earlier steps are complete.',entity:{kind:'case',id:c.id},priority:c.priority,dedupeKey:'case-ready:'+c.id+':'+s.id+':'+(c.version||1)},actorId,'case.ready');
  if(previous&&previous.status!==c.status&&['closed','resolved','cancelled'].includes(c.status))E.notify({propertyId:c.propertyId,recipientIds:[c.ownerId,...(c.steps||[]).map(s=>s.assigneeId)],title:'Case '+c.status+': '+c.title,body:'The shared case record contains the decision, handovers and completion history.',entity:{kind:'case',id:c.id},dedupeKey:'case-status:'+c.id+':'+c.status+':'+(c.version||1)},actorId,'case.status');
  signals[c.id]={ready:ids,status:c.status};
 }
};
const dispatch=E.dispatch;E.dispatch=(...args)=>{const result=A.withReadCache?A.withReadCache(()=>dispatch(...args)):dispatch(...args);A.invalidateReadCache?.();return result;};
})();
