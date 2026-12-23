(function(){
  'use strict';
  const config=window.ORBIT_SHARED_CONFIG||{},connectionKey='orbit14-shared-demo-connection';
  const schema=window.ORBIT_SHARED_SCHEMA,hotelKey=schema.hotelKey,known=key=>schema.keys.includes(key);
  const tabPrefs=new Set(['language','role','scope','textSize','actorId','workflowActorId']);
  const clone=x=>JSON.parse(JSON.stringify(x)),records=new Map(),wanted=new Map(),busy=new Set(),problems=new Map();
  let generation=0,timer,writer;
  try{writer=sessionStorage.getItem('orbit14-writer')||crypto.randomUUID();sessionStorage.setItem('orbit14-writer',writer);}catch{writer=crypto.randomUUID();}
  const C=window.ORBIT_SHARED={active:false,configured:false,status:config.localLabel||'Local demo · this browser',apiBase:config.apiBase||'',token:'',hotel:null};
  const normalise=(key,value)=>{const v=clone(typeof value==='string'?JSON.parse(value):value);schema.assertSnapshot(key,v);if(key===hotelKey)v.preferences=Object.fromEntries(Object.entries(v.preferences).filter(([k])=>!tabPrefs.has(k)));return v;};
  const identity=x=>(x.apiBase||'').replace(/\/$/,'')+'|'+(x.token||'');
  const namespace=x=>'orbit14-session-'+encodeURIComponent(identity(x));
  const journalKey=()=>namespace(C)+'-outbox-'+writer;
  function setStatus(text){C.status=text;document.querySelectorAll('[data-shared14-status]').forEach(x=>{x.textContent=text;x.dataset.state=problems.size||C.connectionError?'error':wanted.size||busy.size?'pending':'saved';});}
  function status(){setStatus(!C.configured?config.localLabel||'Local demo · this browser':C.connectionError?'Shared demo unavailable · local draft only':problems.size?'Shared demo · save needs attention':wanted.size||busy.size?'Shared demo · saving to server':C.active?'Shared demo · saved':'Shared demo · not connected');}
  function durable(){localStorage.setItem(journalKey(),JSON.stringify({identity:identity(C),entries:Object.fromEntries(wanted),problems:Object.fromEntries(problems)}));}
  function recover(){
    wanted.clear();problems.clear();
    const saved=JSON.parse(localStorage.getItem(journalKey())||'null');if(!saved||saved.identity!==identity(C))return;
    for(const[key,entry]of Object.entries(saved.entries||{}))if(known(key)&&typeof entry.text==='string'&&Number.isInteger(entry.baseRevision)){normalise(key,entry.text);wanted.set(key,entry);problems.set(key,saved.problems?.[key]||'Recovered draft: review the shared version or retry.');}
  }
  async function requestAt(target,path,options={}){
    const headers={...(options.headers||{})};if(target.token)headers.Authorization='Bearer '+target.token;
    const response=await fetch(target.apiBase.replace(/\/$/,'')+path,{...options,headers,cache:'no-store',credentials:'omit'});
    if(options.blob&&response.ok)return response.blob();
    let data;try{data=await response.json();}catch{throw Error('The shared service did not return a readable result.');}
    if(!response.ok)throw Object.assign(Error(data.error||'The shared service could not save this change.'),{status:response.status,revision:data.revision});return data;
  }
  const request=(path,options)=>requestAt({apiBase:C.apiBase,token:C.token},path,options);
  C.request=request;
  function withPreferences(value){
    const current=C.hotel?.saved||JSON.parse(localStorage.getItem(hotelKey)||'{}'),preferences={...(value.preferences||{})};
    for(const k of tabPrefs)if(current.preferences?.[k]!==undefined)preferences[k]=current.preferences[k];return {...value,preferences};
  }
  function writeCache(key,value,render=true){
    schema.assertSnapshot(key,value);const prior=localStorage.getItem(key);let next=clone(value);
    if(key===hotelKey){next=withPreferences(next);if(C.hotel){C.hotel.guardExternalSnapshot?.(next);C.hotel.saved=next;C.hotel.invalidateReadCache?.();}}
    const text=JSON.stringify(next);if(prior===text)return;
    localStorage.setItem(key,text);
    if(render){window.dispatchEvent(new StorageEvent('storage',{key,oldValue:prior,newValue:text,storageArea:localStorage}));
      if(key===hotelKey&&C.hotel&&!C.hotel.ui?.drawer&&!document.querySelector('#overlay-root > *')&&!document.activeElement?.matches('input,textarea,select'))C.hotel.render?.();
      if(key==='orbit-aquaverse-11-operations')window.dispatchEvent(new CustomEvent('aquaverse-records-changed',{detail:{shared:true}}));}
  }
  function apply(key,record,render=true){
    if(!record||!Number.isInteger(record.revision)||record.revision<1)return;
    schema.assertSnapshot(key,record.value);
    if(record.revision<=(records.get(key)?.revision||0))return;
    records.set(key,record);localStorage.setItem(namespace(C)+'-revision-'+key,String(record.revision));writeCache(key,record.value,render);
  }
  async function loadKeys(render=true){
    const before=generation,data=await request('/keys');if(before!==generation)return;
    for(const[key,record]of Object.entries(data.keys||{}))if(known(key)&&!wanted.has(key)&&!busy.has(key))apply(key,record,render);
    return data;
  }
  async function flush(key){
    if(!C.active||C.connectionError||busy.has(key)||problems.has(key)||!wanted.has(key))return;
    const before=generation,entry=clone(wanted.get(key));busy.add(key);status();
    try{
      const result=await request('/keys/'+encodeURIComponent(key),{method:'PUT',headers:{'Content-Type':'application/json','X-Orbit-Actor':C.hotel?.saved.preferences.actorId||'Demo participant'},body:JSON.stringify({expectedRevision:entry.baseRevision,value:JSON.parse(entry.text)})});
      if(before!==generation)return;
      records.set(key,result);localStorage.setItem(namespace(C)+'-revision-'+key,String(result.revision));
      if(wanted.get(key)?.text===entry.text)wanted.delete(key);else if(wanted.has(key))wanted.get(key).baseRevision=result.revision;
      durable();
    }catch(error){if(before===generation){problems.set(key,error.message);try{durable();}catch{setStatus('Draft storage full · keep this page open');}}}
    finally{if(before===generation){busy.delete(key);status();if(wanted.has(key)&&!problems.has(key))queueMicrotask(()=>flush(key));}}
  }
  C.saveKey=(key,value)=>{
    if(!C.configured||!known(key))return true;
    const text=JSON.stringify(normalise(key,value));if(text===JSON.stringify(records.get(key)?.value)&&!wanted.has(key))return true;
    const previous=wanted.get(key),entry={text,baseRevision:previous?.baseRevision??records.get(key)?.revision??Number(localStorage.getItem(namespace(C)+'-revision-'+key)||0),updatedAt:new Date().toISOString()};
    wanted.set(key,entry);
    try{durable();}catch(e){if(previous)wanted.set(key,previous);else wanted.delete(key);setStatus('Draft could not be stored · keep this page open');throw Error('Your shared draft could not be stored. Keep this page open and export your work.');}
    status();clearTimeout(timer);timer=setTimeout(()=>{for(const k of wanted.keys())flush(k);},80);return true;
  };
  C.flush=async()=>{clearTimeout(timer);for(const k of wanted.keys())await flush(k);if(problems.size||C.connectionError)throw Error([...problems.values()][0]||C.connectionError);return !wanted.size&&!busy.size;};
  C.retry=async()=>{
    try{
      if(!C.active||C.connectionError)await connect(C.apiBase,C.token);
      const data=await request('/keys');
      for(const[key,entry]of wanted){const remote=data.keys?.[key];
        if(remote&&JSON.stringify(normalise(key,remote.value))===entry.text){records.set(key,remote);wanted.delete(key);problems.delete(key);continue;}
        if((remote?.revision||0)!==entry.baseRevision){problems.set(key,'A newer shared version exists. Download your draft and review the saved version.');continue;}
        problems.delete(key);
      }
      durable();for(const key of wanted.keys())await flush(key);status();
    }catch(error){C.connectionError=error.message;status();}
  };
  function address(base){
    const parsed=new URL(base||'/orbit-api',location.href);
    if(parsed.protocol!=='https:'&&!(parsed.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(parsed.hostname)))throw Error('Use HTTPS or a local preview service.');
    if(parsed.username||parsed.password||parsed.search||parsed.hash)throw Error('Enter the service address without credentials or query parameters.');
    return parsed.href.replace(/\/$/,'');
  }
  async function connect(base,token=''){
    const proposed={apiBase:address(base),token};
    const health=await requestAt(proposed,'/health');if(health.mode!=='fictional-demo')throw Error('This adapter is for isolated fictional demo workspaces.');
    if(!proposed.token)proposed.token=(await requestAt(proposed,'/sessions',{method:'POST'})).token;
    const data=await requestAt(proposed,'/keys');for(const[key,record]of Object.entries(data.keys||{}))if(known(key))schema.assertSnapshot(key,record.value);
    let prior;try{prior=JSON.parse(localStorage.getItem(connectionKey)||'null');}catch{}
    if(prior&&identity(prior)!==identity(proposed)){
      if(wanted.size)throw Error('Save or retain pending drafts before switching workspaces.');
      const backup={};for(const key of schema.keys){const text=localStorage.getItem(key);if(text)backup[key]=text;}
      localStorage.setItem(namespace(prior)+'-cache-backup',JSON.stringify(backup));
      for(const key of schema.keys)localStorage.removeItem(key);
    }
    generation++;records.clear();busy.clear();C.apiBase=proposed.apiBase;C.token=proposed.token;C.configured=true;C.active=true;C.connectionError='';
    localStorage.setItem(connectionKey,JSON.stringify(proposed));recover();
    for(const[key,record]of Object.entries(data.keys||{}))if(known(key)&&!wanted.has(key))apply(key,record,false);
    for(const[key,entry]of wanted)writeCache(key,JSON.parse(entry.text),false);
    status();return true;
  }
  C.ready=(async()=>{
    const open=async()=>{
      let saved;try{saved=JSON.parse(localStorage.getItem(connectionKey)||'null');}catch{}
      if(!config.autoConnect&&!saved?.apiBase)return;
      C.configured=true;C.apiBase=address(saved?.apiBase||config.apiBase);C.token=saved?.token||'';
      try{await connect(C.apiBase,C.token);}catch(e){C.active=false;C.connectionError=e.message;try{recover();for(const[key,entry]of wanted)writeCache(key,JSON.parse(entry.text),false);}catch{}status();}
    };
    // Re-read the shared connection inside the lock. Two first-load tabs must
    // join the first created session rather than create independent sessions.
    if(navigator.locks?.request)await navigator.locks.request('orbit14-open-workspace',open);else await open();
  })();
  C.installHotel=async A=>{
    await C.ready;C.hotel=A;if(!C.configured)return;
    if(wanted.has(hotelKey))writeCache(hotelKey,JSON.parse(wanted.get(hotelKey).text),false);
    else if(records.has(hotelKey))writeCache(hotelKey,records.get(hotelKey).value,false);
    const persist=A.persist,toast=A.toast;
    A.persist=()=>{const result=persist();if(result)try{C.saveKey(hotelKey,A.saved);}catch(e){toast(e.message,'error');return false;}return result;};
    A.toast=(message,type)=>toast(type==='error'||(!wanted.size&&!problems.size&&!C.connectionError)?message:message+' · Draft stored here; check the shared save indicator for server confirmation.',type);
    C.saveKey(hotelKey,A.saved);
    const oldStore=A.storeAttachment,oldGet=A.getAttachment;
    A.storeAttachment=async(file,id)=>{if(!C.active||C.connectionError)throw Error('The shared service is unavailable. Keep the evidence file and try again.');const result=await C.upload(file,id);try{await oldStore(file,id);}catch{}return result.file||true;};
    A.getAttachment=async id=>{try{return await C.file(id);}catch{return oldGet(id);}};
  };
  C.upload=(file,id,actor='Demo participant',park=false)=>request(park?'/park/upload':'/files',{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream','X-File-Name':encodeURIComponent(file.name||'evidence'),'X-File-Id':id||'evidence-'+crypto.randomUUID(),'X-Orbit-Actor':actor},body:file});
  C.file=id=>request('/files/'+encodeURIComponent(id),{blob:true});
  C.park=async(path,options={},actor='mgr')=>{
    await C.ready;if(!C.active||C.connectionError)throw Error('Shared demo unavailable. Your action was not submitted; reconnect in the workspace panel.');
    if(path==='/api/upload')return C.upload(options.body.get('file'),null,actor,true);
    return request(path.replace('/api/','/park/'),{...options,headers:{'Content-Type':'application/json','X-Orbit-Actor':actor,...options.headers}});
  };
  function download(key,text){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.href=url;a.download='ORBIT_Retained_Draft_'+key+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  function localPanel(){
    document.getElementById('shared14-dialog')?.remove();const dialog=document.createElement('dialog');dialog.id='shared14-dialog';dialog.setAttribute('aria-labelledby','shared14-title');
    dialog.innerHTML='<h2 id="shared14-title">Your demo workspace</h2><p>Everything you change is saved in this browser and shared between the management and employee views of the same business. Nothing is sent to a server, and other visitors keep their own copy.</p><p>All people, results and records are fictional.</p><div class="shared14-actions"><button type="button" data-close>Close</button><button type="button" data-reset>Reset demo data</button></div><div class="shared14-confirm" hidden><p>This removes your changes and restores the original sample records in this browser.</p><button type="button" data-confirm>Reset now</button><button type="button" data-cancel>Keep my changes</button></div><details><summary>Connect a shared demo service</summary><p>For teams that host the optional ORBIT demo service themselves. It is not part of this website.</p><button type="button" data-connect>Open connection settings</button></details>';
    const on=(name,fn)=>dialog.querySelector('[data-'+name+']').addEventListener('click',fn),confirm=dialog.querySelector('.shared14-confirm');
    on('close',()=>dialog.close());on('reset',()=>{confirm.hidden=false;confirm.querySelector('button').focus();});on('cancel',()=>{confirm.hidden=true;});
    on('confirm',()=>window.OrbitStorageScope?.reset());on('connect',()=>{dialog.close();servicePanel();});
    dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
  }
  function panel(){return config.inlineStatus&&!C.configured?localPanel():servicePanel();}
  C.panel=()=>panel();
  function servicePanel(){
    document.getElementById('shared14-dialog')?.remove();const dialog=document.createElement('dialog');dialog.id='shared14-dialog';
    const title=document.createElement('h2');title.textContent='Shared demonstration';dialog.append(title);
    const copy=document.createElement('p');copy.textContent='Fictional records only. The role selector previews workspaces; it is not production sign-in.';dialog.append(copy);
    const state=document.createElement('p');state.setAttribute('role','status');state.textContent=C.status+(C.connectionError?' · '+C.connectionError:'');dialog.append(state);
    const form=document.createElement('form');form.innerHTML='<label>Shared service address<input name="base" required type="url" placeholder="https://your-service.example/orbit-api"></label><label>Workspace code<input name="token" type="password" autocomplete="off" placeholder="Leave blank to create a new demo"></label><button type="submit">Open workspace</button>';
    form.elements.base.value=C.apiBase?new URL(C.apiBase,location.href).href:'';form.elements.token.value=C.token;
    form.addEventListener('submit',async e=>{e.preventDefault();if(wanted.size||busy.size){state.textContent='Save or review pending drafts before switching workspaces.';return;}try{await connect(form.elements.base.value,form.elements.token.value.trim());location.reload();}catch(err){state.textContent=err.message;}});dialog.append(form);
    if(C.active){const p=document.createElement('p');p.textContent='Use the same service address and workspace code in another browser to review the same records. Keep the code within your demonstration group.';dialog.append(p);const show=document.createElement('button');show.textContent='Show workspace code';show.onclick=()=>{form.elements.token.type=form.elements.token.type==='password'?'text':'password';show.textContent=form.elements.token.type==='password'?'Show workspace code':'Hide workspace code';};dialog.append(show);}
    for(const[key,entry]of wanted){const section=document.createElement('section'),p=document.createElement('p');p.textContent=key+': '+(problems.get(key)||'Waiting for shared save');section.append(p);
      const save=document.createElement('button');save.textContent='Download my draft';save.onclick=()=>download(key,entry.text);section.append(save);
      const reload=document.createElement('button');reload.textContent='Keep draft copy and load saved version';reload.onclick=async()=>{try{
        const data=await request('/keys'),remote=data.keys?.[key];if(!remote)throw Error('No saved server version exists. Keep your draft and retry.');
        schema.assertSnapshot(key,remote.value);localStorage.setItem(namespace(C)+'-recovery-'+Date.now()+'-'+key,entry.text);download(key,entry.text);
        wanted.delete(key);problems.delete(key);durable();records.delete(key);apply(key,remote);status();dialog.close();
      }catch(e){p.textContent=e.message;}};section.append(reload);dialog.append(section);}
    const retry=document.createElement('button');retry.textContent='Retry pending saves';retry.onclick=async()=>{await C.retry();state.textContent=C.status;};dialog.append(retry);
    const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(close);document.body.append(dialog);dialog.showModal();
  }
  function placeStatus(){
    if(!window.innerWidth||window.innerWidth>760)return;
    const heights=[...document.querySelectorAll('.v9-mobile-nav,.staff-mobile-nav,.mobile-nav,.bottom-nav')].map(n=>{const r=n.getBoundingClientRect();return r.width&&r.bottom>=window.innerHeight-2?r.height:0;});
    const height=Math.max(64,...heights);document.documentElement.style.setProperty('--orbit14-navigation-height',height+'px');
  }
  function refreshIndicators(){
    placeStatus();if(config.inlineStatus&&!C.configured)return;const dialog=document.querySelector('#overlay-root [role="dialog"],#modal-root [role="dialog"]');
    if(!dialog||dialog.querySelector('[data-shared14-status]'))return;
    const header=dialog.querySelector('header');if(!header)return;
    const button=document.createElement('button');button.type='button';button.className='shared14-inline';button.dataset.shared14Status='';button.textContent=C.status;button.title='Open shared workspace and save status';button.onclick=panel;header.append(button);
  }
  function mount(){if(config.inlineStatus&&!C.configured)return;if(document.querySelector('[data-shared14-status]'))return;const button=document.createElement('button');button.type='button';button.className='shared14-status';button.dataset.shared14Status='';button.textContent=C.status;button.title='Open shared workspace and save status';button.onclick=panel;document.body.append(button);status();refreshIndicators();if(typeof MutationObserver!=='undefined')new MutationObserver(refreshIndicators).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  setInterval(async()=>{if(!C.active||document.hidden||C.connectionError)return;try{await loadKeys();status();}catch(error){C.connectionError=error.message;status();}},3500);
  window.addEventListener('online',()=>C.retry());
  window.addEventListener('resize',placeStatus);
  window.addEventListener('storage',event=>{if(event.key===connectionKey&&event.newValue){try{if(identity(JSON.parse(event.newValue))!==identity(C)){generation++;C.active=false;C.connectionError='The workspace changed in another tab. Reload this page to join it.';status();}}catch{}}});
  window.addEventListener('beforeunload',event=>{if(wanted.size||busy.size){event.preventDefault();event.returnValue='';}});
})();
