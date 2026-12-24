(() => {
 'use strict';
 const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
 if($('buyer-prev-step')){ let step=0;const prev=$('buyer-prev-step'),next=$('buyer-next-step');function sync(i){step=i;prev.disabled=i===0;next.disabled=i===3;$('buyer-step-count').textContent=`Step ${i+1} of 4`;next.textContent=i===3?'Complete':'Next step';}document.addEventListener('orbit:flow-step',e=>sync(e.detail));prev.addEventListener('click',()=>{if(step>0)$('hp-step-'+(step-1)).click()});next.addEventListener('click',()=>{if(step<3)$('hp-step-'+(step+1)).click()});sync(0);}
 if($('buyer-share')){ $('buyer-share').addEventListener('click',async()=>{const status=$('buyer-share-status');if(['localhost','127.0.0.1','0.0.0.0'].includes(location.hostname)){status.textContent='This is a local preview. After deployment, share the public /orbit-objectives-review/hospitality/ address.';return;}const url=new URL('/orbit-objectives-review/hospitality/',location.href).href;try{await navigator.clipboard.writeText(url);status.textContent='Hospitality link copied.';}catch{status.textContent='Share this link: '+url;}});}
})();
