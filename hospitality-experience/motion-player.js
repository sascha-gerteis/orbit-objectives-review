import {FILMS,LENGTH} from "./motion-data.js";
import {draw,drawPortrait,W,H,PW,PH} from "./motion-render.js";
const root="/orbit-objectives-review/";
const images=new Map();
function load(path){if(!images.has(path)){images.set(path,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>{images.delete(path);reject(new Error(path))};i.src=root+path}));}return images.get(path)}
const pauseAll=new Set();
const portraitQuery=matchMedia("(max-width: 600px)");
const shortLandscape=matchMedia("(orientation: landscape) and (max-height: 540px)");
document.querySelectorAll("[data-motion-film]").forEach(el=>{
 const film=FILMS.find(f=>f.slug===el.dataset.motionFilm);if(!film)return;
 const cvs=el.querySelector("canvas"),ctx=cvs.getContext("2d"),poster=el.querySelector(".motion-poster"),play=el.querySelector(".motion-play"),play2=el.querySelector(".motion-toggle"),seek=el.querySelector("input"),time=el.querySelector(".motion-time"),full=el.querySelector(".motion-full"),status=el.querySelector(".motion-status");
 let t=0,start=0,playing=false,ready=false,loading=null,raf=0,im={},portrait=false,lastFocus=null,pending=false;
 function resize(){const next=portraitQuery.matches&&!shortLandscape.matches;portrait=next;const w=next?PW:W,h=next?PH:H;if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h}if(ready)update()}
 function update(){(portrait?drawPortrait:draw)(ctx,film,im,t);seek.value=t;time.textContent="0:"+String(Math.floor(t)).padStart(2,"0")+" / 0:21";play2.textContent=playing?"❚❚":"▶";play2.setAttribute("aria-label",playing?"Pause film":"Play film");el.classList.toggle("playing",playing)}
 resize();portraitQuery.addEventListener("change",resize);shortLandscape.addEventListener("change",resize);
 function pause(){if(playing){playing=false;cancelAnimationFrame(raf);update()}}
 pauseAll.add(pause);
 async function init(){if(ready)return;if(!loading)loading=Promise.all([film.photo,...film.shots.map(s=>s[2])].map(async p=>{im[p]=await load(p)}));status.textContent="Loading film…";try{await loading;ready=true;poster.hidden=true;play.hidden=true;status.textContent="";update()}catch(e){loading=null;status.textContent="Could not load the film. Tap play to retry, or open the product demo.";throw e}}
 function frame(now){if(!playing)return;t=Math.min(LENGTH,(now-start)/1000);update();if(t>=LENGTH){pause();return}raf=requestAnimationFrame(frame)}
 async function toggle(){if(playing){pause();return}if(pending)return;pending=true;try{await init()}catch(e){pending=false;return}pending=false;document.querySelectorAll("video").forEach(v=>v.pause());pauseAll.forEach(p=>{if(p!==pause)p()});if(t>=LENGTH-.02)t=0;playing=true;start=performance.now()-t*1000;update();raf=requestAnimationFrame(frame)}
 play.addEventListener("click",toggle);play2.addEventListener("click",toggle);cvs.addEventListener("click",toggle);
 seek.addEventListener("input",async()=>{try{await init()}catch(e){return}t=Number(seek.value);if(playing)start=performance.now()-t*1000;update()});
 function expanded(){return el.classList.contains("is-expanded")||document.fullscreenElement===el}
 function syncFull(){const yes=expanded();full.textContent=yes?"✕":"⛶";full.setAttribute("aria-label",yes?"Close expanded film":"Expand film");full.title=yes?"Close expanded film":"Expand film";resize()}
 function closeFallback(){el.classList.remove("is-expanded");document.body.classList.remove("motion-expanded");syncFull();lastFocus?.focus()}
 full.addEventListener("click",async()=>{if(el.classList.contains("is-expanded")){closeFallback();return}if(document.fullscreenElement===el){await document.exitFullscreen?.();return}lastFocus=full;try{if(!el.requestFullscreen)throw Error();await el.requestFullscreen();syncFull()}catch(e){document.querySelectorAll(".motion-film.is-expanded").forEach(x=>x.classList.remove("is-expanded"));el.classList.add("is-expanded");document.body.classList.add("motion-expanded");syncFull();full.focus()}});
 document.addEventListener("fullscreenchange",syncFull);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&el.classList.contains("is-expanded"))closeFallback()});
 document.querySelectorAll("video").forEach(v=>v.addEventListener("play",pause));
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
});
