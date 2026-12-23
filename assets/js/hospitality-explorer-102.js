import './industry-explorer-102.js';
const launch=document.querySelector('[data-open-hotel-model]');
if(launch){
  const names={city:'Harbour City',azure:'Azure Bay',grand:'Grand Meridian'};
  const dialog=document.createElement('dialog');dialog.className='hp-explore-modal';dialog.setAttribute('aria-label','Explore the hotel model');
  const top=document.createElement('div');top.className='hp-explore-head';
  const title=document.createElement('strong');title.textContent='Explore the hotel';
  const close=document.createElement('button');close.className='hp-explore-close';close.type='button';close.textContent='Close';close.addEventListener('click',()=>dialog.close());
  top.append(title,close);const slot=document.createElement('div');dialog.append(top,slot);document.body.append(dialog);
  launch.addEventListener('click',()=>{
    const property=document.querySelector('[data-hp-property][aria-pressed=true]')?.dataset.hpProperty||'azure';
    title.textContent=names[property]+' · Interactive model';
    const model=document.createElement('orbit-industry-scene');model.setAttribute('industry','hospitality');model.setAttribute('property',property);model.setAttribute('poster','/orbit-objectives-review/website/assets/'+property+'.jpg');model.setAttribute('embedded-dialog','');slot.replaceChildren(model);dialog.showModal();
  });
  dialog.addEventListener('close',()=>{slot.replaceChildren();launch.focus();});
}
