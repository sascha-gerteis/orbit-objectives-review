(()=>{
  'use strict';
  const root=document.querySelector('[data-industry-guide]');
  if(!root)return;
  const source=document.getElementById('industry-guide-data');
  if(!source)return;
  let guide;try{guide=JSON.parse(source.textContent);}catch{return;}
  const tabs=Array.from(root.querySelectorAll('[data-guide-step]'));
  const panels=Array.from(root.querySelectorAll('[data-guide-panel]'));
  const stage=root.querySelector('.ig-stage');
  const owner=root.querySelector('[data-guide-owner]');
  const action=root.querySelector('[data-guide-action]');
  const progress=root.querySelector('[data-guide-progress]');
  const previous=root.querySelector('[data-guide-previous]');
  const next=root.querySelector('[data-guide-next]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let selected=0;
  const select=(index,focus=false)=>{
    if(index<0||index>=guide.steps.length)return;
    selected=index;
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
    panels.forEach((panel,i)=>{panel.hidden=i!==index;});
    stage.dataset.step=String(index);
    owner.textContent=guide.steps[index].role;
    action.textContent=guide.steps[index].action;
    progress.textContent=`Step ${index+1} of ${guide.steps.length} · ${guide.steps[index].label}`;
    previous.disabled=index===0;
    next.disabled=index===guide.steps.length-1;
    if(!reduced.matches){const panel=panels[index];panel.classList.remove('ig-animate');void panel.offsetWidth;panel.classList.add('ig-animate');}
    if(focus)tabs[index].focus();
  };
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(index));
    tab.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      event.preventDefault();
      let target=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1)+tabs.length)%tabs.length;
      select(target,true);
    });
  });
  previous.addEventListener('click',()=>select(selected-1));
  next.addEventListener('click',()=>select(selected+1));
  select(0);
})();
