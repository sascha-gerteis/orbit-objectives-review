import * as THREE from '../../owner/models/vendor/three.module.min.js';
import { OrbitControls } from '../../owner/models/vendor/OrbitControls.js';
import { RoomEnvironment } from '../../owner/models/vendor/RoomEnvironment.js';
import { CanvasGeometryRenderer } from './architecture-canvas-102.js';
import { buildIndustryModel } from './industry-models-102.js';

const style = `
:host{display:block;min-width:0;--ink:#103c34;--line:#dce4dd;--accent:#d5ea8a;font-family:inherit;color:var(--ink)}
*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,canvas:focus-visible{outline:3px solid #287c66;outline-offset:3px}button:disabled{opacity:.45;cursor:default}button{touch-action:manipulation}svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}
.viewer{overflow:hidden;border:1px solid var(--line);border-radius:22px;background:#fff;box-shadow:0 18px 50px #0b302b0b;min-width:0}.topline{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 22px;border-bottom:1px solid var(--line);background:#fbfcfa}.topline strong{font-size:15px;font-weight:650;letter-spacing:.01em}.topline span{font-size:13px;color:#667b70}.stage{height:clamp(400px,48vw,610px);position:relative;overflow:hidden;background:#e7eae2;isolation:isolate}.stage canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}.stage canvas:active{cursor:grabbing}.stage img{width:100%;height:100%;object-fit:cover;display:block}.loading{position:absolute;inset:0;display:grid;place-items:center;background:#e8ece4b0;z-index:4}.loading span{font-size:15px;background:#ffffffef;border:1px solid #d6dfd6;border-radius:30px;padding:12px 20px}.loading[hidden],img[hidden],.marker[hidden],.detail[hidden]{display:none!important}.view-controls{position:absolute;top:16px;right:16px;display:flex;gap:7px;z-index:3}.view-controls button{display:flex;align-items:center;justify-content:center;min-width:42px;height:42px;border:1px solid #cfd9cf;background:#ffffffef;border-radius:11px;box-shadow:0 3px 10px #173b2510}.view-controls [data-action=expand]{width:auto;padding:0 12px;gap:7px}.expand-label{font-size:13px;font-weight:550}.view-controls button:hover{background:#fff;border-color:#688c78}.hint{position:absolute;top:16px;bottom:auto;left:16px;transform:none;margin:0;padding:8px 13px;border-radius:99px;background:#ffffffec;color:#4d6559;font-size:13px;white-space:nowrap;box-shadow:0 2px 10px #173b2510;pointer-events:none}.marker{position:absolute;z-index:2;transform:translate(-50%,-50%);border:2px solid #fff;border-radius:50%;width:34px;height:34px;padding:0;background:#133d34;color:#fff;box-shadow:0 3px 12px #133d3440;font-size:13px;font-weight:700;transition:background .16s,box-shadow .16s}.marker:hover,.marker[aria-pressed=true]{background:var(--accent);color:#173b2e;box-shadow:0 0 0 5px #f5ffe477,0 4px 12px #133d3440}.marker::after{content:attr(data-title);position:absolute;left:50%;bottom:calc(100% + 9px);transform:translateX(-50%);background:#133d34;color:#fff;font-size:13px;font-weight:500;padding:7px 10px;border-radius:7px;white-space:nowrap;opacity:0;pointer-events:none}.marker:hover::after,.marker:focus-visible::after{opacity:1}.toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:#fcfdfb}.toolset{display:flex;flex-wrap:wrap;gap:7px}.tool{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;min-height:39px;border-radius:8px;padding:7px 12px;background:transparent;font-size:14px;font-weight:550}.tool:hover{background:#edf3e9}.tool[aria-pressed=true]{background:#e4eddb;border-color:#d2dfc7}.mode{display:flex;border:1px solid #d8e2d6;padding:3px;border-radius:11px}.mode .tool{min-height:32px;padding:5px 12px}.areas{padding:19px 21px 20px}.areas-title{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:11px}.areas-title strong{font-size:15px}.areas-title span{font-size:13px;color:#6d7c72}.area-list{display:flex;gap:8px;flex-wrap:wrap}.area{display:flex;align-items:center;gap:8px;border-radius:30px;border:1px solid #d9e3d7;padding:9px 13px;background:#fff;font-size:14px;min-height:42px}.area em{font-style:normal;background:#edf2e8;border-radius:50%;font-size:12px;font-weight:700;display:grid;place-items:center;width:23px;height:23px}.area:hover{border-color:#7c9c82;background:#f5f8ef}.area[aria-pressed=true]{background:#e9f2da;border-color:#9db87c}.area[aria-pressed=true] em{background:#163e30;color:#fff}.detail{display:grid;grid-template-columns:1.45fr .75fr 1fr;gap:22px;padding:20px 23px;border-top:1px solid #dce6d5;background:#f3f7ec}.detail h3{font-size:18px;line-height:1.3;margin:0 0 7px;font-weight:650}.detail p{font-size:15px;line-height:1.65;margin:0;color:#4d6557}.detail small{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.09em;font-weight:650;color:#70836c;margin:0 0 7px}.detail strong{font-size:15px;font-weight:550;line-height:1.5}.sr-only{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}.expanded{width:100%;max-width:100%;height:100dvh;max-height:none;margin:0;padding:0;border:0;background:#e7eae2;color:#103c34}.expanded::backdrop{background:#0d2c28bd}.expanded .viewer{height:100%;display:flex;flex-direction:column;border-radius:0;border:0;box-shadow:none}.expanded .stage{height:auto;min-height:200px;flex:1}.expanded .topline{padding:12px 22px}.expanded .areas{padding:12px 22px}.expanded .detail{padding:14px 22px}.expanded .hint{top:16px;bottom:auto}.expanded .areas-title{display:none}.expanded .toolbar{padding-block:8px}
@media(max-width:640px){.viewer{border-radius:17px}.topline{padding:13px 15px}.topline strong{font-size:14px}.topline span{font-size:12px}.stage{height:330px}.view-controls{top:11px;right:11px;gap:5px}.view-controls button{width:39px;height:39px;min-width:39px;border-radius:9px}.expand-label{display:none}.view-controls [data-action=expand]{padding:0;width:39px}.expanded .hint{top:auto;bottom:12px}.hint{font-size:11px;top:auto;bottom:12px;left:50%;transform:translateX(-50%);padding:7px 10px}.toolbar{padding:9px 11px;gap:6px;flex-wrap:wrap}.tool{font-size:14px;padding:7px 9px;min-height:38px}.mode .tool{padding:5px 10px}.areas{padding:16px 14px}.areas-title strong{font-size:14px}.areas-title span{font-size:12px}.area{font-size:14px;padding:8px 10px;min-height:42px}.area-list{gap:7px}.detail{grid-template-columns:1fr 1fr;gap:14px;padding:17px 15px}.detail>div:first-child{grid-column:1/-1}.detail h3{font-size:18px}.detail p,.detail strong{font-size:14px}.marker{height:30px;width:30px;font-size:12px}.expanded .topline{padding:10px 14px}.expanded .areas{padding:10px 12px}.expanded .area{min-height:36px;padding:5px 9px}.expanded .detail{padding:10px 14px;gap:8px}.expanded .detail p{line-height:1.45}.expanded .stage{min-height:180px}.expanded .toolbar{padding:6px 10px}.expanded .area-list{gap:5px}}
:host([render-only]) .topline,:host([render-only]) .toolbar,:host([render-only]) .areas,:host([render-only]) .detail,:host([render-only]) .view-controls,:host([render-only]) .hint,:host([render-only]) .marker{display:none!important}:host([render-only]) .viewer{border:0;border-radius:0;box-shadow:none}:host([render-only]) .stage{height:100vh}:host([embedded-dialog]) [data-action=expand]{display:none}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
`;

const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const icons = {
  plus:icon('<path d="M12 5v14M5 12h14"/>'), minus:icon('<path d="M5 12h14"/>'),
  expand:icon('<path d="M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6"/>'),
  close:icon('<path d="m6 6 12 12M6 18 18 6"/>'),
  orbit:icon('<ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="7"/>'),
  move:icon('<path d="M8 5h8M8 19h8M5 8v8M19 8v8"/><rect x="9" y="9" width="6" height="6" rx="1"/>'),
  reset:icon('<path d="M4 10V4h6M4 6a9 9 0 1 1-1 9"/>'),
  top:icon('<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 18l9 5 9-5"/>')
};
const names={restaurant:'Restaurant',retail:'Retail',manufacturing:'Manufacturing','real-estate':'Real estate',government:'Government',attractions:'Theme parks',hospitality:'Hospitality'};
const v3 = a => new THREE.Vector3(...a);
const clamp=THREE.MathUtils.clamp;

export class OrbitIndustryScene extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this.ready=new Promise(resolve=>this.resolveReady=resolve);this.selected=null;this.frame=0;this.isExpanded=false;this.destroyed=false;}
  connectedCallback(){
    if(this.initialized)return;this.initialized=true;this.slug=this.getAttribute('industry')||'retail';
    this.shadowRoot.innerHTML=`<style>${style}</style><div class="viewer"><div class="topline"><strong>${names[this.slug]||'Industry'} · Explore the space</strong><span>${this.slug==='hospitality'?'Illustrative concept':this.slug==='attractions'?'Fictional park':'Coming soon'}</span></div><div class="stage"><img class="poster" alt="${names[this.slug]||'Industry'} architectural concept"/><canvas tabindex="0" role="img" aria-label="Interactive ${names[this.slug]||'industry'} model. Drag to rotate, right-drag to pan, scroll or pinch to zoom. Arrow keys rotate; plus or minus zoom; R resets; T shows the top view."></canvas><div class="loading"><span>Preparing the model…</span></div><div class="view-controls"><button data-action="zoom-in" aria-label="Zoom in" title="Zoom in">${icons.plus}</button><button data-action="zoom-out" aria-label="Zoom out" title="Zoom out">${icons.minus}</button><button data-action="expand" aria-label="Expand view" title="Expand view">${icons.expand}<span class="expand-label">Expand</span></button></div><p class="hint">Drag to rotate · Scroll to zoom · Right-drag to move</p></div><div class="toolbar"><div class="mode" role="group" aria-label="Drag mode"><button class="tool" data-action="rotate" aria-pressed="true">${icons.orbit}Rotate</button><button class="tool" data-action="pan" aria-pressed="false">${icons.move}Pan</button></div><div class="toolset"><button class="tool" data-action="top">${icons.top}Top view</button><button class="tool" data-action="reset">${icons.reset}Reset view</button></div></div><div class="areas"><div class="areas-title"><strong>Select an area</strong><span>See the team and the next action</span></div><div class="area-list" role="group" aria-label="Areas in the model"></div></div><div class="detail" hidden><div><h3></h3><p></p></div><div><small>Responsible team</small><strong class="team"></strong></div><div><small>What happens here</small><strong class="action"></strong></div></div><p class="sr-only status" aria-live="polite"></p></div><dialog class="expanded" aria-label="Expanded interactive model"></dialog>`;
    this.$=s=>this.shadowRoot.querySelector(s);this.viewer=this.$('.viewer');this.stage=this.$('.stage');this.canvas=this.$('canvas');this.poster=this.$('.poster');
    if(this.getAttribute('poster'))this.poster.src=this.getAttribute('poster');else this.poster.hidden=true;
    this.poster.addEventListener('error',()=>{this.poster.hidden=true;});
    this.dialog=this.$('dialog');this.dialog.addEventListener('close',()=>this.closeExpanded());
    this.shadowRoot.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>this.action(b.dataset.action)));
    this.canvas.addEventListener('keydown',e=>this.key(e));
    this.canvas.addEventListener('contextmenu',e=>e.preventDefault());
    if(matchMedia('(pointer:coarse)').matches)this.$('.hint').textContent='Drag to rotate · Pinch to zoom · Choose Pan to move';
    this.load();
  }
  async load(){
    try{
      if(this.slug==='hospitality'){
        const {buildProperty}=await import('../../owner/models/architecture.js');
        const built=buildProperty(this.getAttribute('property')||'azure'),meta=built.meta;
        const roles={lobby:['Front office','Review arrivals and coordinate guest requests.'],rooms:['Housekeeping & front office','Check room status and the next arrival.'],pool:['Leisure & engineering','Follow cleaning, safety and maintenance checks.'],restaurant:['Food & beverage','Coordinate service, stock and daily tasks.'],events:['Guest services & events','Plan bookings and prepare the event team.'],engineering:['Engineering','Track preventive work and reported faults.'],spa:['Guest services','Coordinate bookings and facility checks.'],service:['Purchasing & stores','Coordinate deliveries and service access.']};
        this.model={group:built.K.root,kit:built.K,hotspots:meta.hotspots.map(h=>({...h,point:h.position,team:(roles[h.id]||['Hotel operations'])[0],action:(roles[h.id]||['','Coordinate the work in this area.'])[1]})),camera:{position:v3(meta.center).add(new THREE.Vector3().setFromSphericalCoords(meta.camera.distance,meta.camera.polar,meta.camera.azimuth)).toArray(),target:meta.center}};
      }else this.model=buildIndustryModel(THREE,this.slug);
      this.scene=new THREE.Scene();this.scene.background=new THREE.Color(this.slug==='attractions'?'#dfe8e4':'#e7eae2');this.scene.add(this.model.group);
      this.camera=new THREE.PerspectiveCamera(33,1,.25,1400);
      this.buildFrame();
      this.mode='webgl';
      try{
        const context=this.canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
        if(!context)throw new Error('Using the interactive geometry renderer');
        this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,context,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
        this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
        this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=this.slug==='attractions'?.74:1.04;
        this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
        this.lightScene();
      }catch(error){
        this.mode='canvas';const original=this.canvas,newCanvas=document.createElement('canvas');
        for(const a of original.attributes)newCanvas.setAttribute(a.name,a.value);
        original.replaceWith(newCanvas);this.canvas=newCanvas;
        this.canvas.addEventListener('keydown',e=>this.key(e));this.canvas.addEventListener('contextmenu',e=>e.preventDefault());
        this.renderer=new CanvasGeometryRenderer(this.canvas,this.model.kit||{records:this.model.records||[]});this.renderer.setPixelRatio(1);
      }
      this.controls=new OrbitControls(this.camera,this.canvas);
      Object.assign(this.controls,{enableDamping:false,rotateSpeed:.65,panSpeed:.65,zoomSpeed:.75,minPolarAngle:.08,maxPolarAngle:Math.PI/2-.035,minDistance:this.size*.15,maxDistance:this.size*6,autoRotate:false});
      this.controls.addEventListener('change',()=>this.requestRender());
      this.controls.addEventListener('start',()=>{this.transition=null;this.stage.classList.add('interacting');});
      this.controls.addEventListener('end',()=>this.stage.classList.remove('interacting'));
      this.makeAreas();this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.stage);
      this.resize();this.resetView(false);this.render();
      this.loaded=true;this.dataset.modelReady='true';this.dataset.renderer=this.mode;this.$('.loading').hidden=true;this.poster.hidden=true;this.resolveReady(true);
      this.dispatchEvent(new CustomEvent('orbit:scene-ready',{bubbles:true,detail:{industry:this.slug,renderer:this.mode,areas:this.model.hotspots.length}}));
    }catch(error){
      console.error('ORBIT scene could not load:',error);this.$('.loading span').textContent='The model could not open. The illustrated guide is below.';this.$('.loading').style.background='transparent';this.canvas.hidden=true;this.$('.toolbar').hidden=true;this.$('.view-controls').hidden=true;this.$('.hint').hidden=true;this.$('.areas').hidden=true;this.resolveReady(false);this.dataset.modelReady='error';
    }
  }
  buildFrame(){
    this.framePoints=[];const records=this.model.kit?.records||this.model.records;
    if(records?.length){for(const r of records){if(r.excludeFromFrame)continue;const g=r.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])this.framePoints.push(new THREE.Vector3(x,y,z).applyMatrix4(r.matrix));}}
    else{const box=new THREE.Box3().setFromObject(this.model.group);for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])this.framePoints.push(new THREE.Vector3(x,y,z));}
    this.bounds=new THREE.Box3().setFromPoints(this.framePoints);this.center=this.bounds.getCenter(new THREE.Vector3());this.size=this.bounds.getSize(new THREE.Vector3()).length();
    const c=this.model.camera;this.initialTarget=c?.target?v3(c.target):this.center.clone();this.initialDirection=c?.position?v3(c.position).sub(this.initialTarget).normalize():new THREE.Vector3(.7,.62,1).normalize();
  }
  lightScene(){
    this.scene.add(new THREE.HemisphereLight(0xe7eff0,0xb5a98c,2.1));
    const sun=new THREE.DirectionalLight(0xfff4df,3.15);sun.position.set(-70,105,85);sun.castShadow=true;const s=this.size*.65;
    Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:400});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.045;sun.shadow.radius=3;this.scene.add(sun);
    const fill=new THREE.DirectionalLight(0xbacfd7,.5);fill.position.set(60,40,-70);this.scene.add(fill);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(this.size*12,this.size*12),new THREE.MeshStandardMaterial({color:this.slug==='attractions'?'#a9b893':'#e7eae2',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=this.bounds.min.y-.03;ground.receiveShadow=true;this.scene.add(ground);this.ground=ground;
    try{const pmrem=new THREE.PMREMGenerator(this.renderer),room=new RoomEnvironment();this.env=pmrem.fromScene(room,.04);this.scene.environment=this.env.texture;room.dispose();pmrem.dispose();}catch{}
  }
  makeAreas(){
    this.areaButtons=[];this.markers=[];const list=this.$('.area-list');
    this.model.hotspots.forEach((spot,i)=>{
      const b=document.createElement('button');b.className='area';b.type='button';b.setAttribute('aria-pressed','false');const n=document.createElement('em');n.textContent=i+1;const t=document.createElement('span');t.textContent=spot.title;b.append(n,t);b.addEventListener('click',()=>this.focusArea(spot.id));list.append(b);this.areaButtons.push({id:spot.id,button:b});
      const m=document.createElement('button');m.className='marker';m.type='button';m.textContent=i+1;m.dataset.title=spot.title;m.setAttribute('aria-label',`Explore ${spot.title}`);m.setAttribute('aria-pressed','false');m.addEventListener('click',()=>this.focusArea(spot.id));this.stage.append(m);this.markers.push({id:spot.id,button:m,point:v3(spot.point||spot.position)});
    });
  }
  fit(direction=this.initialDirection){
    let distance=this.size*1.6,target=this.center.clone();const cam=this.camera.clone(),p=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3();
    const padX=this.width<600?.86:.9,padY=this.width<600?.74:.8;
    for(let i=0;i<7;i++){
      cam.position.copy(target).addScaledVector(direction,distance);cam.lookAt(target);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
      for(const v of this.framePoints){p.copy(v).project(cam);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
      const hh=distance*Math.tan(cam.fov*Math.PI/360),hw=hh*cam.aspect;right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);target.addScaledVector(right,(x0+x1)*.5*hw).addScaledVector(up,(y0+y1)*.5*hh);distance*=clamp(Math.max((x1-x0)/(padX*2),(y1-y0)/(padY*2)),.65,2.5);
    }
    return {target,position:target.clone().addScaledVector(direction,distance*1.02),distance};
  }
  resetView(animate=true){if(!this.controls)return;this.selected=null;this.dataset.view='overview';this.$('.detail').hidden=true;this.updateSelection();const view=this.fit();this.homeDistance=view.distance;this.moveCamera(view.position,view.target,animate);this.status('Overview. Drag the model or choose an area.');}
  async focusArea(id){if(!this.loaded){if(!await this.ready)return;}const spot=this.model.hotspots.find(x=>x.id===id);if(!spot)return;
    this.selected=id;this.dataset.view=id;this.updateSelection();const target=v3(spot.camera?.target||spot.point||spot.position);const direction=spot.camera?.direction?v3(spot.camera.direction).normalize():this.camera.position.clone().sub(this.controls.target).normalize();const sph=new THREE.Spherical().setFromVector3(direction);sph.phi=clamp(sph.phi,.45,1.15);direction.setFromSpherical(sph);
    const distance=spot.camera?.distance||Math.max(this.size*.42,this.homeDistance*.58);const position=spot.camera?.position?v3(spot.camera.position):target.clone().addScaledVector(direction,distance);this.moveCamera(position,target,true);
    this.$('.detail h3').textContent=spot.title;this.$('.detail p').textContent=spot.description||'';this.$('.detail .team').textContent=spot.team||'The responsible team';this.$('.detail .action').textContent=spot.action||'Follow the workflow below.';this.$('.detail').hidden=false;this.status(spot.title+'. '+(spot.description||''));
    this.dispatchEvent(new CustomEvent('orbit:area-change',{bubbles:true,detail:{industry:this.slug,id}}));
  }
  updateSelection(){for(const a of [...this.areaButtons,...this.markers])a.button.setAttribute('aria-pressed',String(a.id===this.selected));}
  moveCamera(position,target,animate=true){
    this.transition=animate&&this.mode==='webgl'&&!matchMedia('(prefers-reduced-motion:reduce)').matches?{start:performance.now(),duration:520,from:this.camera.position.clone(),to:position,targetFrom:this.controls.target.clone(),targetTo:target}:null;
    if(!this.transition){this.camera.position.copy(position);this.controls.target.copy(target);this.controls.update();}this.requestRender();
  }
  action(name){
    if(name==='expand'){this.expand();return;}if(!this.controls)return;
    if(name==='reset')this.resetView();
    if(name==='top'){this.dataset.view='top';const direction=new THREE.Vector3(.001,1,.01).normalize(),view=this.fit(direction);this.moveCamera(view.position,view.target);this.status('Top view.');}
    if(name==='zoom-in'||name==='zoom-out'){this.transition=null;const delta=this.camera.position.clone().sub(this.controls.target);delta.setLength(clamp(delta.length()*(name==='zoom-in'?.8:1.25),this.controls.minDistance,this.controls.maxDistance));this.camera.position.copy(this.controls.target).add(delta);this.controls.update();this.requestRender();}
    if(name==='pan'||name==='rotate'){this.controls.mouseButtons.LEFT=name==='pan'?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;this.controls.touches.ONE=name==='pan'?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;this.$('[data-action=pan]').setAttribute('aria-pressed',String(name==='pan'));this.$('[data-action=rotate]').setAttribute('aria-pressed',String(name==='rotate'));this.$('.hint').textContent=name==='pan'?'Drag to move · Pinch or scroll to zoom':matchMedia('(pointer:coarse)').matches?'Drag to rotate · Pinch to zoom · Choose Pan to move':'Drag to rotate · Scroll to zoom · Right-drag to move';this.status(name==='pan'?'Pan mode. Drag to move the scene.':'Rotate mode. Drag to look around.');}
  }
  key(e){if(!this.controls)return;const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown','+','=','-','r','t'].includes(k))e.preventDefault();else return;
    if(k==='r')return this.resetView();if(k==='t')return this.action('top');if(['+','=','-'].includes(k))return this.action(k==='-'?'zoom-out':'zoom-in');
    this.transition=null;const sph=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));if(k==='arrowleft')sph.theta-=.15;if(k==='arrowright')sph.theta+=.15;if(k==='arrowup')sph.phi-=.12;if(k==='arrowdown')sph.phi+=.12;sph.phi=clamp(sph.phi,this.controls.minPolarAngle,this.controls.maxPolarAngle);this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(sph));this.controls.update();this.requestRender();
  }
  expand(){
    if(this.isExpanded){this.dialog.close();return;}this.isExpanded=true;this.beforeExpand={position:this.camera?.position.clone(),target:this.controls?.target.clone()};this.dialog.append(this.viewer);this.dialog.showModal();this.$('[data-action=expand]').innerHTML=icons.close+'<span class="expand-label">Close</span>';this.$('[data-action=expand]').setAttribute('aria-label','Close expanded view');this.$('[data-action=expand]').title='Close expanded view';this.$('[data-action=expand]').focus();this.resize();this.dataset.expanded='true';
  }
  closeExpanded(){if(!this.isExpanded)return;this.isExpanded=false;this.shadowRoot.insertBefore(this.viewer,this.dialog);this.$('[data-action=expand]').innerHTML=icons.expand+'<span class="expand-label">Expand</span>';this.$('[data-action=expand]').setAttribute('aria-label','Expand view');this.$('[data-action=expand]').title='Expand view';this.dataset.expanded='false';this.resize();this.$('[data-action=expand]').focus();}
  resize(){
    if(!this.renderer)return;const r=this.stage.getBoundingClientRect();if(r.width<2||r.height<2)return;
    const changed=Math.abs((this.width||r.width)-r.width)>30;
    // Keep horizontal framing when the details panel changes the canvas height.
    // Otherwise a selected area visibly shrinks on a tall phone screen.
    if(this.width&&this.height){const horizontal=Math.tan(this.camera.fov*Math.PI/360)*this.width/this.height;this.camera.fov=clamp(Math.atan(horizontal*r.height/r.width)*360/Math.PI,12,115);}
    this.width=r.width;this.height=r.height;this.renderer.setSize(r.width,r.height,false);this.camera.aspect=r.width/r.height;this.camera.updateProjectionMatrix();
    if(changed&&!this.selected)this.resetView(false);if(this.loaded)this.render();this.requestRender();
  }
  status(s){this.$('.status').textContent=s;}
  requestRender(){if(this.destroyed||this.frame)return;this.frame=requestAnimationFrame(t=>{this.frame=0;if(this.transition){const x=clamp((t-this.transition.start)/this.transition.duration,0,1),e=1-Math.pow(1-x,3);this.camera.position.lerpVectors(this.transition.from,this.transition.to,e);this.controls.target.lerpVectors(this.transition.targetFrom,this.transition.targetTo,e);this.controls.update();if(x===1)this.transition=null;else this.requestRender();}this.render();});}
  render(){if(!this.renderer)return;this.camera.lookAt(this.controls?.target||this.center);this.camera.updateMatrixWorld(true);this.renderer.render(this.scene,this.camera);for(const m of this.markers||[]){const p=m.point.clone().project(this.camera);m.button.hidden=p.z>1||p.z<-1||Math.abs(p.x)>.96||Math.abs(p.y)>.9;if(!m.button.hidden){m.button.style.left=((p.x*.5+.5)*this.width)+'px';m.button.style.top=((.5-p.y*.5)*this.height)+'px';}}}
  disconnectedCallback(){if(this.dialog?.open)this.dialog.close();this.destroyed=true;cancelAnimationFrame(this.frame);this.resizeObserver?.disconnect();this.controls?.dispose();this.renderer?.dispose();this.env?.dispose();this.model?.kit?.dispose();}
}
if(!customElements.get('orbit-industry-scene'))customElements.define('orbit-industry-scene',OrbitIndustryScene);
