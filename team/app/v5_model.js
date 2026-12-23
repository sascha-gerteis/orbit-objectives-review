/* ORBIT 5 — one model mount per live container, with a useful no-WebGL view. */
(function () {
  'use strict';
  const A=window.Orbit,e=A.e,t=A.t,H=A.actionHandlers;
  const state={webgl2:null,probeCount:0,mountCount:0,current:null},mounts=new WeakMap();
  const common={
    lobby:['Arrival & reception','ต้อนรับและการเข้าพัก','bed','reservations','',{}],
    rooms:['Guest rooms','ห้องพัก','bed','departments','rooms',{tab:'rooms'}],
    restaurant:['Dining & outlets','อาหารและห้องอาหาร','food','departments','food',{tab:'today'}],
    engineering:['Plant & maintenance','ระบบอาคารและซ่อมบำรุง','wrench','departments','engineering',{}],
    kitchen:['Kitchen & service','ครัวและบริการ','food','departments','food',{}],
    pool:['Pool & grounds','สระน้ำและพื้นที่ภายนอก','water','departments','engineering',{}],
    events:['Events & meetings','อีเวนต์และการประชุม','calendar','departments','guest',{tab:'events'}],
    spa:['Spa & guest services','สปาและบริการแขก','smile','departments','guest',{}]
  };
  const zones={city:['lobby','rooms','restaurant','engineering','kitchen'],azure:['lobby','rooms','pool','restaurant','events','engineering'],grand:['lobby','rooms','pool','spa','events','restaurant','engineering']};
  function canUseWebGL2(){
    if(state.webgl2!==null)return state.webgl2;
    state.probeCount++;state.webgl2=false;
    let gl;
    try{const canvas=document.createElement('canvas');gl=canvas.getContext('webgl2',{alpha:false,antialias:false,failIfMajorPerformanceCaveat:true});state.webgl2=!!gl;}catch(_){state.webgl2=false;}
    try{gl?.getExtension('WEBGL_lose_context')?.loseContext();}catch(_){}
    return state.webgl2;
  }
  function posterHTML(propertyId){
    const p=A.prop(propertyId);if(!p)return '';
    const src=A.assetSrc('model-'+propertyId)||'models/posters/'+propertyId+'.jpg';
    return `<div class="v5-model-static-view"><figure><img src="${e(src)}" alt="${e(t(p.name,p.nameTh))} ${t('architectural model','แบบจำลองสถาปัตยกรรม')}" decoding="async"><figcaption><strong>${e(t(p.name,p.nameTh))}</strong><span>${A.n(p.roomCount)} ${t('rooms','ห้อง')}</span></figcaption></figure><nav class="v5-model-areas" aria-label="${t('Explore property areas','สำรวจพื้นที่โรงแรม')}">${(zones[propertyId]||[]).map(id=>{const row=common[id];return `<button data-action="v5-model-area" data-property="${e(propertyId)}" data-id="${id}">${A.icon(row[2])}<span>${e(t(row[0],row[1]))}</span>${A.icon('chevron')}</button>`}).join('')}</nav><p class="v5-model-mode-note">${t('Model preview · explore an area above. Interactive 3D is unavailable in this browser.','ภาพแบบจำลอง · เลือกพื้นที่ด้านบน เบราว์เซอร์นี้ไม่รองรับการหมุนแบบจำลอง 3D')}</p></div>`;
  }
  A.v5ModelFallbackHTML=posterHTML;
  A.v5ModelStatus=()=>({webgl2:state.webgl2,probeCount:state.probeCount,mountCount:state.mountCount,mode:state.current?.mode||'none',propertyId:state.current?.propertyId||null});
  function disposeViewer(handle){
    clearTimeout(handle.readyTimer);handle.readyTimer=null;
    if(!handle.viewer)return;
    const viewer=handle.viewer;handle.viewer=null;handle.disposing=true;
    try{viewer.destroy?.();}catch(_){}finally{handle.disposing=false;}
  }
  function showPoster(handle){
    if(handle.destroyed||mounts.get(handle.container)!==handle)return;
    disposeViewer(handle);handle.mode='poster';
    const el=handle.container;el.dataset.modelMode='poster';el.classList.remove('v5-model-loading');el.classList.add('v5-model-static');el.innerHTML=posterHTML(handle.propertyId);
  }
  function reveal(handle){
    if(handle.destroyed||mounts.get(handle.container)!==handle||handle.mode!=='webgl')return;
    clearTimeout(handle.readyTimer);handle.readyTimer=null;handle.container.classList.remove('v5-model-loading');
    const poster=handle.container.querySelector('.model-fallback');if(poster)poster.hidden=true;
  }
  A.v5MountModel=el=>{
    if(!el||!A.prop(el.dataset.property))return null;
    const propertyId=el.dataset.property,existing=mounts.get(el);
    if(existing&&!existing.destroyed&&existing.propertyId===propertyId){A.ui.model=existing;return existing;}
    existing?.destroy();if(state.current&&!state.current.destroyed)state.current.destroy();
    const handle={container:el,propertyId,viewer:null,mode:'mounting',destroyed:false,disposing:false,readyTimer:null,
      destroy(){if(this.destroyed)return;this.destroyed=true;disposeViewer(this);mounts.delete(this.container);if(state.current===this)state.current=null;if(A.ui.model===this)A.ui.model=null;},
      getInfo(){return this.viewer?.getInfo?.()||{propertyId:this.propertyId,renderer:this.mode};},
      setView(...args){return this.viewer?.setView?.(...args);},setLayer(...args){return this.viewer?.setLayer?.(...args);},setRooms(...args){return this.viewer?.setRooms?.(...args);}
    };
    // Register before DOM writes or renderer construction so re-entrant hydration is harmless.
    mounts.set(el,handle);state.current=handle;A.ui.model=handle;
    el.closest?.('.v5-card,.release-explorer')?.classList.add('v5-model-card');
    if(!window.OrbitModels?.mount||!canUseWebGL2()){showPoster(handle);return handle;}
    el.classList.remove('v5-model-static');el.classList.add('v5-model-loading');el.dataset.modelMode='loading';
    let fallbackRequested=false;
    try{
      state.mountCount++;
      handle.viewer=window.OrbitModels.mount(el,propertyId,{interactive:true,autoRotate:false,uiLabel:false,details:false,variantControl:false,rooms:A.scoped('rooms',propertyId),
        onFallback:()=>{fallbackRequested=true;},
        onContextLost:()=>{if(!handle.destroyed&&!handle.disposing){state.webgl2=false;showPoster(handle);}},
        onRoomSelect:(roomId,selection)=>{if(handle.destroyed)return;const id=typeof roomId==='object'?roomId.number||roomId.id:roomId;const room=A.scoped('rooms',propertyId).find(x=>x.id===id||String(x.number)===String(id));if(room)A.openRecord('rooms',room.id);else A.toast(t('Room details are unavailable.','ไม่พบรายละเอียดห้อง'),'error');},
        onHotspot:zone=>{if(!handle.destroyed)A.modelHotspot(zone);}
      });
      if(fallbackRequested||handle.viewer.mode!=='webgl'){state.webgl2=false;showPoster(handle);return handle;}
      handle.mode='webgl';el.dataset.modelMode='webgl';
      handle.ready=Promise.resolve(handle.viewer.ready).then(()=>reveal(handle),()=>{state.webgl2=false;showPoster(handle);});
      // Keep the poster visible while the first frame is pending. Never leave a blank canvas.
      handle.readyTimer=setTimeout(()=>{if(handle.mode==='webgl'&&el.classList.contains('v5-model-loading')){state.webgl2=false;showPoster(handle);}},5000);
      return handle;
    }catch(_){state.webgl2=false;showPoster(handle);return handle;}
  };
  H['v5-model-area']=node=>{const propertyId=node.dataset.property,id=node.dataset.id;if(!A.prop(propertyId)||(zones[propertyId]||[]).indexOf(id)<0)return true;const row=common[id];A.navigate(propertyId,row[3],row[4],{...row[5]});return true;};
  H['release-explore']=()=>{
    const r=A.ui.route,next={...r.q},opening=next.explore!=='1',scrollY=window.scrollY||0;
    if(opening)next.explore='1';else delete next.explore;
    A.ui.scroll.set(A.routeKey({scope:r.scope,page:'home',sub:'',q:next}),scrollY);
    A.navigate(r.scope,'home','',next,{replace:true,restore:true});
    requestAnimationFrame(()=>{if(opening){const el=document.getElementById('property-model'),card=el?.closest('.v5-card,.release-explorer')||el;card?.classList.add('v5-model-card');card?.scrollIntoView({block:'start',behavior:'auto'});}else window.scrollTo(0,scrollY);});
    return true;
  };
})();
