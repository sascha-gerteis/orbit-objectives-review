/* GitHub Pages review routing. All five entry points share one static origin. */
(()=>{'use strict';
const prefix='/orbit-objectives-review';
const routes=Object.freeze({website:prefix+'/',hotelOwner:prefix+'/owner/#/group/home',hotelTeam:prefix+'/team/#/azure/staff?staff=person-0159&tab=today',parkOwner:prefix+'/aquaverse/management.html#Today',parkTeam:prefix+'/aquaverse/team.html#Today'});
const labels=Object.freeze({website:'ORBIT website',hotelOwner:'Hotel management',hotelTeam:'Hotel employee',parkOwner:'Aquaverse management',parkTeam:'Aquaverse employee'});
const config=Object.freeze({app:'website',urls:{},available:Object.keys(routes),...(window.ORBIT_PACKAGE||{}),release:'objectives-pages'});
function safe(value){try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u:null}catch{return null}}
function withPrefix(path){return path===prefix||path.startsWith(prefix+'/')?path:prefix+(path.startsWith('/')?path:'/'+path)}
function url(app,route){if(!routes[app])return routes.website;if(!route)return routes[app];let u;try{u=new URL(route,location.origin)}catch{return routes[app]}if(u.origin!==location.origin)return routes[app];return withPrefix(u.pathname)+u.search+u.hash;}
function resolve(href){if(!href||/^(?:#|mailto:|tel:|javascript:|data:|blob:)/i.test(href))return href;if(href.startsWith('/')&&!href.startsWith('//')&&!href.startsWith(prefix+'/')&&href!==prefix)return withPrefix(href);return href;}
function rewrite(root=document){
 const page=location.pathname.replace(/^\/orbit-objectives-review(?=\/|$)/,'')||'/';
 const marketing=!/^\/(?:owner|team|aquaverse|switch)(?:\/|$)/.test(page);
 root.querySelectorAll?.('a[href]').forEach(a=>{
  const current=a.getAttribute('href'),next=resolve(current);
  if(marketing){
   let u;try{u=new URL(next,location.href);}catch{}
   const path=u?.origin===location.origin?u.pathname.replace(/^\/orbit-objectives-review(?=\/|$)/,''):'';
   if(/^\/(?:aquaverse|switch|docs)(?:\/|$)/.test(path)){a.remove();return;}
   if(/^\/themepark(?:\/|$)/.test(path)&&/aquaverse/i.test(a.textContent))a.textContent='Theme parks & attractions';
   else if(/^\/demos(?:\/|$)/.test(path)&&/all four|all five/i.test(a.textContent))a.textContent='Explore the demos';
  }
  if(next!==current)a.setAttribute('href',next);
 })
}
window.OrbitLinks=Object.freeze({resolve,url,safe,routes,labels,config,rewrite});
function start(){rewrite();let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;rewrite()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});document.documentElement.dataset.orbitRelease=config.release;}
window.OrbitConnectedNav13?.refresh();
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
