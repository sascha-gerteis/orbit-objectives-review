/* ORBIT Hospitality marketing interactions. These do not mutate demo records. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animate = element => {
    if (!element || reduced.matches) return;
    element.classList.remove('hp-panel-enter');
    void element.offsetWidth;
    element.classList.add('hp-panel-enter');
  };

  // Keep the original property explorer, without the outdated concept clip.
  const propertyImage=$('hp-property-image');
  const properties={
    city:{name:'Harbour City',type:'3-star city hotel · 80 sample rooms'},
    azure:{name:'Azure Bay',type:'4-star beach resort · 180 sample rooms'},
    grand:{name:'Grand Meridian',type:'5-star full-service hotel · 280 sample rooms'}
  };
  all('[data-hp-property]').forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.hpProperty,p=properties[id];if(!p)return;
    propertyImage.src='/orbit-objectives-review/website/assets/'+id+'.jpg';
    propertyImage.alt=p.name+' architectural concept model';
    $('hp-property-caption').textContent=p.name+' · '+p.type;
    all('[data-hp-property]').forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
    animate(propertyImage);
  }));

  function keyboardTabs(event, buttons, current, setter) {
    if (!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (['ArrowRight','ArrowDown'].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
    setter(next);
  }
  const steps = [
    {eyebrow:'01 · Front office', title:'The guest is heard.\nThe issue has an owner.', description:'Front office records the room and the problem, arranges guest support and sends the same case to engineering.', owner:'Front office', initials:'FO', state:'Recorded', photo:'rooms', status:'Guest care arranged', fields:[['Guest needs','Comfort and an update'],['Next action','Engineering diagnosis'],['Kept with the case','Room, observations and owner']]},
    {eyebrow:'02 · Engineering & purchasing', title:'The diagnosis travels\nwith the parts request.', description:'Engineering records the fault. If parts are needed, purchasing follows the quote, required approval and delivery in the same case. Front office can see the blocker.', owner:'Engineering & purchasing', initials:'EN', state:'Coordinating', photo:'engineering', status:'Parts and approval visible', fields:[['Repair needs','Diagnosis and required parts'],['Next action','Approved order and receiving'],['Kept with the case','Quote, decision and delivery']]},
    {eyebrow:'03 · Repair & independent checks', title:'Work completed.\nResult checked.', description:'The repair is recorded, then checked independently. Housekeeping and inspection confirm the room condition before it is passed for release.', owner:'Engineering & inspection', initials:'QA', state:'Verifying', photo:'housekeeping', status:'Evidence ready for review', fields:[['Repair record','Work and technical verification'],['Next action','Room condition and inspection'],['Kept with the case','Checks and named reviewers']]},
    {eyebrow:'04 · Duty manager', title:'A checked room.\nA clear handover.', description:'The duty manager reviews the required evidence before recording the release. Front office can follow the outcome and update the guest.', owner:'Duty manager', initials:'DM', state:'Reviewing', photo:'management', status:'Release is a separate decision', fields:[['Decision needs','Accepted repair and inspection'],['Next action','Record release and guest update'],['Kept with the case','Decision, outcome and history']]}
  ];
  const workflow = $('hp-workflow'), stepButtons = all('[data-hp-step]'), flowPlay = $('hp-flow-play');
  let activeStep = 0, timer = null;
  function updateFlowControl() {
    flowPlay.setAttribute('aria-pressed',String(Boolean(timer)));
    flowPlay.lastElementChild.textContent = timer ? 'Pause handover' : activeStep === 3 ? 'Replay handover' : 'Play the handover';
  }
  function stopFlow() { if (timer) clearInterval(timer); timer = null; updateFlowControl(); }
  function setStep(index, manual = false, focus = false) {
    if (manual) stopFlow();
    activeStep = index; const data=steps[index];
    workflow.dataset.step = String(index); workflow.style.setProperty('--flow-progress',String(index/3));
    stepButtons.forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;button.classList.toggle('is-complete',i<index);if(i===index&&focus)button.focus();});
    $('hp-flow-panel').setAttribute('aria-labelledby','hp-step-'+index);
    $('hp-flow-eyebrow').textContent=data.eyebrow;
    $('hp-flow-title').replaceChildren(...data.title.split('\n').flatMap((text,i)=>i?[document.createElement('br'),document.createTextNode(text)]:[document.createTextNode(text)]));
    $('hp-flow-description').textContent=data.description; $('hp-flow-owner').textContent=data.owner;
    $('hp-flow-state').textContent=data.state; $('hp-flow-initial').textContent=data.initials;
    $('hp-flow-photo').src='/orbit-objectives-review/website/assets/dept-'+data.photo+'.jpg'; $('hp-flow-photo').alt=data.owner+' reference photograph';
    $('hp-card-status').textContent=data.status;
    $('hp-case-fields').replaceChildren(...data.fields.map(([key,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;row.append(dt,dd);return row;}));
    all('.hp-case-progress i').forEach((el,i)=>el.classList.toggle('is-done',i<=index));
    animate($('hp-flow-panel')); updateFlowControl(); document.dispatchEvent(new CustomEvent('orbit:flow-step',{detail:index}));
  }
  stepButtons.forEach((button,index)=>{
    button.addEventListener('click',()=>setStep(index,true));
    button.addEventListener('keydown',event=>keyboardTabs(event,stepButtons,index,next=>setStep(next,true,true)));
  });
  flowPlay.addEventListener('click',()=>{
    if(timer){stopFlow();return;}
    if(activeStep===3)setStep(0);
    timer=setInterval(()=>{setStep(activeStep+1);if(activeStep===3)stopFlow();},5500);
    updateFlowControl();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)stopFlow();}),{threshold:.1}).observe(workflow);

  const departmentData=JSON.parse($('hp-department-data').textContent);
  const departmentButtons=all('[data-hp-department]');
  function setDepartment(id) {
    const index=departmentData.findIndex(d=>d.id===id),data=departmentData[index];if(!data)return;
    departmentButtons.forEach(button=>{const selected=button.dataset.hpDepartment===id;button.setAttribute('aria-pressed',String(selected));button.classList.toggle('is-active',selected);});
    $('hp-dept-name').textContent=data.name; $('hp-dept-title').textContent=data.headline;
    $('hp-dept-description').textContent=data.description;
    $('hp-dept-image').src=data.id==='commercial'?'/orbit-objectives-review/website/assets/team-sales.jpg':'/orbit-objectives-review/website/assets/dept-'+data.photo+'.jpg'; $('hp-dept-image').alt=data.name+' department reference image';
    $('hp-dept-number').textContent=String(index+1).padStart(2,'0')+' / 12';
    $('hp-dept-tools').replaceChildren(...data.tools.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
    $('hp-dept-demo').href='/orbit-objectives-review/team/#/azure/staff?staff='+data.staff+'&tab=operations'; $('hp-dept-demo').textContent=data.cta;
    $('hp-dept-guide').href='/orbit-objectives-review/guides/#'+data.id;
    animate($('hp-dept-detail'));
  }
  departmentButtons.forEach(button=>button.addEventListener('click',()=>setDepartment(button.dataset.hpDepartment)));

  // Retain the handover controls and share action after retiring the old media dialog.
  const prev=$('buyer-prev-step'),next=$('buyer-next-step'),count=$('buyer-step-count');
  function syncStep(i){if(prev)prev.disabled=i===0;if(next){next.disabled=i===steps.length-1;next.textContent=i===steps.length-1?'Complete':'Next step';}if(count)count.textContent='Step '+(i+1)+' of '+steps.length;}
  document.addEventListener('orbit:flow-step',e=>syncStep(e.detail));
  prev?.addEventListener('click',()=>{if(activeStep>0)setStep(activeStep-1,true);});
  next?.addEventListener('click',()=>{if(activeStep<steps.length-1)setStep(activeStep+1,true);});
  $('buyer-share')?.addEventListener('click',async()=>{const status=$('buyer-share-status'),url=new URL('/orbit-objectives-review/hospitality/',location.href).href;try{await navigator.clipboard.writeText(url);status.textContent='Hospitality link copied.';}catch{status.textContent='Share this link: '+url;}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFlow();});
  reduced.addEventListener('change',event=>{if(event.matches)stopFlow();});
  updateFlowControl();syncStep(0);
})();
