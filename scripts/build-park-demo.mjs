// Builds "Sunhaven Adventure Park", the public theme park demo.
// It is generated from the working park application so it keeps every department, employee tool,
// task flow, ledger and report. Names, people, attractions, pictures and the 3D park are replaced
// with fictional ones, and the build stops if any dedicated client detail is left behind.
import fs from 'node:fs';
import path from 'node:path';

const PREFIX='/orbit-objectives-review';
export const DEMO_ROOT='park-demo';

// Longest names first: replacement is a single pass, so results are never replaced again.
const PLACES={
 'Cloudy with a Chance of Meatballs':'Riverside','Ghostbusters Frozen Empire Bumper Cars':'Harbour Bumper Cars',
 'Columbia Pictures Aquaverse':'Sunhaven Adventure Park','COLUMBIA PICTURES AQUAVERSE':'SUNHAVEN ADVENTURE PARK','Columbia Pictures':'Sunhaven',
 'Hotel Transylvania zone':'Splash Playhouse zone','Hotel Transylvania':'Splash Playhouse','Transylvania':'Splash Playhouse',
 'Mega Wave Pool':'Lagoon Splash Pool','Swallow Falls River':'Sunhaven River','Ghost Trap Adventure':'Cloud Spinner',
 'Gran Turismo Race Club':'Speedway Karts','Bamboo Food Pavilion':'Garden Food Pavilion','bamboo halls':'garden pavilions',
 'Slimer Speed Racer':'Breeze Racer','Hollywood Square':'Festival Square','Jaguar Mountain':'Canyon Coaster','Jungle Stampede':'Trailblazer Slide',
 'Proton Stream':'Sunrise Sky Wheel','Ghostbusters':'Sky Wheel Plaza','Zombie Chase':'Ridge Runner Coaster','Zombieland':'Coaster Ridge',
 'Double Tap':'Twin Tracks','The Beast':'Summit Drop','Emoji Golf':'Garden Golf','Surf’s Up':'Breakwater Bay',"Surf's Up":'Breakwater Bay',
 'Viper':'Twist Runner','Onsen':'Thermal Spa','Jumanji':'Adventure Canyon','JUMANJI':'ADVENTURE CANYON','jumanji':'canyon',
 'Aquaverse':'Sunhaven','AQUAVERSE':'SUNHAVEN','aquaverse':'sunhaven'
};
const FIRST={Somsak:'Marcus',Niran:'Adrian',Kittipong:'Oliver',Nattapong:'Samuel',Arun:'Rafael',Thanawat:'Theo',Saran:'Victor',Jirawat:'Julian',Ben:'Leo',Daniel:'Ethan',Tom:'Hugo',Chai:'Owen',Tawan:'Felix',Alex:'Noah',Narin:'Adam',Krit:'Lucas',
 Lalita:'Elena',Nok:'Grace',Pimchanok:'Amelia',Ananya:'Priya',Kanya:'Clara',Sirin:'Isla',Chalida:'Camila',Mali:'Maya',Suda:'Ruth',Praew:'Hannah',Nisa:'Leila',Mina:'Naomi',Sophie:'Alice',Nina:'Zara',Ploy:'Eva',Som:'Rosa'};
const LAST={Wongchai:'Hartley',Prasert:'Rivera',Khamdee:'Novak',Martin:'Bennett',Saengkaew:'Sato',Vongsa:'Moreau',Chaiyasit:'Okafor',Chan:'Adler',Jitpraphai:'Lindqvist',Maneerat:'Costa',Kittikul:'Fischer',Rattanakul:'Romero',Sangthong:'Walker',Phanich:'Hughes',Smith:'Carter',Suwannarat:'Silva',Pongpan:'Quinn',Suwat:'Morgan',Lee:'Keller',Srisuk:'Dawson'};
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const byLength=o=>Object.keys(o).sort((a,b)=>b.length-a.length).map(escape).join('|');
const placeRule=new RegExp(byLength(PLACES),'g');
const people={...FIRST,...LAST};
// "May" is also a month, so it is only a person when a known surname follows.
const peopleRule=new RegExp('\\bMay(?= (?:'+byLength(LAST)+')\\b)|\\b(?:'+byLength(people)+')\\b','g');
const forbidden=/aquaverse|columbia pictures|jumanji|ghostbuster|zombie|transylvania|meatball|slimer|proton stream|jaguar mountain|emoji golf|hollywood square|gran turismo|surf.s up|automated-reports|sascha-gerteis|deeparrival/i;

function once(text,from,to,file){
 if(!text.includes(from))throw new Error('Park demo: expected source not found in '+file+': '+from.slice(0,90));
 return text.replace(from,()=>to);
}
function translate(text){
 return text
  // Every path and storage key moves below the demo's own folder and name.
  .replace(/(\\?)\/orbit-objectives-review/g,(m,slash)=>m+slash+'/'+DEMO_ROOT)
  .replaceAll('orbit-objectives-review:','orbit-sunhaven-demo:')
  .replace(placeRule,m=>PLACES[m])
  .replace(peopleRule,m=>m==='May'?'June':people[m]);
}
/** Shared scripts in the public bundles point at the public park demo, never at a dedicated client. */
export function scrubPublic(text){
 return text.replace(/(\/orbit-objectives-review|\.\.)\/aquaverse\//g,'$1/'+DEMO_ROOT+'/aquaverse/').replace(placeRule,m=>PLACES[m]);
}
const nav=`/* Sunhaven is a public example, so it links back to the website and its paired view. */
(()=>{'use strict';
const base=location.origin+'${PREFIX}/',app=/team\\.html$/.test(location.pathname)?'team':'management';
function refresh(){
 const header=document.querySelector('#app .aq-shell > .main > .topbar');if(!header)return;
 const old=header.parentElement.querySelector('.oc13-workspace-nav');
 if(old&&old.previousElementSibling===header)return;old?.remove();
 const bar=document.createElement('nav');bar.className='oc13-workspace-nav';bar.dataset.app=app;bar.setAttribute('aria-label','Demo views');
 const row=document.createElement('div');row.className='oc13-workspace-row';
 for(const [label,href] of [['← ORBIT website',base+'themepark/'],[app==='team'?'Management view':'Employee view',base+'${DEMO_ROOT}/sunhaven/'+(app==='team'?'management.html#Today':'team.html#Today')],['All demos',base+'demos/']]){const a=document.createElement('a');a.className='oc13-workspace-link';a.textContent=label;a.href=href;a.target='_top';row.append(a);}
 const note=document.createElement('span');note.className='oc13-workspace-saved';note.textContent='Fictional park · saved in this browser';row.append(note);
 bar.append(row);header.insertAdjacentElement('afterend',bar);
}
function start(){refresh();let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;refresh();});}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});}
window.OrbitConnectedNav13=Object.freeze({refresh,activeApp:()=>app==='team'?'parkTeam':'parkOwner'});
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
`;
const parkPage=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sunhaven Adventure Park · 3D park</title><link rel="icon" href="data:,">
<style>@font-face{font-family:Manrope;src:url(media/fonts/Manrope-Regular.ttf)}*{box-sizing:border-box}html,body{height:100%;margin:0;background:#e9efe9;font-family:Manrope,system-ui,sans-serif;color:#103c34}body{display:flex;flex-direction:column}header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px;background:#103c34;color:#fff}header b{letter-spacing:.02em;font-size:15px}header a{color:#103c34;background:#d5ea8a;border-radius:9px;padding:10px 14px;min-height:42px;font-size:14px;font-weight:700;text-decoration:none}main{flex:1;min-height:0;padding:14px;overflow:auto}orbit-industry-scene{max-width:1500px;margin:auto}.framed header{display:none}.framed main{padding:0}</style>
<script>if(top!==self)document.documentElement.className='framed'</script><script type="module" src="${PREFIX}/assets/js/industry-explorer-102.js"></script></head>
<body><header><b>Sunhaven Adventure Park</b><a href="management.html#Park" target="_top">Open the park dashboard</a></header><main><orbit-industry-scene industry="attractions" poster="models/renders87/whole.jpg"></orbit-industry-scene></main></body></html>`;

const patches={
 'sunhaven/work/domain11.mjs':(t,f)=>{const m=t.match(/export const sourceReports=[^\n]*\n/);if(!m)throw new Error('Park demo: source reports not found');return t.replace(m[0],'export const sourceReports=[];\n');},
 'sunhaven/work/experience11.mjs':(t,f)=>once(t,",['Published sources','Published sources']",'',f).replace("'Department reports','Published sources']","'Department reports']"),
 'sunhaven/work/experience12.mjs':(t,f)=>{const a=t.indexOf('<details class="p12-current-tour">'),b=t.indexOf('</div>`,B(\'Close\'',a);if(a<0||b<0)throw new Error('Park demo: help dialog not found in '+f);return t.slice(0,a)+t.slice(b);},
 'assets/connected-nav13.js':()=>nav,
 'sunhaven/park.html':()=>parkPage,
 'sunhaven/guide11/media-manifest.mjs':()=>'// The written guides stand on their own; screen recordings belong to other demos.\nexport const GUIDE_MEDIA = {};\n',
 'sunhaven/work/model.mjs':t=>t.replace(/'NR','#183c40'/,"'AD','#183c40'").replace(/'ML','#db6940'/,"'MY','#db6940'").replace(/'CH','#3b7770'/,"'OW','#3b7770'").replace(/'PL','#5d68a4'/,"'EV','#5d68a4'").replace(/'SM','#a15773'/,"'RS','#a15773'").replace(/'KR','#536370'/,"'LC','#536370'").replace('นรินทร์','อดัม').replace('มะลิ','มายา').replace("'ชัย'","'โอเวน'").replace('พลอย','อีวา').replace("'ส้ม'","'โรซา'").replace('กฤต','ลูคัส')
};

export function buildParkDemo(root,dest){
 const out=path.join(dest,DEMO_ROOT);fs.rmSync(out,{recursive:true,force:true});
 const textual=/\.(?:m?js|css|html|json|vtt|svg|md)$/i;
 const skip=/(?:^|\/)(?:test-[^/]*|verification13\.json|RELEASE_[^/]*|[^/]*\.md|media-sources\.json|product\.(?:html|mjs)|site\.mjs)$/;
 const put=(from,to)=>{
  const src=path.join(root,from);
  if(fs.statSync(src).isDirectory()){for(const n of fs.readdirSync(src))put(from+'/'+n,to+'/'+n);return;}
  if(skip.test(to))return;
  to=to.replace(placeRule,m=>PLACES[m]);
  const target=path.join(out,to);fs.mkdirSync(path.dirname(target),{recursive:true});
  if(!textual.test(from)){fs.copyFileSync(src,target);return;}
  let text=translate(fs.readFileSync(src,'utf8'));
  if(patches[to])text=patches[to](text,to);
  fs.writeFileSync(target,text);
 };
 for(const n of ['management.html','team.html','guide.html','park.html','restoration/original-registry.json','media/fonts','media/recordings','guide11/catalog.mjs','guide11/help.mjs','guide11/media-manifest.mjs','guide11/site.css','guide11/fonts'])put('aquaverse/'+n,'sunhaven/'+n);
 for(const n of fs.readdirSync(path.join(root,'aquaverse/work')))if(!/^(?:guide|management|team)\.html$/.test(n))put('aquaverse/work/'+n,'sunhaven/work/'+n);
 for(const n of ['shared12/financial-model.mjs','shared12/financial-controls.mjs','shared12/financial-controls.css','shared12/videos','shared13','shared14','assets/strategy22','assets/connected-nav13.js','assets/connected-nav13.css','assets/deployment13.js','assets/release13.css','orbit-links.js','orbit-package.js','orbit-ai-config.js'])put(n,n);
 fs.cpSync(path.join(root,'themepark/sunhaven-media/renders'),path.join(out,'sunhaven/models/renders87'),{recursive:true});
 assertPublic(out);
 return out;
}
/** Stop the build when dedicated client names, links or files reach a public folder. */
export function assertPublic(dir){
 const bad=[];
 (function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){walk(f);continue;}
  const rel=path.relative(dir,f);
  if(forbidden.test(rel))bad.push(rel+' (file name)');
  else if(/\.(?:m?js|css|html|json|vtt|svg|txt|md)$/i.test(f)){const m=fs.readFileSync(f,'utf8').match(forbidden);if(m)bad.push(rel+' ("'+m[0]+'")');}
 }})(dir);
 if(bad.length)throw new Error('Client details in the public bundle:\n  '+bad.join('\n  '));
}
