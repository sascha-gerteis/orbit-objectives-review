(function(){'use strict';
const A=window.Orbit=window.Orbit||{};
A.VERSION='6.0.1';A.BUILD=window.ORBIT_BUILD||{mode:'main'};A.STORE='orbit-hospitality-workspace-v6';
A.e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
A.clone=v=>JSON.parse(JSON.stringify(v));
A.seed=window.ORBIT_SEED||{};
let local;try{const prior=A.BUILD.mode==='staff'?'orbit-hospitality-staff-subsystem-v3':'orbit-hospitality-workspace-v3';local=JSON.parse(localStorage.getItem(A.STORE)||localStorage.getItem('orbit-hospitality-workspace-v5')||localStorage.getItem(prior)||'null')}catch(_){local=null}
A.saved=local&&local.version===3?local:{version:3,patches:{},created:{},preferences:{language:'en',role:'owner',scope:'group'},drafts:{},activity:[],attachments:{},meetings:[]};
A.ui={route:null,model:null,scroll:new Map(),drawer:null,focus:null,taskContext:[],peopleExpanded:new Set(),reportPreview:false};
A.lang=()=>A.saved.preferences.language||'en';
A.t=(en,th)=>A.lang()==='th'&&th?th:en;
// UI preferences belong to the current tab. Planning preferences are shared
// workspace data: a stale Team tab must not overwrite a newer Owner plan.
const tabPreferenceKeys=new Set(['language','role','scope','textSize','actorId','workflowActorId']);
const preferenceObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const preferenceSignature=x=>JSON.stringify(x,(_key,value)=>preferenceObject(value)?Object.keys(value).sort().reduce((out,key)=>(out[key]=value[key],out),{}):value);
const dataSignature=saved=>JSON.stringify({...saved,preferences:undefined});
let lastPreferences=A.clone(A.saved.preferences),lastDataSignature=dataSignature(A.saved);
function mergePreferenceValue(before,current,incoming){
 if(preferenceSignature(current)===preferenceSignature(before))return incoming;
 if(preferenceObject(current)&&preferenceObject(incoming)&&(before===undefined||preferenceObject(before))){
  const out={};for(const key of new Set([...Object.keys(before||{}),...Object.keys(current),...Object.keys(incoming)])){
   const value=mergePreferenceValue(before?.[key],current[key],incoming[key]);if(value!==undefined)out[key]=value;
  }return out;
 }
 return current;
}
function mergedPreferences(incoming){
 const current=A.saved.preferences,out={};
 for(const key of new Set([...Object.keys(lastPreferences),...Object.keys(current),...Object.keys(incoming||{})])){
  const value=tabPreferenceKeys.has(key)?current[key]:mergePreferenceValue(lastPreferences[key],current[key],incoming?.[key]);
  if(value!==undefined)out[key]=value;
 }return out;
}
A.sharedWorkspacePreferences=preferences=>Object.fromEntries(Object.entries(preferences||{}).filter(([key])=>!tabPreferenceKeys.has(key)));
A.mergeWorkspacePreferences=incoming=>{const result=mergedPreferences(incoming||{});lastPreferences=A.clone(incoming||{});return result;};
A.persist=()=>{
 const before=A.saved;
 try{
  let incoming;try{incoming=JSON.parse(localStorage.getItem(A.STORE)||'null')}catch(_){}
  if(incoming?.version===3&&preferenceObject(incoming.preferences)&&preferenceObject(incoming.patches)&&preferenceObject(incoming.created)){
   const preferences=mergedPreferences(incoming.preferences);
   // A preferences-only edit must also retain business records saved by another
   // tab while its storage event was still queued. Record reducers keep their
   // existing revision checks and atomic-save behavior.
   A.saved={...(dataSignature(before)===lastDataSignature?incoming:before),preferences};
  }
  localStorage.setItem(A.STORE,JSON.stringify(A.saved));
  lastPreferences=A.clone(A.saved.preferences);lastDataSignature=dataSignature(A.saved);A.invalidateReadCache?.();return true;
 }catch(err){A.saved=before;A.toast(A.t('Storage is full. Export your changes before clearing space.','พื้นที่จัดเก็บเต็ม โปรดส่งออกข้อมูลก่อนล้างพื้นที่'),'error');return false}
};
A.canonical=key=>key==='equipment'?'assets':key;
// Keep an indexed read snapshot during synchronous rendering; mutations invalidate it.
let readCache=null;
A.invalidateReadCache=()=>readCache?.clear();
A.withReadCache=fn=>{const previous=readCache;readCache=new Map();try{return fn()}finally{readCache=previous}};
function readCollection(collection){
 collection=A.canonical(collection);
 if(readCache?.has(collection))return readCache.get(collection);
 const input=A.seed[collection]||[],rows=Array.isArray(input)?input:[],extra=A.saved.created[collection]||[],patches=A.saved.patches[collection]||{};
 const merged=[...rows,...extra].map(r=>({...r,...(patches[r.id]||{})})).filter(r=>!r._deleted);
 const result={rows:merged,index:new Map(merged.map(r=>[r.id,r]))};if(readCache)readCache.set(collection,result);return result;
}
A.get=collection=>readCollection(collection).rows.slice();
// One-record lookup. Outside a render snapshot, read the single record directly instead of copying the whole collection.
A.row=(collection,id)=>{if(!id)return undefined;const key=A.canonical(collection);if(readCache){const value=readCollection(key).index.get(id);return value?{...value}:undefined}
 const input=A.seed[key],patch=A.saved.patches[key]?.[id];for(const rows of [A.saved.created[key],Array.isArray(input)?input:null])if(rows)for(let i=rows.length-1;i>=0;i--)if(rows[i].id===id){const value={...rows[i],...(patch||{})};if(!value._deleted)return value}return undefined};
A.patch=(collection,id,values)=>{collection=A.canonical(collection);readCache?.delete(collection);A.saved.patches[collection]||={};A.saved.patches[collection][id]={...(A.saved.patches[collection][id]||{}),...values,updatedAt:new Date().toISOString()};A.persist();return A.row(collection,id)};
A.add=(collection,record)=>{collection=A.canonical(collection);readCache?.delete(collection);A.saved.created[collection]||=[];A.saved.created[collection].push(record);A.persist();return record};
A.atomic=work=>{const previous=A.clone(A.saved),persist=A.persist;let error=null;A.persist=()=>true;try{work()}catch(err){error=err}finally{A.persist=persist}if(error){A.saved=previous;readCache?.clear();A.toast(error.message,'error');return false}if(!persist()){A.saved=previous;readCache?.clear();persist();return false}return true};
A.uid=(prefix='REC')=>prefix+'-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,5).toUpperCase();
A.now=()=>new Date().toISOString();
A.today=()=>A.seed.asOf||'2026-12-17';
A.assignmentActive=(assignment,date=A.today())=>Number(assignment.allocationFte)>0&&(!assignment.effectiveFrom||assignment.effectiveFrom<=date)&&(!assignment.effectiveTo||assignment.effectiveTo>=date);
A.personAssigned=(person,propertyId,date=A.today())=>!!person&&person.status!=='inactive'&&(person.propertyId===propertyId||A.get('assignments').some(a=>a.personId===person.id&&a.propertyId===propertyId&&a.type==='shared_service'&&A.assignmentActive(a,date)));
A.properties=()=>A.get('properties');
A.prop=(id=A.ui.route?.scope)=>A.properties().find(p=>p.id===id);
A.scopeName=(id=A.ui.route?.scope)=>id==='group'?A.t('All hotels','ทุกโรงแรม'):A.prop(id)?.name||'All hotels';
A.scoped=(key,scope=A.ui.route?.scope)=>A.get(key).filter(x=>scope==='group'||x.propertyId===scope||(key==='suppliers'&&!x.propertyId&&(x.propertyIds?.includes(scope)||A.get('inventory').some(i=>i.propertyId===scope&&i.supplierId===x.id)||A.get('purchaseOrders').some(p=>p.propertyId===scope&&p.supplierId===x.id))));
A.person=id=>A.row('people',id);
A.personName=id=>{if(id==='owner-preview')return A.t('Owner preview','ตัวอย่างเจ้าของ');if(id==='local-workflow')return A.t('Local workflow','ขั้นตอนในระบบ');const x=A.person(id);return x?(A.lang()==='th'&&x.nameTh?x.nameTh:x.name||x.fullName||x.displayName):A.t('Unassigned','ยังไม่มอบหมาย')};
A.dept=id=>A.row('departments',id);
A.deptName=id=>{const x=A.dept(id);return x?(A.lang()==='th'&&x.nameTh?x.nameTh:x.name):String(id||'').replace(/^(city|azure|grand)-/,'')};
A.n=(n,d=0)=>Number(n||0).toLocaleString(A.lang()==='th'?'th-TH':'en-GB',{maximumFractionDigits:d,minimumFractionDigits:d});
A.money=(n,compact=false)=>compact&&Math.abs(n)>=1e6?'฿'+A.n(n/1e6,2)+'m':compact&&Math.abs(n)>=1e3?'฿'+A.n(n/1e3,0)+'k':'฿'+A.n(n,0);
A.pct=n=>A.n(n,1)+'%';
A.date=(s,opts={day:'numeric',month:'short'})=>{if(!s)return '—';const d=new Date(String(s).length===10?s+'T12:00:00+07:00':s);return isNaN(d)?String(s):d.toLocaleDateString(A.lang()==='th'?'th-TH':'en-GB',{timeZone:'Asia/Bangkok',...opts})};
A.localInputDateTime=s=>{const d=new Date(s);if(!Number.isFinite(d.getTime()))return '';const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute};
A.time=s=>{if(!s)return '—';const d=new Date(s);return isNaN(d)?String(s):d.toLocaleTimeString('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit'})};
A.sum=(rs,k)=>rs.reduce((a,r)=>a+Number(typeof k==='function'?k(r):r[k]||0),0);
A.initials=s=>String(s||'?').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
A.icons={
 home:'M3 10 12 3l9 7M5 9v11h14V9M9 20v-7h6v7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',work:'M9 4h6M8 3h8v4H8zM6 5H4v16h16V5h-2M8 12l2 2 5-5M8 18h8',people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M20 21v-2a4 4 0 0 0-3-3.87M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M17 3a4 4 0 0 1 0 8',report:'M5 3h10l4 4v14H5zM14 3v5h5M8 17v-4M12 17v-7M16 17v-5',search:'M21 21l-5-5M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14',chevron:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',plus:'M12 5v14M5 12h14',arrow:'M5 12h14m-5-5 5 5-5 5',back:'M19 12H5m5-5-5 5 5 5',check:'m5 12 4 4L19 6',clock:'M12 8v4l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',alert:'m12 3 10 18H2zM12 9v5M12 17v1',energy:'m13 2-9 12h7l-1 8 10-13h-7z',water:'M12 2S4 11 4 15a8 8 0 0 0 16 0c0-4-8-13-8-13z',bed:'M3 18v3M21 18v3M3 14h18v4H3zM5 14V6h14v8M5 10h14M12 6v4',wrench:'M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3z',shield:'M12 3 3 7v6c0 5 9 9 9 9s9-4 9-9V7zM8 12l3 3 5-6',food:'M4 3v7h5V3M6.5 10v11M15 3v8h5V3M20 11v10',wallet:'M3 5h17v16H3zM3 5V3h14M14 10h7v6h-7zM17 13h.01',megaphone:'M3 10v6h4l10 4V4L7 10zM7 16l2 5M21 9v6',box:'m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9M7 5l9 5',smile:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 9h.01M16 9h.01M8 14s1 3 4 3 4-3 4-3',calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18',camera:'M3 6h12v12H3zM15 10l6-4v12l-6-4',play:'m8 4 12 8-12 8z',pause:'M7 4v16M17 4v16',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M10 2h4l1 4 4 1 2 4-3 3v4l-4 3-3-2-4 1-3-4 2-3-1-4 3-2z',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',trend:'m3 17 6-6 4 4 8-10M15 5h6v6',more:'M5 12h.01M12 12h.01M19 12h.01',building:'M4 21V3h12v18M16 9h4v12M8 7h4M8 11h4M8 15h4M9 21v-3h3v3',link:'m10 14 4-4M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M16 8l1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0',mail:'M3 5h18v14H3zM3 5l9 8 9-8',phone:'M5 3h4l2 5-3 2c2 3 3 4 6 6l2-3 5 2v4c-8 4-20-8-16-16z',expand:'M9 3H3v6M15 3h6v6M21 15v6h-6M3 15v6h6',filter:'M3 4h18l-7 8v7l-4 2v-9z',info:'M12 11v6M12 7h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',spark:'m12 3 2 6 6 3-6 2-2 7-2-7-7-2 7-3z',logout:'M9 3H4v18h5M9 12h12m-5-5 5 5-5 5',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',edit:'m15 3 6 6-12 12H3v-6zM12 6l6 6',message:'M3 3h18v14H9l-6 4z',undo:'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7',save:'M4 3h13l4 4v14H3V3zM7 3v7h10V3M7 21v-7h10v7',leaf:'M20 3S4 1 4 12a7 7 0 0 0 7 7c11 0 9-16 9-16zM4 21l12-12',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c6 6 6 12 0 18-6-6-6-12 0-18',attachment:'m9 17 9-9a4 4 0 0 0-6-6L3 11a6 6 0 0 0 9 9L22 10M7 15l9-9a1 1 0 0 1 2 2l-9 9',reset:'M3 10a9 9 0 1 1 1 8M3 3v7h7'};
A.icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${A.icons[name]||A.icons.grid}"/></svg>`;
A.badge=(label,tone='neutral')=>`<span class="badge ${A.e(tone)}">${A.e(label)}</span>`;
A.statusLabel=s=>({open:A.t('To do','รอดำเนินการ'),todo:A.t('To do','รอดำเนินการ'),in_progress:A.t('In progress','กำลังดำเนินการ'),blocked:A.t('On hold','พักงาน'),review:A.t('Needs review','รอตรวจสอบ'),completed:A.t('Complete','เสร็จแล้ว'),done:A.t('Complete','เสร็จแล้ว'),cancelled:A.t('Cancelled','ยกเลิก')})[s]||String(s||'').replace(/_/g,' ');
A.statusTone=s=>({open:'neutral',todo:'neutral',in_progress:'blue',blocked:'amber',review:'violet',completed:'green',done:'green',cancelled:'neutral'})[s]||'neutral';
A.priorityTone=s=>({critical:'red',urgent:'red',high:'amber',medium:'blue',low:'neutral'})[String(s).toLowerCase()]||'neutral';
A.avatar=(id,size='')=>{const p=A.person(id);return `<span class="avatar ${size}" style="--avatar-hue:${Math.abs([...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0))%160+130}" title="${A.e(A.personName(id))}">${A.initials(p?.name||p?.fullName||'Unassigned')}</span>`};
A.button=(text,action,opts={})=>`<button type="button" class="btn ${opts.kind||'secondary'} ${opts.class||''}" data-action="${action}" ${opts.id?`data-id="${A.e(opts.id)}"`:''} ${opts.attrs||''}>${opts.icon?A.icon(opts.icon):''}<span>${A.e(text)}</span></button>`;
A.empty=(title,desc,icon='work',action='')=>`<div class="empty-state">${A.icon(icon)}<h3>${A.e(title)}</h3><p>${A.e(desc)}</p>${action}</div>`;
A.labelForms=(root=document)=>{let index=0;for(const control of root.querySelectorAll('input:not([type="hidden"]),select,textarea')){if(control.getAttribute('aria-label')||control.getAttribute('aria-labelledby')||control.labels?.length)continue;const label=control.closest('.field,.inline-date,.period-bar label')?.querySelector('label'),name=label?.textContent?.trim()||control.placeholder||control.name?.replace(/([A-Z])/g,' $1');if(!name)continue;if(label&&!label.htmlFor){control.id||='orbit-field-'+Date.now().toString(36)+'-'+index++;label.htmlFor=control.id}else control.setAttribute('aria-label',name)}for(const error of root.querySelectorAll('.form-error')){error.setAttribute('role','alert');error.setAttribute('aria-live','polite')}};
A.toast=(message,tone='success')=>{const el=document.createElement('div');el.className='toast '+tone;el.innerHTML=A.icon(tone==='error'?'alert':'check')+`<span>${A.e(message)}</span>`;document.getElementById('toast-root').append(el);setTimeout(()=>el.remove(),5000)};
A.readRoute=()=>{const staff=A.BUILD.mode==='staff',raw=location.hash.slice(1)||(staff?'/group/staff?tab=select':'/group/home');const [path,query='']=raw.split('?');const [,scope='group',page='home',sub='']=path.split('/');const q=Object.fromEntries(new URLSearchParams(query));const pages=['home','departments','work','people','reports','settings','assistant','calendar','staff','reservations','coordination','inspections','cases','tools','notifications'];return {scope:['group','city','azure','grand'].includes(scope)?scope:'group',page:staff?'staff':pages.includes(page)?page:'home',sub:staff?'':sub,q:staff&&page!=='staff'?{tab:'select'}:q}};
A.routeKey=r=>{const q={...r.q};delete q.task;delete q.record;delete q.person;return `/${r.scope}/${r.page}${r.sub?'/'+r.sub:''}${Object.keys(q).length?'?'+new URLSearchParams(q):''}`};
A.url=(r=A.ui.route)=>`#/${r.scope}/${r.page}${r.sub?'/'+r.sub:''}${Object.keys(r.q||{}).length?'?'+new URLSearchParams(r.q):''}`;
A.navigate=(scope,page='home',sub='',q={},opts={})=>{
 A.cancelPendingFilter?.();const old=A.ui.route;
 const staff=A.BUILD.mode==='staff',next={scope:scope||old?.scope||'group',page:staff?'staff':page,sub:staff?'':sub,q:staff&&page!=='staff'?{tab:'select'}:q};
 const orbitViewport=A.viewport.beforeNavigate(old,next,opts);
 history[opts.replace||history.state?.overlay?'replaceState':'pushState']({orbit:true,orbitViewport},'',A.url(next));A.ui.route=next;A.ui.drawer=null;A.render();
};
A.filter=(k,v)=>{const r=A.ui.route;const q={...r.q};if(k!=='p')delete q.p;if(k==='dept')delete q.team;if(k==='tab'){delete q.focus;delete q.team;delete q.dept;}if(v)q[k]=v;else delete q[k];A.navigate(r.scope,r.page,r.sub,q,{replace:true,restore:true,preserveScroll:k!=='tab'})};
A.stats=(scope=A.ui.route?.scope,period=30)=>{
 const rows=A.scoped('revenueDaily',scope).filter(x=>x.date<=(A.seed.lastClosedDate||A.seed.reportingPeriod?.end||A.today()));
 const allDates=[...new Set(rows.map(x=>x.date))].sort();
 const dates=typeof period==='object'?allDates.filter(d=>(!period.start||d>=period.start)&&(!period.end||d<=period.end)):allDates.slice(-Number(period||30));
 const dateSet=new Set(dates),now=rows.filter(x=>dateSet.has(x.date)),overheadRows=scope==='group'?A.get('sharedOverheadDaily').filter(x=>dateSet.has(x.date)):[];
 const s=k=>A.sum(now,k),available=s('availableRoomNights'),sold=s('soldRoomNights'),revenue=s('totalRevenue'),propertyCost=s('totalOperatingCost'),sharedOverhead=A.sum(overheadRows,'total'),cost=propertyCost+sharedOverhead;
 const energyRows=A.scoped('energyDaily',scope).filter(x=>dateSet.has(x.date)),meterDates=[...new Set(energyRows.map(x=>x.date))].sort(),meterKeys=new Set(energyRows.map(x=>x.propertyId+'|'+x.date)),coveredRows=now.filter(x=>meterKeys.has(x.propertyId+'|'+x.date)),energy=A.sum(energyRows,'electricityKwh'),coveredSold=A.sum(coveredRows,'soldRoomNights');
 return {rows:now,dates,overheadRows,sharedOverhead,propertyCost,cost,revenue,profit:revenue-cost,propertyProfit:revenue-propertyCost,roomsRevenue:s('roomRevenue'),payroll:s('payrollCost')+A.sum(overheadRows,'payroll'),propertyPayroll:s('payrollCost'),available,sold,occupancy:available?sold/available*100:0,adr:sold?s('roomRevenue')/sold:0,revpar:available?s('roomRevenue')/available:0,energy,energyRows,meterDates,water:A.sum(energyRows,'waterM3'),meterCoverage:energyRows.length,expectedMeterDays:now.length,coveredSold,kwhPerOccupiedRoom:coveredSold?energy/coveredSold:null};
};
A.stockValues=(item,onHand)=>({onHand,quantity:onHand,available:onHand-(item.reserved||0),stockValue:Math.round(onHand*item.unitCost*100)/100,status:onHand-(item.reserved||0)<item.reorderPoint?'reorder':'healthy',reorderQuantity:Math.max(0,(item.targetStock||item.reorderPoint||0)-(onHand-(item.reserved||0)))});
A.roomStateValues=(room,status)=>({status,occupancyStatus:status==='occupied'?'occupied':'vacant',housekeepingStatus:({ready:'inspected',cleaning:'cleaning',dirty:'dirty',inspection:'awaiting_inspection'})[status]||room.housekeepingStatus,operationalStatus:status==='out_of_order'?'out_of_order':'available'});
A.taskStatus=t=>t.status||t.stage||'open';
A.activeTasks=(scope=A.ui.route?.scope)=>A.scoped('tasks',scope).filter(t=>!['completed','done','cancelled'].includes(A.taskStatus(t)));
A.taskSort=(a,b)=>({critical:0,urgent:0,high:1,medium:2,low:3}[a.priority]??2)-({critical:0,urgent:0,high:1,medium:2,low:3}[b.priority]??2)||String(a.dueAt).localeCompare(String(b.dueAt));
A.media=(key)=>{const m=window.ORBIT_MEDIA||{};return m[key]||m.assets?.[key]||null};
A.assetSrc=(key)=>{const m=A.media(key);return typeof m==='string'?m:m?.src||m?.path||''};
A.chart=(values,{height=100,color='#2b7564',label='Trend',fill=true}={})=>{
 if(!values.length)return '';
 const w=600,h=height,p=6,min=Math.min(...values)*.85,max=Math.max(...values)*1.05,range=max-min||1;
 const points=values.map((v,i)=>`${p+i*(w-2*p)/Math.max(1,values.length-1)},${h-p-(v-min)/range*(h-2*p)}`);
 const d='M'+points.join(' L');return `<svg class="sparkline" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${A.e(label)}"><path d="${d} L${w-p},${h} L${p},${h} Z" fill="${color}" opacity="${fill?.09:0}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>`;
};
A.log=(text,entityId,propertyId)=>{A.saved.activity.unshift({id:A.uid('ACT'),at:A.now(),text,entityId,propertyId,actor:A.saved.preferences.actorId?A.personName(A.saved.preferences.actorId):'Owner preview'});A.saved.activity=A.saved.activity.slice(0,1000);A.persist()};
A.exportJSON=()=>A.download('ORBIT_Workspace_Backup.json',JSON.stringify({version:3,exportedAt:A.now(),seedVersion:A.seed.version,changes:A.saved},null,2),'application/json');
A.download=(filename,content,mime='text/plain')=>{const b=content instanceof Blob?content:new Blob([content],{type:mime});const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
A.csv=rs=>{if(!rs.length)return '';const keys=[...new Set(rs.flatMap(r=>Object.keys(r)))];const cell=v=>{let value=String(typeof v==='object'?JSON.stringify(v):v??'');if(typeof v==='string'&&/^[\s]*[=+@-]/.test(value))value="'"+value;return '"'+value.replace(/"/g,'""')+'"'};return '\ufeff'+[keys.map(cell).join(','),...rs.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')};
})();
