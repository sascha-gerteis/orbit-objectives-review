/* ORBIT 6: same-origin shared case service. Static packages never attempt a connection. */
(function () {
  'use strict';
  const A=window.Orbit;if(!A||A.connection)return;
  const enabled=!!window.ORBIT_SERVER, W=A.workflow, originalDispatch=W?.dispatch?.bind(W), originalIssue=W?.issueBatch?.bind(W), originalReceive=W?.receiveBatch?.bind(W), H=A.actionHandlers ||= {};
  const collections=['operationCases','workflowTemplates','inventoryBatches','caseCosts','caseHandovers','caseEvents','workflowPolicies','caseAttachments','workflowRequests','rooms','reservations','inventory','roomTimeline','stockMoves','assets','v8Assignments','v8Notifications','v8StudioItems','v8Forms','v8AssetScans','v8AssetTransfers','v8Checklists','v8PurchaseRequests'];
  const protectedCollections=new Set(collections), pending=new Map();
  const C=A.connection={mode:enabled?'shared':'demo',actorId:null,session:null,status:enabled?'checking':'demo',revision:null,lastSync:null};
  const t=(en,th)=>A.t(en,th), e=A.e;
  const contextMode=()=>enabled&&C.session?.authenticated;
  const note=message=>{const el=document.getElementById('orbit-connect-error');if(el)el.textContent=message;};
  const button=(label,action,kind='secondary')=>A.button(label,action,{kind});
  const parseHash=hash=>{const raw=String(hash||'').replace(/^#/,''),question=raw.indexOf('?'),path=question<0?raw:raw.slice(0,question);return {page:path.split('/')[2],q:Object.fromEntries(new URLSearchParams(question<0?'':raw.slice(question+1)))};};
  const hasCaseIntent=route=>route.page==='cases'||route.page==='staff'&&(route.q.tab==='cases'||!!route.q.case);
  function clearProtected(){
    for(const key of collections){A.seed[key]=[];delete A.saved.created[key];delete A.saved.patches[key];}
    A.invalidateReadCache?.();
  }
  if(enabled){
    // The staff build canonicalizes non-staff hashes during app startup. Capture a
    // direct case link first, then consume it after the authenticated scope is known.
    let startupCaseHash=hasCaseIntent(parseHash(location.hash))?location.hash:null;
    // Shared records are memory-only in the browser. Never copy them into demo localStorage.
    A.saved={version:3,created:{},patches:{},preferences:{language:A.lang(),textSize:A.saved.preferences.textSize||'standard',role:'owner',scope:'group'},drafts:{},activity:[],attachments:{},meetings:[]};
    A.STORE='orbit-shared-ui-preferences-v6';
    A.today=()=>C.operatingDate||A.seed.asOf;A.workflowClock=()=>new Date(Date.now()+(C.clockOffset||0)).toISOString();
    A.persist=()=>{try{sessionStorage.setItem(A.STORE,JSON.stringify({language:A.lang(),textSize:A.saved.preferences.textSize||'standard'}));return true;}catch(_){return false;}};
    A.add=A.patch=()=>{throw new Error(t('Source records are read-only here. Save case actions through the shared workflow.','ข้อมูลต้นทางอ่านอย่างเดียว โปรดบันทึกงานผ่านขั้นตอนที่ใช้ร่วมกัน'));};
    if(W){W.dispatch=()=>({ok:false,code:'SHARED_COMMAND_REQUIRED',error:'Use the connected workspace action.'});W.issueBatch=W.dispatch;W.receiveBatch=W.dispatch;W.actor=()=>C.actorId||null;}
    clearProtected();
    const originalRoute=A.readRoute;
    A.readRoute=()=>{
      const r=originalRoute();if(!C.actorId)return r;
      // A staff-build router may intentionally discard a main-app route. Recover only
      // the case navigation intent; authenticated identity always replaces the URL actor.
      const rawRoute=parseHash(startupCaseHash||location.hash),rawQ=rawRoute.q,caseIntent=hasCaseIntent(rawRoute);
      const p=A.person(C.actorId),manager=p&&['group_executive','general_manager','director','department_manager','assistant_manager','supervisor','shared_director','shared_manager'].includes(p.level);
      if(r.page==='staff'||!manager){
        const query=caseIntent?{...r.q,...rawQ}:r.q;
        r.page='staff';r.sub='';r.scope=p?.propertyId||r.scope;
        r.q={...query,staff:C.actorId,tab:caseIntent?'cases':query.tab==='select'?'today':query.tab||'today'};
      }else if(p&&p.level!=='group_executive'&&(!C.propertyIds?.includes(r.scope)||r.scope==='group'))r.scope=C.propertyIds?.[0]||p.propertyId;
      return r;
    };
    C.normalizeRoute=()=>{const route=A.readRoute(),url=A.url(route);if(location.hash!==url)history.replaceState({...history.state,orbit:true},'',url);A.ui.route=route;startupCaseHash=null;};
    const previousInstall=A.v5Install;
    A.v5Install=()=>{previousInstall?.();
    const casesView=A.v6CasesPage;
    if(casesView)A.v6CasesPage=()=>!C.actorId?`<section class="v6-operations"><header class="v6-heading"><div><h1>${e(C.status==='checking'?t('Opening your workspace…','กำลังเปิดพื้นที่ทำงาน…'):t('Sign in to your workspace','ลงชื่อเข้าใช้พื้นที่ทำงาน'))}</h1><p>${e(t('Your case link will stay here while you sign in.','ลิงก์เคสจะยังอยู่เมื่อคุณลงชื่อเข้าใช้'))}</p></div></header>${button(t('Sign in','ลงชื่อเข้าใช้'),'v6-connection','primary')}</section>`:casesView();
    const priorHydrate=A.hydrateMain;
    A.hydrateMain=function(){
      const out=priorHydrate?.apply(this,arguments);
      const main=document.getElementById('main');
      if(main&&!main.querySelector('.orbit-connection-note')){
        const msg=C.actorId?t('Shared cases · '+A.personName(C.actorId),'งานร่วมกัน · '+A.personName(C.actorId)):t('Sign in to work on shared cases.','ลงชื่อเข้าใช้เพื่อทำงานร่วมกัน');
        const info=document.createElement('div');info.className='orbit-connection-note';info.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#eaf3ef;color:#184b40;border:1px solid #ceded6;border-radius:12px;padding:10px 14px;margin-bottom:18px;font-size:13px;';
        info.innerHTML=`<span>${e(msg)}<small style="display:block;opacity:.8">${e(t('Tasks, tools and cases share updates. Business reports remain a fictional source snapshot.','โมดูลต้นทางอื่นแสดงข้อมูลสาธิตแบบอ่านอย่างเดียว'))}</small></span>${button(t('Workspace','พื้นที่ทำงาน'),'v6-connection')}`;main.prepend(info);
      }
      document.querySelectorAll('.staff-sidebar-bottom > small').forEach(el=>{el.textContent=C.actorId?t('Signed-in shared workspace','พื้นที่ทำงานร่วมกันที่ลงชื่อเข้าใช้'):t('Shared workspace · sign in required','พื้นที่ทำงานร่วมกัน · ต้องลงชื่อเข้าใช้');});
      document.querySelectorAll('.sample-mark,.staff-demo-note span,.staff-footer').forEach(el=>{el.textContent=t('Shared workspace','พื้นที่งานร่วมกัน');});
      document.querySelectorAll('.bottom-source > span:first-child').forEach(el=>{el.textContent=t('Tasks, tools and cases saved to the shared server · Source reports: fictional snapshot','บันทึกงานบนเซิร์ฟเวอร์ร่วมกัน · รายงานต้นทาง: ข้อมูลสมมติ');});
      document.querySelectorAll('.staff-sidebar-bottom [data-action="staff-select"],[data-action="staff-open"],.staff-switch').forEach(el=>{el.hidden=true;});
      const brand=document.querySelector('.staff-brand');if(brand){brand.hidden=false;brand.dataset.action='v6-my-workspace';}
      const entry=document.querySelector('.staff-entry');if(entry){entry.hidden=false;entry.dataset.action='v6-my-workspace';const text=entry.querySelector('span');if(text)text.textContent=t('My workspace','พื้นที่ทำงานของฉัน');}
      const user=document.querySelector('.user-button');if(user){user.hidden=false;user.dataset.action='v6-connection';const who=C.actorId&&A.person(C.actorId);user.innerHTML=who?A.avatar(who.id)+`<div><strong>${e(A.personName(who.id))}</strong><small>${e(who.role||'')}</small></div>`:`<span>${e(t('Sign in','ลงชื่อเข้าใช้'))}</span>`;}

      return out;
    };
    const previousActions=A.actions;
    A.actions=async(action,node,event)=>{
      if(!C.actorId&&!['v6-connection','v6-connect-login','close-overlay','language'].includes(action)){C.open();return;}
      if(['export-backup','import-backup','restore-backup-confirm','reset-workspace','reset-confirm'].includes(action)){
        A.dialog(t('Server backups','สำรองข้อมูลเซิร์ฟเวอร์'),`<p>${e(t('Shared cases and evidence are backed up by the workspace administrator with the included server backup command. A browser backup cannot replace the shared database.','ผู้ดูแลสำรองงานและหลักฐานด้วยคำสั่งสำรองเซิร์ฟเวอร์ การสำรองเบราว์เซอร์ไม่แทนที่ฐานข้อมูลร่วมกัน'))}</p>`,button(t('Close','ปิด'),'close-overlay'),{size:'small'});return;
      }
      if(!action.startsWith('v6-')&&!action.startsWith('v8-')&&action!=='staff-assign'&&(/(^new-|save|create|approve|reject|accept|submit|reopen|assign|delete|remove|serve|receive|refund|void|writeoff|reset|checkin|check-in|check-out|checkout|task-start|task-hold|task-resume|task-comment|record-edit|stock-move|room-state|leave-review|comp-review)/.test(action))){A.toast(t('This source module is read-only. Use a case to record and coordinate the work.','โมดูลต้นทางอ่านอย่างเดียว ใช้เคสเพื่อบันทึกและประสานงาน'),'error');return;}
      return previousActions(action,node,event);
    };
    };
    document.addEventListener('change',event=>{if(event.target.matches?.('[data-check-task],[data-upload-task],[data-comment-draft]')){event.preventDefault();event.stopImmediatePropagation();A.toast(t('Source task records are read-only in the shared case workspace.','บันทึกงานต้นทางอ่านอย่างเดียวในพื้นที่งานร่วมกัน'),'error');}},true);
    document.addEventListener('click',event=>{
      const el=event.target.closest?.('[data-action]');if(!el)return;
      if(['staff-select','staff-open','v6-actor','v6-choose-actor','v6-select-actor','v6-set-actor'].includes(el.dataset.action)){event.preventDefault();event.stopImmediatePropagation();A.toast(t('Your signed-in account determines your role.','บัญชีที่ลงชื่อเข้าใช้กำหนดบทบาทของคุณ'),'error');}
    },true);
  }
  async function request(path,{method='GET',body}={}){
    const headers={};if(body)headers['Content-Type']='application/json';if(method==='POST'&&C.session?.csrf)headers['X-Orbit-CSRF']=C.session.csrf;
    const response=await fetch('/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined,credentials:'same-origin',cache:'no-store'});
    let payload;try{payload=await response.json();}catch(_){throw new Error(t('The workspace service returned an unreadable response.','ไม่สามารถอ่านคำตอบจากเซิร์ฟเวอร์ได้'));}
    if(response.status===401&&path!=='login'){C.session=null;C.actorId=null;C.status='sign_in';clearProtected();pending.clear();queueMicrotask(()=>{A.closeOverlay?.();A.render?.();C.open?.();});}
    return {...payload,httpStatus:response.status};
  }
  function shouldRender(){const focus=document.activeElement;return !document.getElementById('overlay-root')?.children.length&&!focus?.matches('input,textarea,select');}
  C.refresh=async({render=false}={})=>{
    if(!contextMode())return false;
    const payload=await request('bootstrap');if(!payload.ok)return false;
    const changed=C.revision!==payload.revision;
    for(const [key,rows] of Object.entries(payload.records||{}))if(protectedCollections.has(key)){A.seed[key]=rows;delete A.saved.created[key];delete A.saved.patches[key];}
    C.revision=payload.revision;C.propertyIds=payload.propertyIds;C.operatingDate=payload.operatingDate;C.clockOffset=Date.parse(payload.serverTime||new Date().toISOString())-Date.now();C.lastSync=new Date().toISOString();C.status='connected';A.invalidateReadCache?.();C.normalizeRoute?.();
    if(render&&changed&&shouldRender())A.render();return true;
  };
  C.attachCaseFile=async(caseId,file,expectedVersion)=>{
    if(!enabled)return {ok:false,code:'DEMO_LOCAL_HANDLER',error:'Use the local demonstration attachment store.'};
    if(!C.actorId)return {ok:false,error:'Sign in before adding evidence.'};
    if(!file||file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))return {ok:false,error:'Choose a JPEG, PNG, WebP or PDF up to 5 MB.'};
    const key=['attachment',caseId,expectedVersion,file.name,file.size,file.lastModified].join('|'),requestId=pending.get(key)||A.uid('UPLOAD');pending.set(key,requestId);
    const dataBase64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Could not read the selected file.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(file);});
    try{const result=await request('attachments',{method:'POST',body:{caseId,expectedVersion,requestId,name:file.name,mime:file.type,dataBase64}});if(result.ok){pending.delete(key);await C.refresh();}else if(result.httpStatus<500){pending.delete(key);if(result.httpStatus===409)await C.refresh();}return result;}catch(_){C.status='offline';return {ok:false,error:'Connection lost. Retry the same upload to check it safely.'};}
  };
  C.downloadAttachment=async id=>{
    if(!enabled||!C.actorId)return {ok:false,error:'Sign in to download shared evidence.'};
    const response=await fetch('/api/attachments/'+encodeURIComponent(id),{credentials:'same-origin',cache:'no-store'});if(!response.ok)return {ok:false,error:'Evidence is unavailable in your assigned scope.'};
    const metadata=A.row('caseAttachments',id),blob=await response.blob();A.download(metadata?.name||'evidence',blob,blob.type);return {ok:true};
  };
  A.workflowCommand=async command=>{
    if(!enabled){const actor=W.actor(),actorId=typeof actor==='string'?actor:actor?.id||command.actorId;if(command.type==='issue_batch')return originalIssue?.(command.batchId,command.quantity,actorId,{requestId:command.requestId,expectedVersion:command.expectedVersion,note:command.note});if(command.type==='receive_batch')return originalReceive?.(command.itemId,command.quantity,actorId,{requestId:command.requestId,expectedVersion:command.expectedVersion,batchNumber:command.batchNumber,receivedDate:command.receivedDate,expiryDate:command.expiryDate,reference:command.reference,note:command.note,location:command.location});return originalDispatch(command,actorId);}
    if(!C.actorId){C.open();return {ok:false,code:'SIGN_IN_REQUIRED',error:t('Sign in before saving this case.','ลงชื่อเข้าใช้ก่อนบันทึกงาน')};}
    // Preserve the original request ID on a retry after a lost response.
    const draft={...command};delete draft.actorId;delete draft.authenticatedActorId;const key=JSON.stringify({...draft,requestId:undefined});
    if(pending.has(key))draft.requestId=pending.get(key);else pending.set(key,draft.requestId);
    try{
      const result=await request('cases',{method:'POST',body:draft});
      if(result.ok){pending.delete(key);try{await C.refresh();}catch(_){C.status='offline';result.syncWarning='Saved to the server. Refresh to load the latest view.';}return result;}
      if(result.httpStatus<500)pending.delete(key);
      if(result.httpStatus===409)await C.refresh().catch(()=>{});
      return result;
    }catch(_){C.status='offline';return {ok:false,code:'NETWORK_UNCERTAIN',error:t('Connection lost. The action may have reached the server. Retry this same action to check it safely.','การเชื่อมต่อขาด งานอาจถึงเซิร์ฟเวอร์แล้ว ลองงานเดิมซ้ำเพื่อตรวจสอบอย่างปลอดภัย')};}
  };
  C.open=()=>{
    if(!enabled){
      A.dialog(t('This workspace','พื้นที่ทำงานนี้'),`<p>${e(t('You are exploring the demonstration. Changes stay in this browser.','คุณกำลังใช้ระบบสาธิต การแก้ไขบันทึกในเบราว์เซอร์นี้'))}</p><p>${e(t('The download includes an optional shared workspace server. Start it on your own computer or approved host to sign in as named employees and share case updates.','ไฟล์ดาวน์โหลดมีเซิร์ฟเวอร์งานร่วมกัน เริ่มใช้งานบนเครื่องหรือโฮสต์ที่อนุมัติเพื่อลงชื่อเข้าใช้และแชร์การอัปเดตงาน'))}</p>`,button(t('Close','ปิด'),'close-overlay'),{size:'small'});return;
    }
    if(C.actorId){
      A.dialog(t('Shared workspace','พื้นที่ทำงานร่วมกัน'),`<div class="stack"><strong>${e(A.personName(C.actorId))}</strong><span>${e(C.session?.person?.role||'')}</span><p>${e(C.status==='connected'?t('Native tasks, tools and cases are saved to this server and shared with permitted colleagues.','บันทึกงานที่เซิร์ฟเวอร์นี้และแชร์กับผู้ร่วมงานที่ได้รับสิทธิ์'):t('Connection needs attention. Refresh before starting a new action.','กรุณาตรวจการเชื่อมต่อและรีเฟรชก่อนเริ่มงานใหม่'))}</p><small>${e(t('Other source modules are read-only fictional snapshots. External hotel systems are not connected.','โมดูลต้นทางเป็นข้อมูลสมมติแบบอ่านอย่างเดียว ยังไม่เชื่อมระบบโรงแรมภายนอก'))}</small><div id="orbit-connect-error" class="form-error" role="alert"></div></div>`,button(t('Refresh','รีเฟรช'),'v6-connect-refresh')+button(t('Sign out','ออกจากระบบ'),'v6-connect-logout'),{size:'small'});return;
    }
    A.dialog(t('Sign in to ORBIT','ลงชื่อเข้าใช้ ORBIT'),`<form id="orbit-connect-form" autocomplete="on"><div class="field"><label for="orbit-username">${t('Username','ชื่อผู้ใช้')}</label><input class="input" id="orbit-username" name="username" autocomplete="username" required maxlength="80"></div><div class="field"><label for="orbit-password">${t('Password','รหัสผ่าน')}</label><input class="input" id="orbit-password" name="password" type="password" autocomplete="current-password" required maxlength="256"></div><p class="caption">${e(t('Use the account created by your workspace administrator.','ใช้บัญชีที่ผู้ดูแลพื้นที่ทำงานสร้างให้'))}</p><div id="orbit-connect-error" class="form-error" role="alert"></div></form>`,button(t('Sign in','ลงชื่อเข้าใช้'),'v6-connect-login','primary'),{size:'small'});
    setTimeout(()=>document.getElementById('orbit-username')?.focus(),20);
  };
  H['v6-connection']=()=>{C.open();return true;};
  if(enabled)H['v5-staff-about']=()=>{C.open();return true;};
  H['v6-my-workspace']=()=>{if(!C.actorId){C.open();return true;}const p=A.person(C.actorId);A.navigate(p?.propertyId||'group','staff','',{staff:C.actorId,tab:'today'});return true;};
  H['v6-connect-login']=async node=>{
    const form=document.getElementById('orbit-connect-form');if(!form?.reportValidity())return true;
    node.disabled=true;note('');
    try{
      const fields=new FormData(form),response=await request('login',{method:'POST',body:{username:fields.get('username'),password:fields.get('password')}});
      document.getElementById('orbit-password').value='';
      if(!response.ok){note(response.error||'Sign-in failed.');return true;}
      C.session=response;C.actorId=response.actorId;C.status='connected';await C.refresh();A.closeOverlay();A.saved.preferences.workflowActorId=C.actorId;A.render();
    }catch(error){note(error.message||'Could not connect.');}finally{node.disabled=false;}return true;
  };
  H['v6-connect-refresh']=async()=>{try{await C.refresh();A.closeOverlay();A.render();}catch(_){note(t('The server could not be reached.','ไม่สามารถเชื่อมเซิร์ฟเวอร์ได้'));}return true;};
  H['v6-connect-logout']=async()=>{
    try{const response=await request('logout',{method:'POST',body:{}});if(!response.ok){note(response.error);return true;}C.session=null;C.actorId=null;C.revision=null;C.status='sign_in';clearProtected();pending.clear();A.closeOverlay();A.render();C.open();}catch(_){note(t('Could not confirm sign-out. Try again while connected.','ยังยืนยันการออกจากระบบไม่ได้ โปรดลองเมื่อเชื่อมต่อ'));}return true;
  };
  if(enabled){
    window.addEventListener('load',async()=>{
      try{C.session=await request('session');C.actorId=C.session.authenticated?C.session.actorId:null;if(C.actorId){await C.refresh();A.render();}else{C.status='sign_in';A.render();C.open();}}catch(_){C.status='offline';A.toast(t('Shared server unavailable. No offline changes will be submitted.','เซิร์ฟเวอร์ไม่พร้อมใช้งาน ยังไม่ส่งการเปลี่ยนแปลงออฟไลน์'),'error');}
    },{once:true});
    setInterval(async()=>{if(document.visibilityState==='visible'&&C.actorId)try{await C.refresh({render:true});}catch(_){C.status='offline';}},5000);
    document.addEventListener('submit',event=>{if(event.target.id==='orbit-connect-form'){event.preventDefault();const node=document.querySelector('[data-action="v6-connect-login"]');if(node)H['v6-connect-login'](node);}});
  }
})();
