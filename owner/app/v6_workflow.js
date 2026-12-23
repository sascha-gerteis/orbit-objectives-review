/* ORBIT 6. One case, named responsibility, explicit approvals and auditable outcomes.
   Shared browser/server record service. No external charge, access control or chemical action is executed. */
(function () {
  'use strict';
  const A = window.Orbit, W = A.workflow = {};
  const copy = x => JSON.parse(JSON.stringify(x));
  const done = s => ['completed','approved','skipped'].includes(s.status);
  const managers = new Set(['group_executive','general_manager','director','department_manager','assistant_manager','supervisor','shared_director','shared_manager']);
  const roleRules = {
    gsa:['rooms','Guest Service Agent|Front Desk Agent|Reception'],fom:['rooms','Front Office Manager'],dm:['rooms','Duty Manager|Front Office Supervisor|Guest Service Supervisor'],
    reservations:['rooms','Reservations Agent'],security:['security','Security Officer'],security_supervisor:['security','Security Supervisor|Security Manager|Director of Security'],
    hk:['housekeeping','Room Attendant|Public Area Attendant'],hk_supervisor:['housekeeping','Floor Supervisor|Executive Housekeeper'],engineering:['engineering','HVAC Technician|Maintenance Technician'],
    chief_engineer:['engineering','Chief Engineer|Director of Engineering|Engineering Supervisor'],kitchen:['food','Commis Chef|Cook'],chef:['food','Executive Chef|Sous Chef|Breakfast Chef|Head Chef'],
    banquet:['guest','Banquet|Event|Meeting Coordinator'],purchasing:['purchasing','Purchasing|Buyer|Stores'],finance:['finance','Finance|Account|Cashier'],marketing:['commercial','Marketing|Content'],
    sales:['commercial','Sales'],gm:['management','General Manager'],rm:['management','Operations Manager|Director of Operations|Resident Manager|Rooms Manager'],
    hr:['people','HR|People|Human'],it:['it','IT'],guest:['guest','Guest Relations|Guest Service'],service:['food','Service Attendant|Waiter|Waitress|Restaurant Captain'],food_manager:['food','Food.*Beverage|Outlet Manager|Breakfast Manager|Restaurant Manager']
  };
  const property = id => A.get('properties').find(p=>p.id===id);
  const person = id => A.get('people').find(p=>p.id===id);
  const manager = p => p && managers.has(p.level);
  const assigned = (p,prop) => !!p && p.status!=='inactive' && (p.propertyId===prop || (A.personAssigned && A.personAssigned(p,prop)) || p.propertyId==='group' && p.level==='group_executive');
  const state = c => c.status==='closed'?'closed':c.steps.every(done)?'ready_to_close':c.steps.some(s=>s.status==='blocked'||s.status==='rejected')?'blocked':c.steps.some(s=>s.status!=='pending'&&s.status!=='skipped')?'in_progress':'open';
  const denied = (error,code='FORBIDDEN') => ({ok:false,error,code});
  function fail(message,code='INVALID'){const e=new Error(message);e.code=code;throw e;}
  function requiredText(value,label,min=5,max=4000){const v=String(value??'').trim();if(v.length<min||v.length>max)fail(label+' must contain '+min+'–'+max+' characters.');return v;}
  const event = (actor,type,text,stepId) => ({id:A.uid('WF-EVENT'),at:A.now(),actorId:actor,type,text,...(stepId?{stepId}:{})});
  const allow = reason => ({allowed:!reason,reason:reason||''});
  const prereqs = (c,s) => s.dependsOn.every(id=>done(c.steps.find(x=>x.id===id)||{}));
  const latest = rows => [...new Map(rows.filter(r=>r.status==='published').sort((a,b)=>a.version-b.version).map(x=>[x.id,x])).values()];
  W.roles = prop => Object.fromEntries(Object.keys(roleRules).map(key=>[key,W.eligibleActors(prop,key)[0]?.id||null]));
  W.eligibleActors = (prop,key) => {
    const rule=roleRules[key];if(!rule)return [];
    const shared=new Set(A.get('assignments').filter(x=>x.propertyId===prop&&Number(x.allocationFte)>0&&(!x.effectiveFrom||x.effectiveFrom<=A.today())&&(!x.effectiveTo||x.effectiveTo>=A.today())).map(x=>x.personId));
    const people=A.get('people').filter(p=>p.status!=='inactive'&&p.departmentCode===rule[0]&&(p.propertyId===prop||shared.has(p.id)));
    const exact=people.filter(p=>new RegExp(rule[1],'i').test(p.role||''));
    if(exact.length)return exact.sort((a,b)=>(a.propertyId===prop?0:1)-(b.propertyId===prop?0:1));
    // Small properties deliberately combine specialist work with an explicitly named local role.
    const fallback=people.filter(p=>['fom','dm','hk_supervisor','chief_engineer','chef','food_manager','security_supervisor','rm'].includes(key)?manager(p):!manager(p));
    return fallback.length?fallback:people;
  };
  W.actor = () => A.ui?.route?.q?.staff || A.saved?.preferences?.workflowActorId || A.saved?.preferences?.actorId || null;
  W.policy = prop => copy(A.get('workflowPolicies').find(p=>p.propertyId===prop)||{id:prop+'-policy',propertyId:prop,smokingCharge:5000,currency:'THB',purchaseGmThreshold:50000,version:1});
  W.templates = () => latest(A.get('workflowTemplates')).map(copy);
  W.template = id => W.templates().find(t=>t.id===id);
  W.describeState = c => ({open:'Ready to start',in_progress:'In progress',blocked:'Needs attention',ready_to_close:'Ready to close',closed:'Closed'})[state(c)]||'Open';
  W.canSee = (c,actorId) => {
    if(!c)return false;if(!actorId)return true;
    const p=person(actorId);if(!assigned(p,c.propertyId))return false;
    if(p.level==='group_executive'||p.departmentCode==='management')return true;
    return c.ownerId===actorId||c.createdById===actorId||c.pendingHandover?.toPersonId===actorId||c.steps.some(s=>s.assigneeId===actorId||manager(p)&&s.departmentCode===p.departmentCode);
  };
  W.visibleCases = ({scope='group',actorId=null}={}) => A.get('operationCases').filter(c=>(scope==='group'||c.propertyId===scope)&&W.canSee(c,actorId)).map(c=>({...c,status:state(c)}));
  W.readySteps = c => c.steps.filter(s=>['pending','in_progress','rejected','blocked'].includes(s.status)&&prereqs(c,s)&&W.branchState(c,s)==='active');
  W.can = (c,stepId,action,actorId) => {
    if(!c)return allow('Case not found.');const p=person(actorId);
    if(!p)return allow('Choose a named team member to act.');if(!assigned(p,c.propertyId))return allow('This person is not assigned to this hotel.');
    if(!W.canSee(c,actorId))return allow('This case is outside this person’s work area.');
    const lead=c.ownerId===actorId||p.departmentCode==='management'||p.level==='group_executive';
    if(action==='reopen')return allow(c.status!=='closed'?'Only a closed case can be reopened.':!lead?'The case owner or hotel leadership must reopen this case.':'');
    if(c.status==='closed')return allow('Reopen this case before making a change.');
    if(['comment'].includes(action))return allow('');
    if(action==='record_cost'&&p.departmentCode==='finance')return allow('');
    if(['close','handover','record_cost'].includes(action))return allow(!lead?'The case owner or hotel leadership must take this action.':action==='close'&&!c.steps.every(done)?'Complete every required step before closing the case.':'');
    if(action==='accept_handover')return allow(c.pendingHandover?.toPersonId!==actorId?'Only the named incoming owner can accept this handover.':'');
    const s=c.steps.find(x=>x.id===stepId);if(!s)return allow('Step not found.');
    if(action==='rework_step')return allow(!lead?'The case owner or hotel leadership must request corrective work.':s.status==='skipped'?'This branch does not apply to the case.':'');
    if(action==='reassign')return allow(!(lead||manager(p)&&p.departmentCode===s.departmentCode)?'A responsible manager must assign this step.':done(s)?'Completed steps keep their original owner.':'');
    if(s.assigneeId!==actorId)return allow('This step belongs to '+(person(s.assigneeId)?.name||'an unassigned specialist')+'.');
    if(!W.eligibleActors(c.propertyId,s.roleKey).some(x=>x.id===actorId))return allow('This role is not authorized for this step.');
    if(!done(s)&&W.branchState(c,s)!=='active')return allow(W.branchState(c,s)==='awaiting_diagnosis'?'Engineering must record the diagnosis and parts decision first.':W.branchState(c,s)==='awaiting_quotation'?'Purchasing must record the supplier quotation amount first.':'Finish the linked prerequisite steps first.');
    if(!prereqs(c,s))return allow('Finish the linked prerequisite steps first.');
    if(done(s))return allow('This step has already been completed.');
    if(action==='start')return allow(s.kind==='approval'?'This step needs an approval decision.':s.status!=='pending'?'This step has already started.':'');
    if(action==='block')return allow(s.status==='blocked'?'This step is already on hold.':'');
    if(action==='resume')return allow(!['blocked','rejected'].includes(s.status)?'Only a held or rejected step can be resumed.':'');
    if(action==='complete'&&s.independent&&s.dependsOn.some(id=>c.steps.find(x=>x.id===id)?.completedById===actorId))return allow('A different authorized person must verify this work.');
    if(action==='complete')return allow(s.kind==='approval'?'Use Approve or Return for correction.':!['pending','in_progress'].includes(s.status)?'Resume this step before completing it.':'');
    if(action==='approve'||action==='reject') {
      if(s.kind!=='approval'&&s.kind!=='verification')return allow('This step does not accept an approval decision.');
      if(!['pending','in_progress'].includes(s.status))return allow('Resume this step before reviewing it.');
      if(s.independent && s.dependsOn.some(id=>c.steps.find(x=>x.id===id)?.completedById===actorId))return allow('A different authorized person must verify this work.');
      return allow('');
    }
    return allow('This action is not available.');
  };
  W.nextActions = (c,actorId) => W.readySteps(c).flatMap(s=>{
    const action=s.status==='blocked'||s.status==='rejected'?'resume':s.kind==='approval'?'approve':'complete';
    return W.can(c,s.id,action,actorId).allowed?[{step:s,action,label:action==='approve'?'Review & approve':action==='resume'?'Resume step':'Complete step'}]:[];
  });
  W.operationTime = () => A.workflowClock?.() || A.seed.snapshotAt || A.now();
  W.metrics = (scope='group',actorId=null) => {
    const rows=W.visibleCases({scope,actorId}),ids=new Set(rows.map(x=>x.id)),costs=A.get('caseCosts').filter(x=>ids.has(x.caseId));
    return {total:rows.length,open:rows.filter(x=>x.status!=='closed').length,blocked:rows.filter(x=>x.status==='blocked').length,overdue:rows.filter(x=>x.status!=='closed'&&Date.parse(x.dueAt)<Date.parse(W.operationTime())).length,ready:rows.filter(x=>x.status==='ready_to_close').length,closed:rows.filter(x=>x.status==='closed').length,approvalCount:rows.reduce((n,c)=>n+W.readySteps(c).filter(s=>s.kind==='approval'&&s.status!=='blocked').length,0),cost:costs.filter(x=>x.kind==='actual_expense').reduce((n,x)=>n+x.amount,0),guestCharges:costs.filter(x=>x.kind==='guest_charge').reduce((n,x)=>n+x.amount,0)};
  };
  W.validateTemplate = t => {
    const errors=[];if(!t||typeof t!=='object')return ['Template is required.'];
    if(!/^[a-z][a-z0-9_-]{2,70}$/.test(t.id||''))errors.push('Use a stable template ID with letters, digits and hyphens.');
    if(!String(t.name||'').trim()||String(t.name).length>150)errors.push('Template needs a short name.');
    if(!Array.isArray(t.steps)||!t.steps.length||t.steps.length>30)return errors.concat('Use 1–30 steps.');
    const ids=t.steps.map(x=>x.id);if(new Set(ids).size!==ids.length)errors.push('Step IDs must be unique.');
    for(const s of t.steps){if(!/^[a-z][a-z0-9_-]{1,60}$/.test(s.id||''))errors.push('Invalid step ID.');if(!s.title||!roleRules[s.roleKey])errors.push('Each step needs a title and a supported role.');if(!['task','approval','verification'].includes(s.kind))errors.push('Unsupported step type.');if(!Array.isArray(s.dependsOn)||s.dependsOn.some(x=>!ids.includes(x)||x===s.id))errors.push('A prerequisite is missing or refers to itself.');if(s.effect&&!['room_hold','room_clean','room_inspect','room_release','quarantine','dispose','smoking_charge','minibar_charge','purchase_approve','purchase_order','purchase_receive','safe_access','return_valuable'].includes(s.effect))errors.push('Unsupported protected effect.');if(s.when&&!['eq','gt','gte'].includes(s.when.operator))errors.push('Unsupported branch condition.');for(const f of s.requires||[]){if(!/^[a-zA-Z][a-zA-Z0-9_]{1,60}$/.test(f.key||''))errors.push('Invalid field key.');if(!['text','checkbox','number','select','person'].includes(f.type))errors.push('Unsupported input type.');if(f.type==='select'&&(!Array.isArray(f.options)||!f.options.length))errors.push('Choice fields need options.');}}
    if(t.steps.some(s=>s.effect)&&!A.seed.workflowTemplates?.some(x=>x.signature&&x.id===(t.sourceTemplateId||t.id)))errors.push('Protected effects may only appear in a controlled copy of a baseline signature procedure.');
    const controls={room_hold:['dm','approval'],room_clean:['hk','task'],room_inspect:['hk_supervisor','verification'],room_release:['dm','approval'],quarantine:['kitchen','task'],dispose:['purchasing','task'],smoking_charge:['fom','approval'],minibar_charge:['fom','approval'],purchase_approve:['rm','approval'],purchase_order:['purchasing','task'],purchase_receive:['purchasing','task'],safe_access:['dm','task'],return_valuable:['dm','approval']};
    for(const s of t.steps){if(s.effect&&controls[s.effect]&&(s.roleKey!==controls[s.effect][0]||s.kind!==controls[s.effect][1]))errors.push('Protected effects require their authorized role and step type.');if(s.effect==='room_inspect'&&!s.independent)errors.push('Room inspection requires an independent reviewer.');if(s.effect==='safe_access'&&!(s.requires||[]).some(f=>f.key==='witnessId'&&f.type==='person'&&f.roleKey==='security_supervisor'))errors.push('Safe access requires a named authorized witness.');}
    const visit=(id,path=new Set())=>{if(path.has(id)){errors.push('Step dependencies contain a cycle.');return;}const n=new Set(path);n.add(id);for(const pre of t.steps.find(x=>x.id===id)?.dependsOn||[])if(ids.includes(pre))visit(pre,n);};for(const id of ids)visit(id);
    if(!t.steps.some(s=>s.kind==='verification'||s.kind==='approval'))errors.push('An independent review or approval step is required.');
    return [...new Set(errors)];
  };
  function applies(s,c){if(!s.when)return true;const v=c.fields[s.when.field];return s.when.operator==='eq'?v===s.when.value:s.when.operator==='gt'?Number(v)>Number(s.when.value):Number(v)>=Number(s.when.value);}
  const stagedAc = c => (c.sourceTemplateId||c.templateId)==='ac_failure'&&c.sopSnapshot?.steps?.some(s=>s.id==='diagnose'&&s.requires?.some(f=>f.key==='partsRequired'&&f.decision===true));
  const supplied = v => v!==undefined&&v!==null&&!(typeof v==='string'&&!v.trim());
  W.branchState = (c,step) => {
    const s=typeof step==='string'?c.steps.find(x=>x.id===step):step;if(!s?.when)return 'active';
    if(!stagedAc(c))return applies(s,c)?'active':'not_required';
    const diagnosis=c.steps.find(x=>x.id==='diagnose'),quote=c.steps.find(x=>x.id==='quote');
    if(!done(diagnosis||{})||typeof c.fields.partsRequired!=='boolean')return 'awaiting_diagnosis';
    if(s.when.field==='purchaseAmount'&&c.fields.partsRequired===true&&(!done(quote||{})||!supplied(c.fields.purchaseAmount)))return 'awaiting_quotation';
    if(!prereqs(c,s))return 'awaiting_prerequisites';
    if(c.fields.partsRequired===false)return 'not_required';
    return applies(s,c)?'active':'not_required';
  };
  function resolveBranches(c){
    if(!stagedAc(c))return;
    // Resolve only after evidence and the actual prerequisite chain exist. Unknown is never a false decision or a zero quote.
    for(let pass=0;pass<c.steps.length;pass++){let changed=false;for(const s of c.steps.filter(x=>x.when)){
      const branch=W.branchState(c,s);if(branch==='not_required'&&s.status==='pending'){s.status='skipped';s.skipReason=c.fields.partsRequired===false?'Engineering confirmed that replacement parts are not required.':'The recorded quotation is within the pinned hotel approval limit.';changed=true;}
      else if(branch!=='not_required'&&s.status==='skipped'){s.status='pending';delete s.skipReason;changed=true;}
    }if(!changed)break;}
  }
  function inputsFor(step,data) {
    const out={};for(const f of step.requires||[]){const v=data[f.key];if(f.type==='person'){if(!person(v))fail('Choose a valid '+f.label.toLowerCase()+'.');out[f.key]=v;}else if(f.type==='checkbox'){if(f.decision){if(typeof v!=='boolean')fail('Choose yes or no for '+f.label.toLowerCase()+'.');out[f.key]=v;}else{if(v!==true)fail(f.label+' must be confirmed.');out[f.key]=true;}}else if(f.type==='number'){const n=Number(v);if(!supplied(v)||!['number','string'].includes(typeof v)||!Number.isFinite(n)||n<(f.min??0)||n>(f.max??1e9))fail('Enter a valid '+f.label.toLowerCase()+'.');out[f.key]=n;}else if(f.type==='select'){if(!f.options.map(x=>typeof x==='object'?x.value:x).includes(v))fail('Choose '+f.label.toLowerCase()+'.');out[f.key]=v;}else out[f.key]=requiredText(v,f.label,f.minLength||3,1500);}return out;
  }
  W.buildCase = (input,actorId,{id,at}={}) => {
    const tpl=W.template(input.templateId);if(!tpl)fail('Choose a published procedure.');
    const prop=property(input.propertyId);if(!prop)fail('Choose an existing hotel.');if(!assigned(person(actorId),prop.id))fail('Choose an assigned hotel team member.','FORBIDDEN');
    const errors=W.validateTemplate(tpl);if(errors.length)fail(errors.join(' '));
    if(tpl.propertyIds?.length&&!tpl.propertyIds.includes(prop.id))fail('This procedure is not published for this hotel.');
    const roles=W.roles(prop.id),fields=copy(input.fields||{}),when=at||A.now(),policy=W.policy(prop.id);
    for(const f of tpl.fields||[]){if(!supplied(fields[f.key])){if(f.required)fail(f.label+' is required.');delete fields[f.key];continue;}if(f.type==='checkbox'&&typeof fields[f.key]!=='boolean')fail(f.label+' must be a yes / no choice.');if(f.type==='number'&&(!['number','string'].includes(typeof fields[f.key])||!Number.isFinite(Number(fields[f.key]))||Number(fields[f.key])<0||Number(fields[f.key])>1e8))fail(f.label+' must be a non-negative number.');}
    for(const key of ['roomId','reservationId','batchId','eventId'])if(input[key]){const coll={roomId:'rooms',reservationId:'reservations',batchId:'inventoryBatches',eventId:'events'}[key],r=A.row(coll,input[key]);if(!r||r.propertyId!==prop.id)fail('The '+key+' does not belong to this hotel.');}
    if(input.roomId&&input.reservationId){const r=A.row('reservations',input.reservationId);if(r.roomId&&r.roomId!==input.roomId)fail('The stay and room do not match.');}
    const effectiveType=tpl.sourceTemplateId||tpl.id;
    if(['smoking','safe_valuables','ac_failure','minibar_dispute'].includes(effectiveType)&&!input.roomId)fail('Select the related room.');
    if(effectiveType==='expired_ingredients'&&!input.batchId)fail('Select the affected batch.');
    if(effectiveType==='ac_failure'&&((supplied(fields.partsRequired)&&typeof fields.partsRequired!=='boolean')||(supplied(fields.purchaseAmount)&&(!Number.isFinite(Number(fields.purchaseAmount))||Number(fields.purchaseAmount)<0))))fail('Any reported parts decision or estimate must be valid; engineering and purchasing will confirm them.');
    if(effectiveType==='wedding_decor'&&(typeof fields.marketingRequired!=='boolean'||!Number.isFinite(Number(fields.purchaseAmount))||Number(fields.purchaseAmount)<0))fail('Record whether design coordination is needed and a valid recovery estimate.');
    if(effectiveType==='minibar_dispute'&&(!Number.isFinite(Number(fields.minibarAmount))||Number(fields.minibarAmount)<0||!String(fields.consumptionReference||'').trim()))fail('Record a valid disputed amount and a unique consumption reference.');
    const c={id:id||A.uid('CASE'),propertyId:prop.id,templateId:tpl.id,sourceTemplateId:effectiveType,templateVersion:tpl.version,sopSnapshot:copy(tpl),policySnapshot:policy,title:requiredText(input.title||tpl.name,'Case title',3,180),summary:requiredText(input.summary||tpl.description,'What happened',5,4000),priority:['urgent','high','medium','low'].includes(input.priority)?input.priority:'medium',status:'open',ownerId:roles[tpl.ownerRole||'dm']||prop.generalManagerId,createdById:actorId,roomId:input.roomId||null,reservationId:input.reservationId||null,batchId:input.batchId||null,eventId:input.eventId||null,fields,steps:[],history:[],version:1,createdAt:when,updatedAt:when,dueAt:input.dueAt||new Date(Date.parse(when)+(tpl.targetMinutes||180)*60000).toISOString(),source:'demonstration'};
    c.steps=tpl.steps.map(s=>{const resolved=copy(s);if(resolved.id==='gm_budget'&&resolved.when?.field==='purchaseAmount')resolved.when.value=Number(policy.purchaseGmThreshold);return {...resolved,assigneeId:roles[s.roleKey]||null,status:stagedAc(c)||applies(resolved,c)?'pending':'skipped',evidence:{}};});
    if(c.steps.some(s=>!s.assigneeId&&s.status!=='skipped'))fail('This hotel has an unfilled required role. Assign a qualified person before opening the case.');
    c.history=[{id:'created-'+c.id,at:when,actorId,type:'created',text:'Case opened using '+tpl.name+' version '+tpl.version+'.'}];return c;
  };
  function addCost(c,actorId,kind,amount,ref,note,stepId) {
    amount=Number(amount);if(!Number.isFinite(amount)||amount<0||amount>1e9)fail('Enter a valid positive amount.');
    const key=[c.propertyId,kind,ref].join('|');if(A.get('caseCosts').some(x=>x.postingKey===key))fail('This financial reference has already been recorded.','DUPLICATE');
    const record={id:A.uid('COST'),caseId:c.id,propertyId:c.propertyId,kind,amount,currency:'THB',reference:ref,note,stepId:stepId||null,postingKey:key,createdAt:A.now(),createdById:actorId,status:kind==='guest_charge'?'recorded_not_collected':'recorded',source:'demonstration',isDemo:true};A.add('caseCosts',record);return record;
  }
  function effect(c,s,actorId) {
    if(s.effectAppliedAt&&['smoking_charge','minibar_charge','purchase_approve','purchase_order','purchase_receive','dispose'].includes(s.effect))fail('This step already has an immutable financial posting. Review an explicit adjustment before repeating it.','POSTED');
    const note=s.note||'',room=c.roomId&&A.row('rooms',c.roomId),input=s.evidence||{};
    if(s.effect==='room_hold'&&room){const previous=room.workflowHoldCaseIds||[],holdIds=[...new Set([...previous,c.id])];A.patch('rooms',room.id,{workflowHoldCaseIds:holdIds,operationalStatus:'out_of_order',bookingStatus:'blocked',blockReason:c.title,workflowPreviousStatus:previous.length?room.workflowPreviousStatus:{status:room.status,operationalStatus:room.operationalStatus,housekeepingStatus:room.housekeepingStatus,bookingStatus:room.bookingStatus,blockReason:room.blockReason,restricted:['out_of_order','out_of_service'].includes(room.operationalStatus)||room.bookingStatus==='blocked'||room.status==='out_of_order'}});A.add('roomTimeline',{id:A.uid('RT'),propertyId:c.propertyId,roomId:room.id,at:A.now(),fromStatus:room.operationalStatus,toStatus:'out_of_order',description:'Authorized room restriction: '+c.title,caseId:c.id,actorId});}
    if(s.effect==='room_clean'&&room)A.patch('rooms',room.id,{housekeepingStatus:'awaiting_inspection',lastInspectionOutcome:'pending',workflowCleaningCaseId:c.id});
    if(s.effect==='room_inspect'&&room)A.patch('rooms',room.id,{housekeepingStatus:'inspected',lastInspectionOutcome:'accepted',lastInspectedAt:A.now(),workflowInspectionCaseId:c.id});
    if(s.effect==='room_release'&&room){if(room.workflowInspectionCaseId!==c.id)fail('Housekeeping must independently accept this case’s room inspection before release.');const holds=(room.workflowHoldCaseIds||[]).filter(x=>x!==c.id),prior=room.workflowPreviousStatus||{},externalRestriction=!!prior.restricted,operational=holds.length?'out_of_order':externalRestriction?prior.operationalStatus||'out_of_order':'available';A.patch('rooms',room.id,{workflowHoldCaseIds:holds,operationalStatus:operational,bookingStatus:holds.length||externalRestriction?'blocked':'available',blockReason:holds.length?'Another active case still restricts this room.':externalRestriction?prior.blockReason||'A pre-existing restriction remains in place.':null,status:room.occupancyStatus==='occupied'?'occupied':holds.length||externalRestriction?'out_of_order':'ready',workflowPreviousStatus:holds.length?prior:null});A.add('roomTimeline',{id:A.uid('RT'),propertyId:c.propertyId,roomId:room.id,at:A.now(),fromStatus:room.operationalStatus,toStatus:operational,description:'Duty release accepted for case '+c.id+(holds.length||externalRestriction?'; other restrictions remain.':'.'),caseId:c.id,actorId});}
    if(s.effect==='quarantine'){
      const batch=A.row('inventoryBatches',c.batchId);if(!batch)fail('The selected batch no longer exists.');if(batch.status==='disposed')fail('This batch was already disposed.');A.patch('inventoryBatches',batch.id,{status:'quarantined',caseId:c.id,quarantineReason:note,quarantinedAt:A.now(),version:(batch.version||1)+1});refreshStock(batch.itemId);
    }
    if(s.effect==='dispose'){
      const batch=A.row('inventoryBatches',c.batchId);if(!batch||batch.status!=='quarantined')fail('Only quarantined stock may be disposed in this workflow.');const quantity=batch.quantity;A.patch('inventoryBatches',batch.id,{status:'disposed',quantity:0,disposedAt:A.now(),disposedById:actorId,version:(batch.version||1)+1});const item=A.row('inventory',batch.itemId),before=Number(item.onHand||0),after=Math.max(0,before-quantity);A.patch('inventory',item.id,{onHand:after,quantity:after,stockValue:Math.round(after*item.unitCost*100)/100,workflowStockVersion:Number(item.workflowStockVersion||0)+1});A.add('stockMoves',{id:A.uid('STOCK'),itemId:item.id,propertyId:c.propertyId,caseId:c.id,batchId:batch.id,type:'disposal',quantity,before,after,date:A.today(),reason:note,createdAt:A.now(),createdById:actorId});refreshStock(item.id);addCost(c,actorId,'actual_expense',quantity*Number(item.unitCost||0),'WASTE-'+batch.id,note,s.id);
    }
    if(s.effect==='smoking_charge'){
      const amount=input.decision==='waive'?0:Number(c.policySnapshot.smokingCharge);if(!input.policyAcknowledged)fail('Confirm the disclosed hotel policy before recording a charge.');const incident=c.steps.find(x=>x.id==='record')?.evidence?.incidentReference;if(!incident)fail('A stable incident reference is required before a smoking charge.');if(amount)addCost(c,actorId,'guest_charge',amount,'SMOKING-'+c.roomId+'-'+String(incident).trim().toUpperCase(),note,s.id);else addCost(c,actorId,'compensation',Number(c.policySnapshot.smokingCharge),'WAIVER-'+c.id,note,s.id);c.fields.chargeDecision=input.decision;c.fields.approvedCharge=amount;
    }
    if(s.effect==='minibar_charge'){
      const amount=input.decision==='waive'?0:Number(c.fields.minibarAmount||0);if(amount)addCost(c,actorId,'guest_charge',amount,'MINIBAR-'+String(c.fields.consumptionReference||c.id),note,s.id);c.fields.chargeDecision=input.decision;c.fields.approvedCharge=amount;
    }
    if(['purchase_approve','purchase_order','purchase_receive'].includes(s.effect)&&(!supplied(c.fields.purchaseAmount)||!Number.isFinite(Number(c.fields.purchaseAmount))))fail('Record a valid supplier quotation amount before approving or recording this purchase.');
    if(s.effect==='purchase_approve')addCost(c,actorId,'approved_budget',Number(c.fields.purchaseAmount),'BUDGET-'+c.id+(s.reviewRevision?'-R'+s.reviewRevision:''),note,s.id);
    if(s.effect==='purchase_order')addCost(c,actorId,'commitment',Number(c.fields.purchaseAmount),'PO-'+c.id,note,s.id);
    if(s.effect==='purchase_receive')addCost(c,actorId,'actual_expense',Number(c.fields.purchaseAmount),'RECEIPT-'+c.id,note,s.id);
    if(s.effect==='safe_access'){if(!input.identityConfirmed||!input.authorizedWitness||!input.custodyReference)fail('Identity, authorized witness and custody reference are required.');if(!input.witnessId||input.witnessId===actorId||!W.eligibleActors(c.propertyId,'security_supervisor').some(p=>p.id===input.witnessId))fail('Select a different authorized witness assigned to this hotel.');c.fields.custodyReference=input.custodyReference;c.fields.safeAccessStatus='recorded';}
    if(s.effect==='return_valuable'){c.fields.valuableReturnStatus='returned';c.fields.returnReference=input.receiptReference;}
  }
  function refreshStock(itemId){const item=A.row('inventory',itemId),v=W.stockAvailable(itemId);if(item)A.patch('inventory',itemId,{available:Math.max(0,v.available-Number(item.reserved||0)),quarantined:v.quarantined,expired:v.expired,status:v.available-Number(item.reserved||0)<item.reorderPoint?'reorder':'healthy'});}
  W.stockAvailable = itemId => {
    const batches=A.get('inventoryBatches').filter(x=>x.itemId===itemId&&x.status!=='disposed'),date=A.today(),n=s=>batches.filter(s).reduce((v,b)=>v+Number(b.quantity||0),0);
    return {available:n(b=>b.status==='available'&&(!b.expiryDate||b.expiryDate>=date)),quarantined:n(b=>b.status==='quarantined'),expired:n(b=>b.status==='available'&&b.expiryDate&&b.expiryDate<date),batches};
  };
  W.issueBatch = (batchId,quantity,actorId,opt={}) => {
    const b=A.row('inventoryBatches',batchId),p=person(actorId),n=Number(quantity);if(!b)return denied('Batch not found.','NOT_FOUND');
    if(!assigned(p,b.propertyId)||!['food','purchasing'].includes(p.departmentCode))return denied('Only assigned kitchen or stores staff may issue this stock.');
    const request={type:'issue_batch',batchId,quantity:n,...opt},existing=A.get('workflowRequests').find(x=>x.id===opt.requestId);if(existing)return existing.actorId===actorId&&existing.fingerprint===JSON.stringify(request)?{ok:true,record:A.row('inventoryBatches',batchId),duplicate:true}:denied('Request ID already used.','DUPLICATE');
    if(!opt.requestId||opt.expectedVersion!==b.version)return denied('Stock changed. Refresh the batch before issuing.','CONFLICT');
    if(!Number.isFinite(n)||n<=0||n>b.quantity)return denied('Issue quantity must be positive and within the batch balance.','INVALID');
    if(b.status!=='available'||b.expiryDate&&b.expiryDate<A.today())return denied('Quarantined or expired stock cannot be issued.','BLOCKED');
    const item=A.row('inventory',b.itemId);if(n>W.stockAvailable(b.itemId).available-Number(item?.reserved||0))return denied('This quantity is reserved for another use.','BLOCKED');
    const first=W.stockAvailable(b.itemId).batches.filter(x=>x.status==='available'&&x.quantity>0&&(!x.expiryDate||x.expiryDate>=A.today())).sort((a,b)=>String(a.expiryDate||'9999').localeCompare(b.expiryDate||'9999')||a.id.localeCompare(b.id))[0];if(first?.id!==b.id)return denied('Issue the earliest eligible expiry batch first: '+first.id+'.','FEFO');
    try{requiredText(opt.note,'Stock issue reference');let result;const ok=A.atomic(()=>{A.patch('inventoryBatches',b.id,{quantity:b.quantity-n,version:b.version+1});A.patch('inventory',item.id,{onHand:item.onHand-n,quantity:item.onHand-n,stockValue:(item.onHand-n)*item.unitCost,workflowStockVersion:Number(item.workflowStockVersion||0)+1});refreshStock(item.id);A.add('stockMoves',{id:A.uid('STOCK'),itemId:item.id,propertyId:b.propertyId,batchId:b.id,type:'issue',quantity:n,before:item.onHand,after:item.onHand-n,date:A.today(),reason:opt.note,createdAt:A.now(),createdById:actorId});A.add('workflowRequests',{id:opt.requestId,actorId,fingerprint:JSON.stringify(request),batchId:b.id});result={ok:true,record:A.row('inventoryBatches',b.id)};});return ok?result:denied('Unable to save stock movement.','STORAGE');}catch(e){return denied(e.message,e.code||'INVALID');}
  };
  W.receiveBatch = (itemId,quantity,actorId,opt={}) => {
    const item=A.row('inventory',itemId),p=person(actorId),n=Number(quantity);
    if(!item)return denied('Stock item not found.','NOT_FOUND');
    if(Number(item.onHand||0)>0&&!A.get('inventoryBatches').some(b=>b.itemId===itemId))return denied('Establish the existing stock lot records before adding a batch receipt to this item.','BATCH_SETUP');
    if(!assigned(p,item.propertyId)||p.departmentCode!=='purchasing')return denied('Only assigned purchasing or stores staff may record a batch receipt.');
    const request={type:'receive_batch',itemId,quantity:n,...opt},fingerprint=JSON.stringify(request),prior=A.get('workflowRequests').find(x=>x.id===opt.requestId);
    if(prior)return prior.actorId===actorId&&prior.fingerprint===fingerprint?{ok:true,record:A.row('inventoryBatches',prior.batchId),duplicate:true}:denied('Request ID already used.','DUPLICATE');
    if(!opt.requestId||opt.expectedVersion!==Number(item.workflowStockVersion||0))return denied('Stock changed. Refresh the item before receiving.','CONFLICT');
    if(!Number.isFinite(n)||n<=0||n>1e7)return denied('Enter a positive quantity in the item’s recorded unit.','INVALID');
    const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'')&&!isNaN(Date.parse(x+'T12:00:00Z'))&&new Date(x+'T12:00:00Z').toISOString().slice(0,10)===x;
    const received=opt.receivedDate||A.today();if(!validDate(received)||received>A.today())return denied('Receipt date must be a valid date on or before the operating date.','INVALID');
    if(!validDate(opt.expiryDate)||opt.expiryDate<A.today()||opt.expiryDate<received)return denied('Record a valid, unexpired use-by date for stock accepted into available inventory.','INVALID');
    try{
      const batchNumber=requiredText(opt.batchNumber,'Batch number',2,100).toUpperCase(),reference=requiredText(opt.reference,'Goods receipt / supplier reference',3,150),note=requiredText(opt.note||'Received against '+reference,'Receiving inspection note');
      if(A.get('inventoryBatches').some(b=>b.propertyId===item.propertyId&&b.itemId===itemId&&String(b.batchNumber).toUpperCase()===batchNumber))return denied('This supplier lot already exists. Count or issue its existing record instead of duplicating it.','DUPLICATE');
      if(A.get('stockMoves').some(m=>m.type==='batch_receipt'&&m.itemId===itemId&&m.reference===reference))return denied('This receipt reference has already been recorded for the item.','DUPLICATE');
      let result;const ok=A.atomic(()=>{
        const b={id:A.uid('BATCH'),propertyId:item.propertyId,itemId:item.id,batchNumber,name:item.name,quantity:n,unit:item.unit,unitCost:Number(item.unitCost),receivedDate:received,expiryDate:opt.expiryDate,status:'available',version:1,location:opt.location||item.location,receiptReference:reference,receivedById:actorId,receivedAt:A.now(),inspectionNote:note,isDemo:true};
        A.add('inventoryBatches',b);const before=Number(item.onHand||0),after=before+n;A.patch('inventory',item.id,{onHand:after,quantity:after,stockValue:Math.round(after*item.unitCost*100)/100,workflowStockVersion:Number(item.workflowStockVersion||0)+1});refreshStock(item.id);
        A.add('stockMoves',{id:A.uid('STOCK'),name:item.name+' batch receipt',itemId:item.id,propertyId:item.propertyId,batchId:b.id,type:'batch_receipt',quantity:n,before,after,date:received,reference,reason:note,createdAt:A.now(),createdById:actorId});
        A.add('workflowRequests',{id:opt.requestId,actorId,fingerprint,batchId:b.id,at:A.now()});result={ok:true,record:b};
      });return ok?result:denied('Unable to save this receipt. No partial change was kept.','STORAGE');
    }catch(e){return denied(e.message,e.code||'INVALID');}
  };
  W.dispatch = (command,actorId) => {
    try{
      const cmd=copy(command||{});if(!cmd.requestId||String(cmd.requestId).length>150)fail('A unique request ID is required.');
      if(!person(actorId)||person(actorId).status==='inactive')fail('A named active actor is required.','FORBIDDEN');
      const fingerprint=JSON.stringify(cmd),prior=A.get('workflowRequests').find(x=>x.id===cmd.requestId);
      if(prior){if(prior.actorId!==actorId||prior.fingerprint!==fingerprint)fail('This request ID has already been used for a different action.','DUPLICATE');return {ok:true,case:prior.caseId?A.row('operationCases',prior.caseId):undefined,duplicate:true};}
      let result;const save=A.atomic(()=>{
        if(cmd.type==='update_policy'){
          const p=person(actorId),current=A.get('workflowPolicies').find(x=>x.propertyId===cmd.propertyId);
          if(!current)fail('Choose an existing hotel policy.','NOT_FOUND');
          if(!(p.level==='group_executive'||p.level==='general_manager'&&p.propertyId===cmd.propertyId))fail('Only this hotel’s general manager or group leadership may change its operating rules.','FORBIDDEN');
          if(cmd.expectedVersion!==current.version)fail('The policy changed. Refresh it before saving.','CONFLICT');
          const data=cmd.policy||{},smoking=Number(data.smokingCharge),limit=Number(data.purchaseGmThreshold);
          if(typeof data.smokingCharge!=='number'||typeof data.purchaseGmThreshold!=='number'||!Number.isSafeInteger(smoking)||smoking<0||smoking>1000000||!Number.isSafeInteger(limit)||limit<0||limit>100000000)fail('Enter whole THB amounts: smoking charge 0–1,000,000 and GM purchase threshold 0–100,000,000.');
          const note=requiredText(cmd.note,'Policy change reason');
          const next={...current,smokingCharge:smoking,purchaseGmThreshold:limit,version:current.version+1,updatedAt:A.now(),updatedById:actorId,changeReason:note,history:[...(current.history||[]),{version:current.version,smokingCharge:current.smokingCharge,purchaseGmThreshold:current.purchaseGmThreshold,replacedAt:A.now(),actorId,reason:note}]};
          A.patch('workflowPolicies',current.id,next);A.add('caseEvents',{id:A.uid('POLICY-EVENT'),propertyId:cmd.propertyId,at:A.now(),actorId,type:'policy_updated',text:'Hotel operating rules updated to version '+next.version+'. '+note});result={ok:true,policy:next};
        }else if(cmd.type==='publish_template'){
          const p=person(actorId);if(!['general_manager','group_executive'].includes(p.level))fail('Only hotel leadership may publish procedures.','FORBIDDEN');
          const tpl=copy(cmd.template),errors=W.validateTemplate(tpl);if(errors.length)fail(errors.join(' '));
          if(p.level!=='group_executive'&&(!Array.isArray(tpl.propertyIds)||tpl.propertyIds.length!==1||tpl.propertyIds[0]!==p.propertyId))fail('A hotel general manager may publish only a property-scoped procedure copy.','FORBIDDEN');
          const protectedSource=A.seed.workflowTemplates.find(x=>x.id===(tpl.sourceTemplateId||tpl.id));
          if(protectedSource?.signature){if(JSON.stringify(tpl.fields||[])!==JSON.stringify(protectedSource.fields||[]))fail('Required scenario decision fields cannot be removed or changed.');for(const baseStep of protectedSource.steps){const changed=tpl.steps.find(x=>x.id===baseStep.id);if(!changed)fail('Protected operational steps cannot be removed.');for(const key of ['roleKey','departmentCode','kind','dependsOn','requires','effect','independent','when'])if(JSON.stringify(changed[key])!==JSON.stringify(baseStep[key]))fail('Required safety, approval and financial controls cannot be changed in this procedure.');}tpl.signature=true;}
          if(p.level!=='group_executive'&&W.template(tpl.id)&&!W.template(tpl.id).propertyIds?.includes(p.propertyId))fail('Create a new property copy before editing this global procedure.','FORBIDDEN');
          const old=W.template(tpl.id);if(old&&cmd.expectedVersion!==old.version)fail('This procedure changed. Refresh the published version before saving.','CONFLICT');if(!old&&cmd.expectedVersion!==undefined&&cmd.expectedVersion!==0)fail('A new procedure must start from version zero.','CONFLICT');tpl.version=(old?.version||0)+1;tpl.status='published';tpl.publishedById=actorId;tpl.publishedAt=A.now();tpl.effectiveFrom=A.today();
          // Physical row key is unique; the logical procedure ID is kept separate in storage.
          if(old){const oldRow=A.get('workflowTemplates').find(x=>x.id===old.id);if(oldRow)A.patch('workflowTemplates',old.id,{...tpl,previousVersions:[...(oldRow.previousVersions||[]),copy({...oldRow,previousVersions:undefined})]});}else A.add('workflowTemplates',tpl);
          result={ok:true,template:tpl};
        }else if(cmd.type==='create'){
          const c=W.buildCase(cmd,actorId);A.add('operationCases',c);A.add('caseEvents',{...c.history[0],id:A.uid('CASE-EVENT'),caseId:c.id,propertyId:c.propertyId});result={ok:true,case:c};
        }else{
          const raw=A.row('operationCases',cmd.caseId);if(!raw)fail('Case not found.','NOT_FOUND');if(cmd.expectedVersion!==raw.version)fail('This case changed. Refresh it before saving.','CONFLICT');
          const c=copy(raw),permission=W.can(c,cmd.stepId,cmd.type,actorId);if(!permission.allowed)fail(permission.reason,'FORBIDDEN');
          const note=requiredText(cmd.note,'Action note'),s=c.steps.find(x=>x.id===cmd.stepId);let detail=note;
          if(['start','block','resume','complete','approve','reject'].includes(cmd.type)){
            if(cmd.type==='start'){s.status='in_progress';s.startedAt=A.now();}
            else if(cmd.type==='block'){s.status='blocked';s.blockedAt=A.now();}
            else if(cmd.type==='resume'){s.status='pending';delete s.blockedAt;}
            else if(cmd.type==='reject'){s.status='rejected';s.reviewedAt=A.now();s.reviewedById=actorId;}
            else {s.evidence=inputsFor(s,cmd.inputs||{});if(stagedAc(c)&&s.id==='diagnose')c.fields.partsRequired=s.evidence.partsRequired;if(stagedAc(c)&&s.id==='quote')c.fields.purchaseAmount=s.evidence.purchaseAmount;s.status=cmd.type==='approve'?'approved':'completed';s.completedAt=A.now();s.completedById=actorId;s.note=note;effect(c,s,actorId);if(s.effect)s.effectAppliedAt=A.now();resolveBranches(c);}
            s.note=note;detail=s.title+': '+note;
          }else if(cmd.type==='rework_step'){
            const affected=new Set([s.id]);let changed=true;while(changed){changed=false;for(const child of c.steps)if(!affected.has(child.id)&&child.dependsOn.some(id=>affected.has(id))){affected.add(child.id);changed=true;}}
            if(c.steps.some(x=>affected.has(x.id)&&x.effectAppliedAt&&['smoking_charge','minibar_charge',...(stagedAc(c)?[]:['purchase_approve']),'purchase_order','purchase_receive','dispose'].includes(x.effect)))fail('Posted financial or disposal steps require a separate corrective case and adjustment reference; they cannot be replayed.');
            if(stagedAc(c)){
              for(const target of c.steps.filter(x=>affected.has(x.id)&&x.effect==='purchase_approve'&&x.effectAppliedAt)){
                for(const cost of A.get('caseCosts').filter(x=>x.caseId===c.id&&x.stepId===target.id&&x.kind==='approved_budget'&&x.status!=='superseded'))A.patch('caseCosts',cost.id,{status:'superseded',supersededAt:A.now(),supersededById:actorId,supersededReason:note});
                target.reviewRevision=Number(target.reviewRevision||0)+1;delete target.effectAppliedAt;
              }
              if(affected.has('diagnose')||affected.has('quote')){c.decisionHistory=[...(c.decisionHistory||[]),{at:A.now(),actorId,stepId:s.id,partsRequired:c.fields.partsRequired,purchaseAmount:c.fields.purchaseAmount,reason:note}];if(affected.has('diagnose'))delete c.fields.partsRequired;delete c.fields.purchaseAmount;}
            }
            for(const target of c.steps.filter(x=>affected.has(x.id)&&(x.status!=='skipped'||stagedAc(c)))){target.previousCompletions=[...(target.previousCompletions||[]),{status:target.status,evidence:target.evidence,completedAt:target.completedAt,completedById:target.completedById,note:target.note}];target.status='pending';target.evidence={};delete target.completedAt;delete target.completedById;delete target.skipReason;target.note='Corrective work requested: '+note;}
            resolveBranches(c);
            if(c.roomId&&c.steps.some(x=>affected.has(x.id)&&x.effect==='room_release')){const room=A.row('rooms',c.roomId);A.patch('rooms',room.id,{workflowHoldCaseIds:[...new Set([...(room.workflowHoldCaseIds||[]),c.id])],operationalStatus:'out_of_order',bookingStatus:'blocked',blockReason:'Corrective work: '+c.title,workflowInspectionCaseId:null,lastInspectionOutcome:'rework'});}
            detail='Corrective work requested for '+s.title+'; '+affected.size+' dependent steps require fresh review. '+note;
          }else if(cmd.type==='reassign'){
            if(!W.eligibleActors(c.propertyId,s.roleKey).some(p=>p.id===cmd.assigneeId))fail('Choose an authorized person for this responsibility.');
            const old=s.assigneeId;s.assigneeId=cmd.assigneeId;detail=s.title+' reassigned from '+old+' to '+s.assigneeId+'. '+note;
          }else if(cmd.type==='close'){c.status='closed';c.closedAt=A.now();c.closedById=actorId;}
          else if(cmd.type==='reopen'){c.status='ready_to_close';c.reopenedAt=A.now();c.reopenedById=actorId;delete c.closedAt;}
          else if(cmd.type==='handover'){
            if(c.pendingHandover)fail('The current handover must be accepted before creating another.');const incoming=person(cmd.toPersonId);if(!assigned(incoming,c.propertyId)||incoming.id===c.ownerId)fail('Choose another assigned person to receive the case.');
            const h={id:A.uid('HANDOVER'),caseId:c.id,propertyId:c.propertyId,fromPersonId:c.ownerId,toPersonId:incoming.id,note,status:'pending',createdAt:A.now(),createdById:actorId};c.pendingHandover=h;A.add('caseHandovers',h);
          }else if(cmd.type==='accept_handover'){
            const h=c.pendingHandover;A.patch('caseHandovers',h.id,{status:'accepted',acceptedAt:A.now(),acceptedById:actorId,acceptanceNote:note});c.ownerId=actorId;c.pendingHandover=null;
          }else if(cmd.type==='record_cost'){
            if(!['estimate','approved_budget','commitment','actual_expense','compensation'].includes(cmd.kind))fail('Choose a supported cost type.');if(cmd.currency&&cmd.currency!=='THB')fail('This property records case values in THB.');
            if(cmd.kind!=='estimate'&&!['general_manager','group_executive'].includes(person(actorId).level)&&person(actorId).departmentCode!=='finance')fail('Financial postings need the authorized finance or hotel leadership actor.','FORBIDDEN');
            result={record:addCost(c,actorId,cmd.kind,cmd.amount,requiredText(cmd.reference,'Financial reference',3,120),note)};
          }else if(cmd.type!=='comment')fail('Unsupported case action.');
          c.version++;c.updatedAt=A.now();c.status=state(c);const log=event(actorId,cmd.type,detail,cmd.stepId);c.history.push(log);A.add('caseEvents',{...log,caseId:c.id,propertyId:c.propertyId});A.patch('operationCases',c.id,c);result={...result,ok:true,case:A.row('operationCases',c.id)};
        }
        A.add('workflowRequests',{id:cmd.requestId,actorId,fingerprint,caseId:result.case?.id||null,templateId:result.template?.id||null,at:A.now()});
      });
      if(!save)return denied(A.workflowLastError||'Unable to save this change. No partial change was kept.','STORAGE');return result;
    }catch(err){return denied(err.message,err.code||'INVALID');}
  };
  // Preserve domain errors when the browser's transactional adapter converts exceptions to a boolean.
  const originalDispatch=W.dispatch;
  W.dispatch=(cmd,actorId)=>{let trapped;const originalAtomic=A.atomic;A.atomic=fn=>originalAtomic(()=>{try{return fn();}catch(err){trapped=err;throw err;}});try{const r=originalDispatch(cmd,actorId);return trapped?denied(trapped.message,trapped.code||'INVALID'):r;}finally{A.atomic=originalAtomic;}};
  W.create=(input,actorId)=>W.dispatch({...input,type:'create'},actorId);
  W.action=(caseId,stepId,action,input,actorId)=>W.dispatch({...input,type:action,caseId,stepId},actorId);
  W.roomBlocked = roomId => {const room=A.row('rooms',roomId);return !!(room?.workflowHoldCaseIds||[]).length;};
  W.stockCanIssue = (itemId,quantity) => {const item=A.row('inventory',itemId),stock=W.stockAvailable(itemId);if(!item)return {allowed:false,reason:'Stock item not found.'};if(!stock.batches.length)return {allowed:Number(quantity)<=Number(item.available??item.onHand),reason:'Check available stock.'};const available=Math.max(0,stock.available-Number(item.reserved||0));return {allowed:Number(quantity)>0&&Number(quantity)<=available,reason:Number(quantity)>available?'Only '+available+' eligible unreserved units remain. Quarantined and expired batches cannot be issued.':'Use the batch issue action so the lot balance stays reconciled.',batchTracked:true,available};};
  W.collections=['workflowTemplates','operationCases','inventoryBatches','caseCosts','caseHandovers','caseEvents','workflowPolicies','workflowRequests'];
  W.roleRules=copy(roleRules);
})();
