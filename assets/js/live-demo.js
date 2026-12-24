/* Opens a working dashboard inside the page on larger screens, and full screen on phones. */
document.querySelectorAll('[data-live-demo]').forEach(root=>{
 const tabs=[...root.querySelectorAll('[role=tab]')],frame=root.querySelector('.live-frame'),image=frame.querySelector('img'),start=frame.querySelector('.live-start'),full=root.querySelector('[data-live-full]');
 const small=()=>matchMedia('(max-width:900px)').matches;let live=false;
 const current=()=>tabs.find(t=>t.getAttribute('aria-selected')==='true');
 function load(){const t=current();if(small()){location.href=t.dataset.src;return;}
  live=true;let f=frame.querySelector('iframe');if(!f){f=document.createElement('iframe');frame.append(f);}
  f.title=t.dataset.title;f.src=t.dataset.src;start.hidden=true;}
 function pick(t){tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;});image.src=t.dataset.image;image.alt=t.dataset.title;full.href=t.dataset.src;frame.setAttribute('aria-labelledby',t.id);if(live&&!small())load();}
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];n.focus();pick(n);});});
 start.addEventListener('click',load);
});
