/* ORBIT practical walkthroughs: browser-rendered, readable scenes, not video recordings. */
(() => {
'use strict';
const script=document.currentScript;
const root=new URL('../',script.src);
const mount=document.getElementById('orbit-workflow-tours');
if(!mount)return;
const mode=mount.dataset.mode==='watch'?'watch':'guides';
const $=(s,r=mount)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=p=>new URL(p,root).href;
const demo=p=>{
 if(p.startsWith('/owner/'))return 'https://orbit-hospitality.netlify.app/'+(p.split('#')[1]?'#'+p.split('#')[1]:'');
 if(p.startsWith('/team/'))return 'https://orbit-hospitality-team.netlify.app/'+(p.split('#')[1]?'#'+p.split('#')[1]:'');
 return asset(p.replace(/^\//,''));
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let records=[],active=null,index=0,playing=false,timer=null,query='',group='all';
const css=document.createElement('style');
css.textContent=[
'.owt{--owt-ink:#173c34;--owt-muted:#62756b;--owt-line:#dce4d9;--owt-soft:#f2f6ed;color:var(--owt-ink);width:100%;min-width:0}',
'.owt *{box-sizing:border-box}.owt button,.owt input,.owt select{font:inherit}.owt button{cursor:pointer}.owt button:disabled{cursor:default;opacity:.4}.owt button:focus-visible,.owt a:focus-visible,.owt select:focus-visible,.owt input:focus-visible{outline:2px solid #517d58;outline-offset:3px}',
'.owt-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,.46fr);gap:12px;margin:0 0 20px}.owt-tools label{display:grid;gap:6px;font-size:13px;font-weight:650}.owt-tools input,.owt-tools select{padding:11px 14px;min-height:45px;width:100%;border:1px solid var(--owt-line);border-radius:9px;background:white;color:var(--owt-ink)}',
'.owt-layout{display:grid;grid-template-columns:minmax(200px,260px) minmax(0,1fr);gap:22px;align-items:start}.owt-list{display:grid;gap:5px;max-height:690px;overflow:auto;padding:5px;border:1px solid var(--owt-line);border-radius:12px;background:white;scrollbar-width:thin}.owt-list button{text-align:left;border:1px solid transparent;background:white;color:var(--owt-ink);padding:12px;border-radius:8px;line-height:1.35;font-size:14px;font-weight:650;width:100%}.owt-list button:hover{background:#f1f5ee}.owt-list button[aria-current=true]{background:#e8efe1;border-color:#cbdac5}.owt-list small{display:block;color:var(--owt-muted);font-size:11px;font-weight:500;margin-bottom:4px}.owt-empty{padding:12px;font-size:13px;color:var(--owt-muted)}',
'.owt-panel{border:1px solid var(--owt-line);border-radius:16px;background:white;overflow:hidden;min-width:0;box-shadow:0 5px 25px #163c3408}.owt-head{padding:24px 26px 16px}.owt-kicker{font-size:11px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:#617b66}.owt-head h2{font-size:clamp(23px,3vw,34px);letter-spacing:-.045em;line-height:1.15;margin:8px 0 10px}.owt-head p{color:var(--owt-muted);font-size:15px;line-height:1.65;margin:0}.owt-stage{margin:0 18px;border-radius:12px;background:linear-gradient(140deg,#0c312b,#1d493c);color:#f5f8ef;overflow:hidden}.owt-scene{padding:26px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);gap:22px;align-items:center;min-height:270px}.owt-stage .owt-kicker{color:#c5d9af}.owt-scene h3{font-size:clamp(21px,2.5vw,30px);line-height:1.2;color:white;margin:10px 0 13px;letter-spacing:-.03em}.owt-scene p{font-size:15px;line-height:1.7;margin:0;color:#e0eadd}.owt-record{background:#f7f9f4;color:var(--owt-ink);border:1px solid #b9d2bf;border-radius:12px;padding:19px;box-shadow:0 12px 22px #061e2140;min-width:0}.owt-record-top{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #dce4d9;padding-bottom:11px;margin-bottom:19px}.owt-record-top b{font-size:12px;letter-spacing:.11em}.owt-record-top span{font-size:10px;color:#647a6b}.owt-record label{display:block;color:var(--owt-muted);font-size:12px;margin-bottom:7px}.owt-record strong{font-size:clamp(17px,2vw,24px);line-height:1.3;letter-spacing:-.02em;display:block;overflow-wrap:anywhere}.owt-status{display:inline-flex;align-items:center;gap:7px;margin-top:19px;padding:6px 10px;border-radius:20px;background:#e5efdb;color:#36593b;font-size:12px;font-weight:700}.owt-status:before{content:"";width:7px;height:7px;border-radius:50%;background:#597b50}.owt-record small{display:block;font-size:11px;color:var(--owt-muted);margin-top:11px}',
'.owt-progress{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:0 17px 14px}.owt-progress button{border:0;border-radius:5px;height:7px;padding:0;background:#608372;position:relative;min-height:7px}.owt-progress button[data-complete=true]{background:#d9edab}.owt-progress button[aria-current=step]{background:#b4d17d}.owt-progress button[aria-current=step]:after{content:"";position:absolute;inset:0 auto 0 0;width:var(--elapsed,0%);background:#f3f8dd;border-radius:5px}.owt-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:14px 19px;border-top:1px solid var(--owt-line)}.owt-controls>div{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.owt-control{display:inline-flex;justify-content:center;align-items:center;min-height:40px;border:1px solid #c9d7c6;background:white;color:var(--owt-ink);border-radius:8px;padding:8px 13px;font-size:13px!important;font-weight:650!important}.owt-control.primary{background:#194437;border-color:#194437;color:white}.owt-control small{font-size:11px}.owt-step-count{font-size:12px;color:var(--owt-muted);white-space:nowrap}',
'.owt-chapters{display:grid;gap:6px;margin:0 19px 20px}.owt-chapter{display:flex;gap:12px;align-items:center;text-align:left;border:1px solid var(--owt-line);background:#f9fbf7;padding:12px 13px;border-radius:9px;color:var(--owt-ink);font-size:13px!important;line-height:1.4}.owt-chapter[aria-current=step]{border-color:#b4c7af;background:#eaf2e4}.owt-chapter b{display:grid;place-items:center;border-radius:50%;background:#e0ebd7;color:#355944;width:27px;height:27px;flex-shrink:0;font-size:12px}.owt-end{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 24px;background:#f4f7f0;border-top:1px solid var(--owt-line)}.owt-end div{flex:1;min-width:160px;font-size:13px;line-height:1.6;color:var(--owt-muted)}.owt-end strong{color:var(--owt-ink)}.owt-end .button{min-height:43px;white-space:normal;font-size:13px;padding:11px 16px}',
'.owt-reference{margin:0 19px 19px;border:1px solid var(--owt-line);border-radius:9px;background:white}.owt-reference summary{padding:13px 15px;font-weight:650;font-size:13px;cursor:pointer}.owt-reference img{display:block;width:100%;max-height:620px;object-fit:contain;background:#f2f5ed}.owt-reference p{padding:0 15px;font-size:12px;color:var(--owt-muted)}',
'.owt-watch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 20px}.owt-watch-card{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:8px;min-height:114px;text-align:left;padding:15px;background:white;color:var(--owt-ink);border:1px solid var(--owt-line);border-radius:12px;line-height:1.35}.owt-watch-card[aria-current=true]{background:#e9f0e3;border-color:#9db89d}.owt-watch-card small{font-size:11px;color:var(--owt-muted)}.owt-watch-card strong{font-size:15px}.owt-watch-card .owt-play-mark{font-size:12px;font-weight:650;color:#3f704b}.owt-error{padding:20px;border:1px solid var(--owt-line);border-radius:10px}.owt button:hover:not(:disabled){filter:brightness(.985)}',
'@media(max-width:840px){.owt-layout{grid-template-columns:minmax(180px,220px) minmax(0,1fr);gap:13px}.owt-scene{grid-template-columns:1fr;gap:17px;min-height:300px;padding:20px}.owt-head{padding:19px}.owt-watch-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
'@media(max-width:600px){.owt-tools{grid-template-columns:1fr}.owt-layout{grid-template-columns:1fr}.owt-list{max-height:190px}.owt-head h2{font-size:25px}.owt-scene{padding:19px}.owt-stage{margin:0 11px}.owt-controls{padding:12px}.owt-controls>div{gap:5px}.owt-control{padding:8px 10px;font-size:12px!important}.owt-end{padding:14px}.owt-watch-grid{gap:7px}.owt-watch-card{padding:12px;min-height:103px}.owt-chapters{margin:0 11px 13px}.owt-reference{margin:0 11px 13px}}',
'@media(prefers-reduced-motion:reduce){.owt *{animation:none!important;transition:none!important}}'
].join('\n');
document.head.append(css);
function stop(){if(timer)clearInterval(timer);timer=null;playing=false;}
function filtered(){const q=query.trim().toLowerCase();return records.filter(g=>(group==='all'||g.group===group)&&(!q||[g.title,g.group,g.scenario,...g.steps.map(s=>s.title+' '+s.action)].join(' ').toLowerCase().includes(q)));}
function renderList(){
 const list=$('#owt-list');if(!list)return;
 const items=filtered();
 list.innerHTML=items.length?items.map(g=>'<button type="button" data-case="'+esc(g.id)+'" aria-current="'+String(g.id===active?.id)+'"><small>'+esc(g.group)+'</small>'+esc(g.title)+'</button>').join(''):'<p class="owt-empty">No matching guide. Try a department name.</p>';
}
function renderFeatured(){
 const list=$('#owt-featured');if(!list)return;
 list.innerHTML=['overview','employee','commercial','engineering','finance','park'].map(id=>records.find(g=>g.id===id)).filter(Boolean).map(g=>'<button type="button" class="owt-watch-card" data-case="'+g.id+'" aria-current="'+String(g.id===active?.id)+'"><small>'+esc(g.group)+'</small><strong>'+esc(g.title)+'</strong><span class="owt-play-mark">▶ &nbsp;3-step walkthrough</span></button>').join('');
}
function renderPanel(){
 const panel=$('#owt-panel');if(!panel||!active)return;
 const g=active,s=g.steps[index],last=index===g.steps.length-1;
 panel.innerHTML='<header class="owt-head"><span class="owt-kicker">'+esc(g.group)+' · Practical example</span><h2>'+esc(g.title)+'</h2><p>'+esc(g.scenario)+'</p></header><div class="owt-stage"><div class="owt-scene" aria-live="polite"><div><span class="owt-kicker">Step '+(index+1)+' of '+g.steps.length+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.action)+'</p></div><div class="owt-record"><div class="owt-record-top"><b>ORBIT</b><span>ILLUSTRATIVE RECORD</span></div><label>'+esc(s.field)+'</label><strong>'+esc(s.value)+'</strong><span class="owt-status">'+esc(s.status)+'</span><small>Example of the record to inspect or update</small></div></div><div class="owt-progress" aria-label="Walkthrough progress">'+g.steps.map((a,i)=>'<button type="button" aria-label="Go to step '+(i+1)+': '+esc(a.title)+'" data-step="'+i+'" data-complete="'+(i<index)+'" '+(i===index?'aria-current="step"':'')+'></button>').join('')+'</div></div><div class="owt-controls"><div><button class="owt-control" type="button" data-prev '+(index===0?'disabled':'')+'>Previous</button><button class="owt-control primary" type="button" data-play>'+ (playing?'Pause':last?'Replay':'Play walkthrough')+'</button><button class="owt-control" type="button" data-next '+(last?'disabled':'')+'>Next</button></div><span class="owt-step-count">'+(index+1)+' / '+g.steps.length+' · at your pace</span></div><div class="owt-chapters">'+g.steps.map((a,i)=>'<button class="owt-chapter" type="button" data-step="'+i+'" '+(i===index?'aria-current="step"':'')+'><b>'+(i+1)+'</b>'+esc(a.title)+'</button>').join('')+'</div><details class="owt-reference"><summary>See the department reference</summary><img loading="lazy" alt="'+esc(g.group)+' existing interface or department reference" src="'+esc(asset(g.image))+'"><p>Reference from the original demo. The scene above uses illustrative records; the linked dashboard is interactive.</p></details><div class="owt-end"><div><strong>Try it in ORBIT.</strong><br>Open the relevant workspace and follow the steps with fictional data.</div><a class="button" href="'+esc(demo(g.route))+'" target="_blank" rel="noopener">Open relevant workspace ↗</a></div>';
}
function selectCase(id,scroll=false){
 const g=records.find(x=>x.id===id);if(!g)return;
 stop();active=g;index=0;renderList();renderFeatured();renderPanel();
 try{history.replaceState(null,'',location.pathname+location.search+'#'+g.id)}catch{}
 if(scroll&&innerWidth<840)$('#owt-panel')?.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});
}
function chooseStep(i){if(!active||i<0||i>=active.steps.length)return;stop();index=i;renderPanel();}
function start(){
 if(!active)return;
 if(playing){stop();renderPanel();return;}
 if(index===active.steps.length-1)index=0;
 playing=true;renderPanel();
 let elapsed=0;
 timer=setInterval(()=>{
  if(!playing||!active){stop();return;}
  elapsed+=100;
  const bar=$('.owt-progress [aria-current="step"]');bar?.style.setProperty('--elapsed',Math.min(100,elapsed/150)+'%');
  if(elapsed>=15000){elapsed=0;if(index<active.steps.length-1){index++;renderPanel();}else{stop();renderPanel();}}
 },100);
}
function init(){
 mount.innerHTML='<div class="owt">'+(mode==='guides'?'<div class="owt-tools"><label>Find a task<input id="owt-search" type="search" placeholder="Room readiness, quotation, payroll…" autocomplete="off"></label><label>Department<select id="owt-group"><option value="all">All departments</option>'+[...new Set(records.map(g=>g.group))].map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label></div><div class="owt-layout"><nav class="owt-list" id="owt-list" aria-label="Practical guides"></nav><article class="owt-panel" id="owt-panel"></article></div>':'<div class="owt-watch-grid" id="owt-featured" aria-label="Choose a walkthrough"></div><article class="owt-panel" id="owt-panel"></article><p style="margin:18px 0 0;font-size:14px"><a href="'+esc(asset('guides/'))+'">Explore the complete department guide library →</a></p>')+'</div>';
 const hash=location.hash.slice(1);const aliases={leave:'people',org:'people',sales:'commercial',reports:'management',demo:'overview',cases:'engineering',security:'security','staff-today':'employee'};
 selectCase(records.some(g=>g.id===hash)?hash:aliases[hash]||'overview');
 $('#owt-search')?.addEventListener('input',e=>{query=e.target.value;renderList();});
 $('#owt-group')?.addEventListener('change',e=>{group=e.target.value;renderList();});
 mount.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!mount.contains(b))return;if(b.dataset.case){selectCase(b.dataset.case,true);return;}if(b.dataset.step!==undefined){chooseStep(+b.dataset.step);return;}if(b.hasAttribute('data-prev'))chooseStep(index-1);else if(b.hasAttribute('data-next'))chooseStep(index+1);else if(b.hasAttribute('data-play'))start();});
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(records.some(g=>g.id===id)&&id!==active?.id)selectCase(id);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();renderPanel();}});
}
fetch(new URL('workflow-tours.json',script.src)).then(r=>{if(!r.ok)throw Error('Guide library unavailable');return r.json();}).then(data=>{if(!Array.isArray(data)||!data.length)throw Error('Empty guide library');records=data;init();}).catch(()=>{mount.innerHTML='<div class="owt-error"><h2>Guides could not load</h2><p>Open the published site or use the demo directly.</p><a class="button" href="https://orbit-hospitality.netlify.app/">Open Hospitality management</a></div>';});
})();