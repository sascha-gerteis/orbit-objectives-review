import {FILMS,LENGTH} from "./motion-data.js";import {draw,W,H} from "./motion-render.js";
const root="/orbit-objectives-review/";
const images=new Map();
function load(path){if(!images.has(path))images.set(path,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=root+path}));return images.get(path)}
const pauseAll=new Set();
document.querySelectorAll("[data-motion-film]").forEach(el=>{
 const film=FILMS.find(f=>f.slug===el.dataset.motionFilm);if(!film)return;
 const cvs=el.querySelector("canvas"),ctx=cvs.getContext("2d"),poster=el.querySelector(".motion-poster"),play=el.querySelector(".motion-play"),play2=el.querySelector(".motion-toggle"),seek=el.querySelector("input"),time=el.querySelector(".motion-time"),full=el.querySelector(".motion-full"),status=el.querySelector(".motion-status");
 let t=0,start=0,playing=false,ready=false,loading=null,raf=0,im={};cvs.width=W;cvs.height=H;
 function update(){draw(ctx,film,im,t);seek.value=t;time.textContent="0:"+String(Math.floor(t)).padStart(2,"0")+" / 0:21";play2.textContent=playing?"❚❚":"▶";play2.setAttribute("aria-label",playing?"Pause film":"Play film");el.classList.toggle("playing",playing)}
 function pause(){if(playing){playing=false;cancelAnimationFrame(raf);update()} }
 pauseAll.add(pause);
 async function init(){if(ready)return;if(!loading)loading=Promise.all([film.photo,...film.shots.map(s=>s[2])].map(async p=>{im[p]=await load(p)}));status.textContent="Loading film…";try{await loading;ready=true;poster.hidden=true;play.hidden=true;status.textContent="";update()}catch(e){status.textContent="The animation could not load. Open the product demo below.";throw e}}
 function frame(now){if(!playing)return;t=Math.min(LENGTH,(now-start)/1000);update();if(t>=LENGTH){pause();return}raf=requestAnimationFrame(frame)}
 async function toggle(){if(playing){pause();return}try{await init()}catch(e){return}document.querySelectorAll("video").forEach(v=>v.pause());pauseAll.forEach(p=>{if(p!==pause)p()});if(t>=LENGTH-.02)t=0;playing=true;start=performance.now()-t*1000;update();raf=requestAnimationFrame(frame)}
 play.addEventListener("click",toggle);play2.addEventListener("click",toggle);cvs.addEventListener("click",toggle);
 seek.addEventListener("input",async()=>{try{await init()}catch(e){return}t=Number(seek.value);if(playing)start=performance.now()-t*1000;update()});
 full.addEventListener("click",()=>{if(document.fullscreenElement)document.exitFullscreen?.();else el.requestFullscreen?.()});
 document.querySelectorAll("video").forEach(v=>v.addEventListener("play",pause));
});
