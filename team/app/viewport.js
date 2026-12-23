/* Shared viewport lifecycle: navigation, in-place redraws and detail panels. */
(function(){'use strict';
 const A=window.Orbit;if(!A)return;
 const views=new Map(),panels=new Map(),scrolled=new Set();let rendered=null,plan=null,rendering=false,panelKey='',timer=0,trigger=null;
 try{history.scrollRestoration='manual'}catch(_){}
 const root=()=>document.getElementById('app');
 const overlay=()=>document.getElementById('overlay-root');
 const key=r=>r?A.routeKey(r):'';
 const surface=r=>r?JSON.stringify([r.scope,r.page,r.sub,r.q?.staff||'',r.q?.tab||'',r.q?.case||'',r.q?.type||'',r.q?.register||'',r.page==='cases'||r.q?.tab==='cases'?r.q?.view||'list':'']):'';
 const stableAttrs=['action','id','collection','step','command','case','person','hotel','property','key','value','filter','nav','page','sub','query','register'];
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ').slice(0,180);
 function signature(el){
  if(!el)return '';if(el.dataset?.viewportKey)return 'KEY|'+el.dataset.viewportKey;if(el.id&&!el.id.startsWith('orbit-field-'))return '#'+el.id;
  if(el.tagName==='DETAILS'){const summary=el.querySelector(':scope > summary');const owner=el.classList.contains('v5-org-branch')&&el.querySelector('[data-action="v5-org-person"][data-id]');return owner?'DETAILS|ORG|'+owner.dataset.id:'DETAILS|'+clean(summary?.textContent);}
  const attrs=stableAttrs.filter(k=>el.dataset?.[k]!==undefined).map(k=>k+'='+el.dataset[k]);
  if(attrs.length)return el.tagName+'|'+attrs.join('|')+'|'+(el.dataset?.id||el.dataset?.step||el.dataset?.filter?'':clean(el.textContent));
  const name=el.getAttribute('name'),label=el.getAttribute('aria-label'),href=el.getAttribute('href');
  if(name||label||href)return el.tagName+'|'+[name,label,href].join('|');
  return el.tagName+'|'+clean(el.className?.baseVal??el.className)+'|'+(el.matches('button,a,summary')?clean(el.textContent):'');
 }
 function describe(el,base){if(!el||!base?.contains(el)||el===base)return null;const sig=signature(el);if(!sig)return null;const nodes=[...base.querySelectorAll(el.tagName)].filter(x=>signature(x)===sig);return {tag:el.tagName,sig,index:nodes.indexOf(el)};}
 function find(d,base){if(!d||!base)return null;return [...base.querySelectorAll(d.tag)].filter(el=>signature(el)===d.sig)[d.index]||null;}
 const scrollable=base=>{if(!base)return [];for(const el of scrolled)if(!el.isConnected)scrolled.delete(el);return [...new Set([...scrolled,...base.querySelectorAll('.sidebar,.staff-sidebar,.table-wrap,.record-table,.release-record-table,.drawer-body,.dialog-content,#task-scroll,.v5-ai-thread,.ai-thread,.board,.kanban,.calendar-grid,[data-scroll]')])].filter(x=>base.contains(x)&&(x.scrollTop||x.scrollLeft));};
 function snapshot(base,withAnchor=false){
  if(!base)return null;
  const focus=document.activeElement,control=withAnchor&&(trigger?.isConnected&&base.contains(trigger)?trigger:focus),rect=control&&base.contains(control)?control.getBoundingClientRect():null;
  const snap={x:window.scrollX,y:window.scrollY,details:[...base.querySelectorAll('details')].map(el=>({d:describe(el,base),open:el.open})),scroll:scrollable(base).map(el=>({d:describe(el,base),top:el.scrollTop,left:el.scrollLeft})),focus:describe(focus,base)};
  if(snap.focus&&focus.matches('input,textarea'))try{snap.selection=[focus.selectionStart,focus.selectionEnd,focus.selectionDirection]}catch(_){}
  if(rect&&rect.height&&rect.bottom>0&&rect.top<innerHeight&&control.closest('#main,.staff-content,.staff-main'))snap.anchor={d:describe(control,base),top:rect.top};
  return snap;
 }
 function applyParts(base,snap,restoreFocus=true){
  if(!base||!snap)return;
  for(const item of snap.details||[]){const el=find(item.d,base);if(el&&el.open!==item.open)el.open=item.open;}
  for(const item of snap.scroll||[]){const el=find(item.d,base);if(el){el.scrollTop=item.top;el.scrollLeft=item.left;}}
  if(restoreFocus&&!base.inert){const el=find(snap.focus,base);if(el&&el.getClientRects().length){try{el.focus({preventScroll:true});if(snap.selection&&snap.selection[0]!==null)el.setSelectionRange(...snap.selection)}catch(_){}}}
 }
 function jump(x,y){window.scrollTo({left:x||0,top:Math.max(0,y||0),behavior:'instant'});}
 function applyPage(snap,{anchor=false,focus=true}={}){if(!snap)return;applyParts(root(),snap,focus);let y=snap.y;if(anchor&&snap.anchor){const el=find(snap.anchor.d,root());if(el&&el.getClientRects().length)y=window.scrollY+el.getBoundingClientRect().top-snap.anchor.top;}jump(snap.x,y);}
 function remember(write=true){if(!rendered||!root())return null;const snap=snapshot(root(),true),k=key(rendered);views.set(k,snap);if(views.size>80)views.delete(views.keys().next().value);A.ui.scroll.set(k,snap.y);if(write)writeEntry(snap);return snap;}
 function writeEntry(snap){if(!snap||!history.state?.orbit)return;try{history.replaceState({...history.state,orbitViewport:{x:snap.x,y:snap.y}},'',location.href)}catch(_){}}
 function beforeNavigate(old,next,opts={}){
  const snap=remember(),same=surface(old)===surface(next);
  // A replacement, filter, or save in the same content view must keep the current place.
  // Explicit returns restore the destination; genuinely new views start at their heading.
  const saved=views.get(key(next));
  const preserve=opts.preserveScroll===true||(same&&(!opts.restore||opts.replace||key(old)===key(next)));
  plan=preserve&&snap?{snap,anchor:true}:opts.restore&&saved?{snap:saved,anchor:false}:{snap:{x:0,y:opts.restore?(A.ui.scroll.get(key(next))||0):0},anchor:false};
  if(opts.restore&&key(old)!==key(next)&&!opts.replace&&saved)plan={snap:saved,anchor:false};
  return {x:plan.snap.x||0,y:plan.snap.y||0};
 }
 function beforeHistory(next){const snap=remember(false),saved=views.get(key(next)),entry=history.state?.orbitViewport;const pos=entry||saved||(surface(rendered)===surface(next)?snap:null)||{x:0,y:A.ui.scroll.get(key(next))||0};plan={snap:{...(saved||{}),...pos},anchor:false};}
 function render(fn){
  if(rendering)return fn();rendering=true;document.body.classList.add('orbit-restoring');clearTimeout(timer);
  const next=A.readRoute(),same=surface(rendered)===surface(next),snap=plan?.snap||(same&&rendered?snapshot(root(),true):null),anchor=plan?plan.anchor:!!same;
  plan=null;const activeOverlay=overlay()?.children.length>0;
  try{const out=fn();rendered=A.clone(A.ui.route||A.readRoute());if(snap)applyPage(snap,{anchor,focus:!activeOverlay});if(!overlay()?.children.length){panels.clear();panelKey='';}remember();return out;}finally{document.body.classList.remove('orbit-restoring');rendering=false;trigger=null;}
 }
 function identity(){const box=overlay()?.querySelector('[role="dialog"]');if(!box)return '';const f=box.querySelector('form');const d=f?.dataset||{};return [box.classList.contains('drawer')?'task':'dialog',clean(box.querySelector('h2,#task-title')?.textContent),f?.id||'',d.case||'',d.step||'',d.id||'',d.task||'',d.command||'',d.collection||''].join('|');}
 function mount(fn,html,opts){
  const base=overlay(),old=panelKey||identity(),y=window.scrollY,x=window.scrollX;
  if(old&&base?.children.length)panels.set(old,snapshot(base));
  const out=fn(html,opts);panelKey=identity();const nextKey=panelKey,snap=panels.get(nextKey);
  if(snap){applyParts(base,snap,false);requestAnimationFrame(()=>{if(identity()===nextKey&&snap){applyParts(base,snap,true);}});}
  // Focus changes inside a fixed modal must not move the page underneath it.
  jump(x,y);return out;
 }
 A.viewport={remember,beforeNavigate,beforeHistory,isRendering:()=>rendering,clearPlan(){plan=null;},render,mount,install(){
  const redraw=A.render;A.render=()=>render(redraw);
  const open=A.mountOverlay;A.mountOverlay=(html,opts)=>mount(open,html,opts);
  const note=ev=>{const el=ev.target.closest?.('button,a,input,select,textarea,summary,[data-action]');if(el){trigger=el;setTimeout(()=>{if(trigger===el)trigger=null},900);}};
  for(const event of ['click','change','keydown'])document.addEventListener(event,note,true);
  document.addEventListener('click',ev=>{
   const a=ev.target.closest?.('a[href^="#/"]:not([data-action]):not([data-nav])');
   if(a&&!ev.defaultPrevented&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!ev.altKey&&ev.button===0){ev.preventDefault();ev.stopImmediatePropagation();const [path,query='']=a.getAttribute('href').slice(2).split('?'),[scope,page,sub='']=path.split('/');A.navigate(scope,page,sub,Object.fromEntries(new URLSearchParams(query)));}
   if(ev.target.closest?.('.skip-link')){ev.preventDefault();const main=document.getElementById('main');main?.focus({preventScroll:true});main?.scrollIntoView({block:'start',behavior:'instant'});}
  },true);
  document.addEventListener('scroll',ev=>{if(ev.target instanceof Element)scrolled.add(ev.target);},true);
  window.addEventListener('scroll',()=>{if(rendering)return;clearTimeout(timer);timer=setTimeout(()=>{if(!rendering&&rendered&&key(rendered)===key(A.readRoute()))writeEntry({x:scrollX,y:scrollY});},120);},{passive:true});
 }};
})();
