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

  // The original concept film is decorative here; selecting a property shows its actual model.
  const heroVideo = $('hp-hero-video'), heroControl = $('hp-motion-toggle'), propertyImage = $('hp-property-image');
  let heroManuallyPaused = true, heroVisible = true, showingProperty = true;
  const properties = {
    city: { name:'Harbour City', type:'3-star city hotel · 80 sample rooms' },
    azure: { name:'Azure Bay', type:'4-star beach resort · 180 sample rooms' },
    grand: { name:'Grand Meridian', type:'5-star full-service hotel · 280 sample rooms' }
  };
  function updateHeroControl() {
    const paused = heroVideo.paused || showingProperty;
    heroControl.textContent = paused ? 'Play concept excerpt' : 'Pause concept excerpt';
    heroControl.setAttribute('aria-label', paused ? 'Play concept excerpt' : 'Pause concept excerpt');
    heroControl.setAttribute('aria-pressed', String(!paused));
  }
  function playHero() {
    showingProperty = false;
    propertyImage.hidden = true;
    heroVideo.hidden = false;
    $('hp-property-caption').textContent = 'Original concept film excerpt.';
    all('[data-hp-property]').forEach(b => b.setAttribute('aria-pressed','false'));
    heroVideo.play().then(updateHeroControl).catch(updateHeroControl);
  }
  if (heroVideo && heroControl) {
    if (reduced.matches) { heroVideo.autoplay = false; heroVideo.pause(); }
    heroControl.addEventListener('click', () => {
      if (heroVideo.paused || showingProperty) { heroManuallyPaused = false; playHero(); }
      else { heroManuallyPaused = true; heroVideo.pause(); }
      updateHeroControl();
    });
    heroVideo.addEventListener('play', updateHeroControl);
    heroVideo.addEventListener('pause', updateHeroControl);
    heroVideo.addEventListener('error', () => {
      heroVideo.hidden = true; propertyImage.hidden = false; showingProperty = true;
      $('hp-property-caption').textContent = 'Azure Bay · architectural concept model';
      heroControl.textContent = 'Play motion'; updateHeroControl();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      entries.forEach(entry => {
        heroVisible = entry.isIntersecting;
        if (!heroVisible) heroVideo.pause();
        else if (!heroManuallyPaused && !showingProperty && !reduced.matches) heroVideo.play().catch(()=>{});
      });
    }, {threshold:.15}).observe(heroVideo.closest('.hp-hotel-scene'));
    all('[data-hp-property]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.hpProperty, p = properties[id];
      if (!p) return;
      showingProperty = true; heroManuallyPaused = true; heroVideo.pause(); heroVideo.hidden = true;
      propertyImage.src = '/orbit-objectives-review/website/assets/'+id+'.jpg';
      propertyImage.alt = p.name+' architectural concept model';
      propertyImage.hidden = false;
      $('hp-property-caption').textContent = p.name+' · '+p.type;
      all('[data-hp-property]').forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      animate(propertyImage); updateHeroControl();
    }));
    updateHeroControl();
  }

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
    $('hp-dept-image').src=data.id==='commercial'?'/orbit-objectives-review/website/assets/team-sales.jpg':'/orbit-objectives-review/owner/media/help/staff-department-'+data.id+'.jpg'; $('hp-dept-image').alt=data.name+' department feature preview';
    $('hp-dept-number').textContent=String(index+1).padStart(2,'0')+' / 12';
    $('hp-dept-tools').replaceChildren(...data.tools.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
    $('hp-dept-demo').href='/orbit-objectives-review/team/#/azure/staff?staff='+data.staff+'&tab=operations'; $('hp-dept-demo').textContent=data.cta;
    $('hp-dept-guide').dataset.buyerGuide='staff-department-'+data.id;
    animate($('hp-dept-detail'));
  }
  departmentButtons.forEach(button=>button.addEventListener('click',()=>setDepartment(button.dataset.hpDepartment)));

  // Stop background activity while a film is open or the page is hidden.
  document.addEventListener('click',event=>{if(event.target.closest('[data-film-src]')){heroVideo.pause();stopFlow();}});
  document.addEventListener('orbit:pause-media',()=>{heroVideo.pause();stopFlow();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){heroVideo.pause();stopFlow();}else if(heroVisible&&!heroManuallyPaused&&!showingProperty&&!reduced.matches)heroVideo.play().catch(()=>{});});
  reduced.addEventListener('change',event=>{if(event.matches){heroManuallyPaused=true;heroVideo.pause();stopFlow();}updateHeroControl();});
  updateFlowControl();
})();
