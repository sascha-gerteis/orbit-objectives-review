import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { GLTFExporter } from './vendor/GLTFExporter.js';
import { buildProperty, normalizeProperty } from './architecture.js';
import { buildOriginalAzure } from './legacy.js';
import CSS from './viewer.css';

const V3=THREE.Vector3, PI=Math.PI;
const ICONS={
  reset:'<path d="M4 8a7 7 0 1 1-1 5M4 3v5H0"/>',
  plus:'<path d="M9 3v12M3 9h12"/>',minus:'<path d="M3 9h12"/>',
  plan:'<path d="m9 2 7 4-7 4-7-4 7-4Zm-7 8 7 4 7-4M2 14l7 4 7-4"/>',
  spin:'<path d="M3 7a6 6 0 0 1 11-3l2 3M16 2v5h-5M15 12A6 6 0 0 1 4 15l-2-3M2 17v-5h5"/>',
  markers:'<circle cx="9" cy="8" r="2"/><path d="M14 8c0 4-5 8-5 8S4 12 4 8a5 5 0 1 1 10 0Z"/>',
  variant:'<path d="M3 6V2h12v12h-4M1 7h9v10H1V7Zm3 3h3M4 13h3M7 3v3M11 3v7"/>',
};

function element(tag,cls,parent,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;if(parent)parent.appendChild(e);return e;}
function button(parent,icon,label,fn){const b=element('button','',parent);b.type='button';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=`<svg viewBox="-1 0 20 20" aria-hidden="true">${ICONS[icon]||''}</svg>`;b.addEventListener('click',fn);return b;}
function injectStyle(){if(document.getElementById('orbit-model-style'))return;const s=element('style','',document.head);s.id='orbit-model-style';s.textContent=CSS;}
function downloadBlob(blob,filename){const a=element('a','',document.body),url=URL.createObjectURL(blob);a.href=url;a.download=filename;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function ease(t){return 1-Math.pow(1-t,3);}

class CanvasGeometryRenderer {
  constructor(canvas,kit){this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.kit=kit;this.width=1;this.height=1;this.pixelRatio=1;this.type='canvas2d';this.textureCache=new WeakMap();}
  setPixelRatio(p){this.pixelRatio=p;}
  setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w*this.pixelRatio);this.domElement.height=Math.round(h*this.pixelRatio);this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';}
  render(scene,camera){
    camera.updateMatrixWorld();const ctx=this.ctx,w=this.domElement.width,h=this.domElement.height;
    if(!this.imageData||this.imageData.width!==w||this.imageData.height!==h){this.imageData=ctx.createImageData(w,h);this.pixels=new Uint32Array(this.imageData.data.buffer);this.depth=new Float32Array(w*h);}
    const pixels=this.pixels,depth=this.depth,bg=scene.background?.getHex()??0xefede6;
    pixels.fill((255<<24)|((bg&255)<<16)|(bg&0xff00)|(bg>>>16));depth.fill(0);
    const light=new V3(-.5,.8,.4).normalize(),cam=camera.position,normal=new V3(),color=new THREE.Color(),vertexColor=new THREE.Color();
    const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),mvp=new THREE.Matrix4(),transparent=[];
    // A real per-pixel depth test is required here: painter sorting fails on
    // long slabs, broad ground faces and overlapping façade components.
    const raster=(f)=>{
      const a=f.a,b=f.b,c=f.c,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
      if(Math.abs(den)<.015)return;
      const minX=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxX=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),minY=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxY=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
      if(minX>maxX||minY>maxY)return;
      const ax=(b[1]-c[1])/den,ay=(c[0]-b[0])/den,bx=(c[1]-a[1])/den,by=(a[0]-c[0])/den;
      let waRow=ax*(minX+.5-c[0])+ay*(minY+.5-c[1]),wbRow=bx*(minX+.5-c[0])+by*(minY+.5-c[1]);
      const red=(f.rgb>>>16)&255,green=(f.rgb>>>8)&255,blue=f.rgb&255,opaque=(255<<24)|(blue<<16)|(green<<8)|red;
      for(let y=minY;y<=maxY;y++,waRow+=ay,wbRow+=by){let wa=waRow,wb=wbRow,index=y*w+minX;
        for(let x=minX;x<=maxX;x++,index++,wa+=ax,wb+=bx){
          const wc=1-wa-wb;if(wa<-.00001||wb<-.00001||wc<-.00001)continue;
          const inv=wa*a[2]+wb*b[2]+wc*c[2];if(inv<depth[index]-1e-8)continue;
          let alpha=f.alpha,r=red,g=green,bl=blue;
          if(f.tex){
            const u=(wa*f.uv[0]*a[2]+wb*f.uv[2]*b[2]+wc*f.uv[4]*c[2])/inv,v=(wa*f.uv[1]*a[2]+wb*f.uv[3]*b[2]+wc*f.uv[5]*c[2])/inv;
            const xx=Math.max(0,Math.min(f.tex.width-1,Math.round(u*(f.tex.width-1)))),yy=Math.max(0,Math.min(f.tex.height-1,Math.round((1-v)*(f.tex.height-1)))),ti=(yy*f.tex.width+xx)*4,d=f.tex.data;
            alpha*=d[ti+3]/255;if(alpha<.005)continue;r=r*d[ti]/255;g=g*d[ti+1]/255;bl=bl*d[ti+2]/255;
          }
          if(alpha>.998&&!f.tex){pixels[index]=opaque;depth[index]=inv;}
          else {const old=pixels[index],q=1-alpha;pixels[index]=(255<<24)|((Math.round(bl*alpha+((old>>>16)&255)*q))<<16)|((Math.round(g*alpha+((old>>>8)&255)*q))<<8)|Math.round(r*alpha+(old&255)*q);if(f.writeDepth)depth[index]=inv;}
        }
      }
    };
    for(const rec of this.kit.records){
      const geo=rec.geometry,mat=rec.material,pos=geo.attributes.position,cols=geo.attributes.color,uv=geo.attributes.uv,ix=geo.index;if(!pos)continue;
      const worlds=new Float32Array(pos.count*3),screens=new Float32Array(pos.count*3),valid=new Uint8Array(pos.count),m=rec.matrix.elements,e=mvp.multiplyMatrices(vp,rec.matrix).elements;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),j=i*3,ww=e[3]*x+e[7]*y+e[11]*z+e[15];
        worlds[j]=m[0]*x+m[4]*y+m[8]*z+m[12];worlds[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13];worlds[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
        if(ww<=camera.near||ww>=camera.far)continue;valid[i]=1;
        screens[j]=((e[0]*x+e[4]*y+e[8]*z+e[12])/ww*.5+.5)*w;screens[j+1]=(.5-(e[1]*x+e[5]*y+e[9]*z+e[13])/ww*.5)*h;screens[j+2]=1/ww;
      }
      let tex=null;if(mat.map?.isCanvasTexture){tex=this.textureCache.get(mat.map);if(!tex){const source=mat.map.image;tex=source.getContext('2d').getImageData(0,0,source.width,source.height);this.textureCache.set(mat.map,tex);}}
      const count=ix?ix.count:pos.count;
      for(let i=0;i<count;i+=3){
        const ia=ix?ix.getX(i):i,ib=ix?ix.getX(i+1):i+1,ic=ix?ix.getX(i+2):i+2;if(!valid[ia]||!valid[ib]||!valid[ic])continue;
        const a=ia*3,b=ib*3,c=ic*3,abx=worlds[b]-worlds[a],aby=worlds[b+1]-worlds[a+1],abz=worlds[b+2]-worlds[a+2],acx=worlds[c]-worlds[a],acy=worlds[c+1]-worlds[a+1],acz=worlds[c+2]-worlds[a+2];
        normal.set(aby*acz-abz*acy,abz*acx-abx*acz,abx*acy-aby*acx).normalize();
        const front=normal.x*(cam.x-worlds[a])+normal.y*(cam.y-worlds[a+1])+normal.z*(cam.z-worlds[a+2]);if(front<=0&&mat.side!==THREE.DoubleSide)continue;if(front<0)normal.negate();
        const luminance=mat.isMeshBasicMaterial?1:.67+.28*Math.max(0,normal.dot(light))+.12*Math.max(0,normal.y);color.copy(mat.color||new THREE.Color('#a6a697'));
        if(cols)color.multiply(vertexColor.fromBufferAttribute(cols,ia));color.multiplyScalar(luminance);
        const f={a:[screens[a],screens[a+1],screens[a+2]],b:[screens[b],screens[b+1],screens[b+2]],c:[screens[c],screens[c+1],screens[c+2]],rgb:rec.excludeFromFrame?bg:color.getHex(),alpha:mat.opacity??1,writeDepth:mat.depthWrite!==false,tex,uv:tex&&uv?[uv.getX(ia),uv.getY(ia),uv.getX(ib),uv.getY(ib),uv.getX(ic),uv.getY(ic)]:null};
        if(mat.transparent||tex){f.z=(f.a[2]+f.b[2]+f.c[2])/3;transparent.push(f);}else raster(f);
      }
    }
    transparent.sort((a,b)=>a.z-b.z);for(const f of transparent)raster(f);ctx.putImageData(this.imageData,0,0);
  }
  dispose(){this.imageData=null;this.depth=null;this.pixels=null;this.textureCache=new WeakMap();}
}

export class Viewer {
  constructor(container,propertyId,options={}){
    if(typeof container==='string')container=document.querySelector(container);
    if(!container?.appendChild)throw new TypeError('OrbitModels.mount requires a DOM container.');
    injectStyle();this.container=container;this.options=options;this.destroyed=false;this.dirty=true;this.frame=0;this.transition=null;this.roomStatuses={};this.layer='normal';this.isInteracting=false;this.selectedZone=null;
    const original=options.geometrySource==='original'||/original|legacy/i.test(propertyId);
    const built=original?buildOriginalAzure(window.ORBIT_LEGACY_AZURE_PAYLOAD):buildProperty(propertyId);
    this.kit=built.K;this.meta=built.meta;this.root=this.kit.root;
    this.computeFramePoints();
    this.el=element('div','orbit-model',container);this.el.dataset.property=this.meta.id;this.el.dataset.compact=String(!!options.compact);this.el.dataset.controls=String(options.controls!==false);this.el.dataset.labels=String(options.labels!==false&&options.uiLabel!==false&&options.headings!==false);
    this.el.setAttribute('role','region');this.el.setAttribute('aria-label',this.meta.name+' interactive architectural model');
    this.canvas=element('canvas','',this.el);this.canvas.tabIndex=0;this.canvas.setAttribute('role','img');this.canvas.setAttribute('aria-label',`${this.meta.name}: ${this.meta.description} Drag to rotate; use two fingers or right-drag to pan; scroll or pinch to zoom. Keyboard: arrows to rotate, plus/minus to zoom, R to reset.`);
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(options.background||'#efede6');this.scene.add(this.root);
    this.camera=new THREE.PerspectiveCamera(options.fov||33,1,.3,1600);
    this.mode='webgl';
    try{
      if(options.forceFallback)throw new Error('Geometry fallback requested');
      this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,options.maxPixelRatio||2));
      this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.04;
      this.renderer.shadowMap.enabled=options.shadows!==false;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      this.setupLight();
    }catch(err){
      this.mode='canvas2d';this.canvas.remove();this.canvas=element('canvas','',this.el);this.canvas.tabIndex=0;this.canvas.setAttribute('role','img');this.canvas.setAttribute('aria-label',this.meta.name+' projected architectural geometry. Use the view controls to inspect another angle.');
      this.renderer=new CanvasGeometryRenderer(this.canvas,this.kit);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      element('div','orbit-model__fallback-label',this.el,'2D geometry view · WebGL unavailable');
      options.onFallback?.(err);
    }
    this.controls=new OrbitControls(this.camera,this.canvas);this.controls.enableDamping=this.mode==='webgl';this.controls.dampingFactor=.085;this.controls.rotateSpeed=.65;this.controls.panSpeed=.65;this.controls.zoomSpeed=.78;
    this.controls.minPolarAngle=.12;this.controls.maxPolarAngle=PI/2-.025;this.controls.minDistance=25;this.controls.maxDistance=550;this.controls.autoRotate=!!options.autoRotate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&this.mode==='webgl';this.controls.autoRotateSpeed=.45;
    this.controls.target.fromArray(this.meta.center);this.controls.addEventListener('change',()=>this.requestRender());
    this.controls.addEventListener('start',()=>{this.transition=null;this.isInteracting=true;this.el.classList.add('is-interacting');options.onInteraction?.('start');});
    this.controls.addEventListener('end',()=>{this.isInteracting=false;this.el.classList.remove('is-interacting');options.onInteraction?.('end');});
    this.buildUI();this.setupEvents();
    this.ready=new Promise(resolve=>{this.resolveReady=resolve;});
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(container);
    this.boundWindowResize=()=>this.resize();window.addEventListener('resize',this.boundWindowResize,{passive:true});
    this.visibilityObserver=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{this.inView=entries[0].isIntersecting;if(this.inView)this.requestRender();}):null;this.visibilityObserver?.observe(this.el);this.inView=true;
    this.resize(true);this.reset(false);this.hasLayout=this.width>16&&this.height>16;this.requestRender();
    if(options.rooms)this.setRooms(options.rooms);if(options.layer)this.setLayer(options.layer);
  }
  computeFramePoints(){
    this.framePoints=[];
    for(const rec of this.kit.records){
      if(rec.excludeFromFrame)continue;const g=rec.geometry,p=g.attributes.position;
      if(p.count>4000){const step=Math.max(1,Math.floor(p.count/3500));for(let i=0;i<p.count;i+=step)this.framePoints.push(new V3().fromBufferAttribute(p,i).applyMatrix4(rec.matrix));}
      else {if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])this.framePoints.push(new V3(x,y,z).applyMatrix4(rec.matrix));}
    }
  }
  setupLight(){
    const hemi=new THREE.HemisphereLight(0xe1e8ed,0xb4a88a,2.05);this.scene.add(hemi);
    const sun=new THREE.DirectionalLight(0xfff4df,3.25);sun.position.set(-74,115,90);sun.castShadow=true;
    const size=this.meta.id==='city'?65:110;Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:1,far:370});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.055;sun.shadow.radius=3;
    sun.target.position.set(0,12,0);this.scene.add(sun.target,sun);this.sun=sun;
    const fill=new THREE.DirectionalLight(0xbdd1dc,.5);fill.position.set(55,40,-70);this.scene.add(fill);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),new THREE.MeshStandardMaterial({color:0xefede6,roughness:1,metalness:0}));ground.rotation.x=-PI/2;ground.position.y=this.kit.groundY??-.66;ground.receiveShadow=true;this.scene.add(ground);this.ground=ground;
    try{const environment=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(this.renderer);this.environment=pmrem.fromScene(environment,.04);this.scene.environment=this.environment.texture;this.scene.environmentIntensity=.42;environment.dispose();pmrem.dispose();}catch{}
    this.scene.fog=new THREE.Fog(optionsOr(this.options,'background','#efede6'),380,950);
  }
  buildUI(){
    const status=element('div','orbit-model__status',this.el);element('i','',status);element('span','',status,this.mode==='webgl'?'Interactive 3D model':'Architectural geometry');
    this.hotspotLayer=element('div','orbit-model__hotspots',this.el);this.hotspotButtons=[];this.showHotspots=this.options.hotspots!==false;
    for(const spot of this.meta.hotspots){
      const b=element('button','orbit-model__point',this.hotspotLayer);b.type='button';b.setAttribute('aria-label',`${spot.title}: ${spot.metric}`);b.setAttribute('aria-pressed','false');b.dataset.zone=spot.id;element('i','',b);element('span','',b,spot.title);
      b.addEventListener('click',e=>{e.stopPropagation();this.selectZone(spot.id);if(this.options.focusOnHotspot)this.focusZone(spot.id);});this.hotspotButtons.push({button:b,spot,position:new V3(...spot.position)});
    }
    this.detail=element('div','orbit-model__detail',this.el);this.detail.hidden=true;this.detail.setAttribute('aria-live','polite');
    this.detailTitle=element('h3','',this.detail);this.detailDescription=element('p','',this.detail);this.detailMetric=element('em','',this.detail);
    const close=element('button','orbit-model__close',this.detail,'×');close.type='button';close.setAttribute('aria-label','Close model detail');close.onclick=()=>{this.detail.hidden=true;this.selectedZone=null;this.hotspotButtons.forEach(h=>h.button.setAttribute('aria-pressed','false'));};
    this.nav=element('div','orbit-model__nav',this.el);this.nav.setAttribute('aria-label','Model view controls');
    button(this.nav,'reset','Reset view (R)',()=>this.reset());
    button(this.nav,'plus','Zoom in (+)',()=>this.zoom(1.18));button(this.nav,'minus','Zoom out (−)',()=>this.zoom(1/1.18));element('span','orbit-model__divider',this.nav);
    this.planButton=button(this.nav,'plan','Plan view',()=>this.setView(this.planButton.getAttribute('aria-pressed')==='true'?'default':'roof'));this.planButton.setAttribute('aria-pressed','false');
    this.spinButton=this.mode==='webgl'?button(this.nav,'spin','Toggle automatic rotation',()=>this.setAutoRotate(!this.controls.autoRotate)):null;this.spinButton?.setAttribute('aria-pressed',String(this.controls.autoRotate));
    this.markerButton=button(this.nav,'markers','Show or hide points of interest',()=>this.setHotspots(!this.showHotspots));this.markerButton.setAttribute('aria-pressed',String(this.showHotspots));
    if((this.meta.propertyId||this.meta.id)==='azure'&&window.ORBIT_LEGACY_AZURE_PAYLOAD&&this.options.variantControl!==false){
      element('span','orbit-model__divider',this.nav);
      this.variantButton=button(this.nav,'variant',this.meta.original?'View new Azure Bay model':'View preserved original Azure Bay model',()=>this.setVariant(this.meta.original?'new':'original'));
      this.variantButton.classList.add('orbit-model__variant');element('span','orbit-model__variant-label',this.variantButton,this.meta.original?'New model':'Original');
    }
    element('div','orbit-model__hint',this.el,'Drag to rotate · Scroll to zoom');
    const north=element('div','orbit-model__north',this.el);north.innerHTML='<svg viewBox="0 0 24 30" aria-hidden="true"><path d="m12 3 6 20-6-4-6 4 6-20Z" fill="#9b9f8c"/><path d="m12 3 0 16-6 4 6-20Z" fill="#c0c1af"/></svg><span>N</span>';this.northArrow=north.firstChild;
    const sr=element('p','orbit-model__sr',this.el,this.meta.description+' Use the tab key to reach '+this.meta.hotspots.map(h=>h.title).join(', ')+'.');sr.id='orbit-model-description-'+Math.random().toString(36).slice(2);this.canvas.setAttribute('aria-describedby',sr.id);
  }
  setupEvents(){
    this.canvas.addEventListener('contextmenu',e=>e.preventDefault());
    this.canvas.addEventListener('keydown',e=>{
      if(e.key.toLowerCase()==='r'){e.preventDefault();this.reset();}
      else if(e.key==='+'||e.key==='='){e.preventDefault();this.zoom(1.16);}
      else if(e.key==='-'){e.preventDefault();this.zoom(1/1.16);}
      else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();const sph=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
        sph.theta+=e.key==='ArrowLeft'?-.11:e.key==='ArrowRight'?.11:0;sph.phi=THREE.MathUtils.clamp(sph.phi+(e.key==='ArrowUp'?-.08:e.key==='ArrowDown'?.08:0),.12,PI/2-.025);
        this.camera.position.copy(this.controls.target).add(new V3().setFromSpherical(sph));this.controls.update();this.requestRender();
      }
    });
    let down=null;
    this.canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,time:performance.now()};});
    this.canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5||performance.now()-down.time>550)return;this.pickRoom(e);down=null;});
    this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.options.onContextLost?.();});
    this.canvas.addEventListener('webglcontextrestored',()=>this.requestRender());
  }
  resize(initial=false){
    if(this.destroyed)return;const rect=this.container.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height||this.el.clientHeight||400);
    const changed=Math.abs((this.width||w)-w)>3||Math.abs((this.height||h)-h)>3;this.width=w;this.height=h;this.el.dataset.narrow=String(w<340);this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
    if(!initial&&w>16&&h>16&&(!this.hasLayout||changed&&this.options.refitOnResize!==false)){
      if(!this.hasLayout)this.reset(false);
      else {const spherical=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));this.setView({azimuth:spherical.theta,polar:spherical.phi,distance:spherical.radius,target:this.meta.center},false);}
      this.hasLayout=true;
    }
    this.requestRender();
  }
  getFitView(view){
    let distance=view.distance||this.meta.camera.distance;const target=new V3(...(view.target||this.meta.center));
    const temp=this.camera.clone(),direction=new V3().setFromSphericalCoords(1,view.polar,view.azimuth),p=new V3(),right=new V3(),up=new V3();
    const padX=this.options.fitPaddingX||.91,padY=this.options.fitPaddingY||.86;
    for(let it=0;it<6;it++){
      temp.position.copy(target).addScaledVector(direction,distance);temp.lookAt(target);temp.updateMatrixWorld(true);temp.updateProjectionMatrix();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
      for(const point of this.framePoints){p.copy(point).project(temp);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
      const halfHeight=distance*Math.tan(temp.fov*PI/360),halfWidth=halfHeight*temp.aspect;
      right.setFromMatrixColumn(temp.matrixWorld,0);up.setFromMatrixColumn(temp.matrixWorld,1);
      // Move the view parallel to its image plane, preserving the exact camera
      // angle. Fitting real geometry points avoids empty tower bounding corners.
      target.addScaledVector(right,(minX+maxX)*.5*halfWidth).addScaledVector(up,(minY+maxY)*.5*halfHeight);
      const ratio=Math.max((maxX-minX)/(2*padX),(maxY-minY)/(2*padY));
      distance*=THREE.MathUtils.clamp(ratio,.65,2.5);
      if(Math.abs(ratio-1)<.001&&Math.abs(minY+maxY)<.002&&Math.abs(minX+maxX)<.002)break;
    }
    return {distance:distance*1.018,target};
  }
  getFitDistance(view){return this.getFitView(view).distance;}
  reset(animate=true){this.detail.hidden=true;this.selectedZone=null;this.hotspotButtons.forEach(h=>h.button.setAttribute('aria-pressed','false'));this.setView('default',animate);}
  setView(name='default',animate=true){
    if(this.destroyed)return;if(name==='top'||name==='plan')name='roof';const view=typeof name==='object'?name:name==='default'?this.meta.camera:this.meta.views[name]||this.meta.camera;
    const damping=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.enableDamping=damping;
    const fit=view.fit===false?{target:new V3(...(view.target||this.meta.center)),distance:view.distance}:this.getFitView(view),destination=fit.target,position=destination.clone().add(new V3().setFromSphericalCoords(fit.distance,view.polar,view.azimuth));
    this.planButton?.setAttribute('aria-pressed',String(name==='roof'||name==='top'||name==='plan'));
    this.transition=animate&&this.mode==='webgl'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?{time:performance.now(),duration:650,from:this.camera.position.clone(),to:position,targetFrom:this.controls.target.clone(),targetTo:destination}:null;
    if(!this.transition){this.camera.position.copy(position);this.controls.target.copy(destination);this.controls.update();}
    this.requestRender();return this;
  }
  focusZone(id){const s=this.meta.hotspots.find(h=>h.id===id);if(!s)return this;const offset=this.camera.position.clone().sub(this.controls.target),sph=new THREE.Spherical().setFromVector3(offset);this.setView({target:s.position,azimuth:sph.theta,polar:Math.min(sph.phi,1.2),distance:Math.max(38,offset.length()*.6),fit:false});return this;}
  selectZone(id){const s=this.meta.hotspots.find(h=>h.id===id);if(!s)return this;this.selectedZone=id;this.hotspotButtons.forEach(h=>h.button.setAttribute('aria-pressed',String(h.spot.id===id)));if(this.options.details!==false)this.showDetail(s.title,s.description,s.metric);this.options.onHotspot?.(id,{...s,propertyId:this.meta.propertyId||this.meta.id});this.options.onZoneSelect?.(id,s);return this;}
  showDetail(title,description,metric){this.detailTitle.textContent=title;this.detailDescription.textContent=description;this.detailMetric.textContent=metric;this.detail.hidden=false;}
  zoom(factor){const d=this.camera.position.clone().sub(this.controls.target);d.multiplyScalar(1/factor);const len=THREE.MathUtils.clamp(d.length(),this.controls.minDistance,this.controls.maxDistance);this.camera.position.copy(this.controls.target).add(d.setLength(len));this.controls.update();this.requestRender();return this;}
  setAutoRotate(enabled){this.controls.autoRotate=!!enabled&&this.mode==='webgl';this.spinButton?.setAttribute('aria-pressed',String(this.controls.autoRotate));this.requestRender();return this;}
  setHotspots(enabled){this.showHotspots=!!enabled;this.markerButton?.setAttribute('aria-pressed',String(this.showHotspots));this.updateHotspots();return this;}
  setVariant(variant='new'){
    if((this.meta.propertyId||this.meta.id)!=='azure')return this.ready;
    const original=variant==='original'||variant==='legacy';if(original===!!this.meta.original)return this.ready;
    const angle={azimuth:this.controls.getAzimuthalAngle(),polar:this.controls.getPolarAngle()},hotspotsVisible=this.showHotspots,planActive=this.planButton?.getAttribute('aria-pressed')==='true';
    const next=original?buildOriginalAzure(window.ORBIT_LEGACY_AZURE_PAYLOAD):buildProperty('azure');
    this.scene.remove(this.root);this.kit.dispose();this.kit=next.K;this.meta=next.meta;this.root=this.kit.root;this.scene.add(this.root);this.computeFramePoints();
    this.el.dataset.property=this.meta.id;this.canvas.setAttribute('aria-label',this.meta.name+' interactive architectural model. '+this.meta.description);
    if(this.ground)this.ground.position.y=this.kit.groundY??-.66;if(this.mode==='canvas2d')this.renderer.kit=this.kit;
    for(const child of [...this.el.children])if(child!==this.canvas&&!child.classList.contains('orbit-model__fallback-label'))child.remove();
    this.buildUI();this.setHotspots(hotspotsVisible);this.ready=new Promise(resolve=>this.resolveReady=resolve);this.selectedZone=null;this.setView({...angle,distance:this.meta.camera.distance,target:this.meta.center},false);this.planButton?.setAttribute('aria-pressed',String(planActive));if(this.layer!=='normal')this.setLayer(this.layer);this.options.onVariantChange?.(original?'original':'new',this.getInfo());this.requestRender();return this.ready;
  }
  updateHotspots(){
    const camDir=new V3();this.camera.getWorldDirection(camDir);
    for(const h of this.hotspotButtons){const p=h.position.clone().project(this.camera);const behind=h.position.clone().sub(this.camera.position).dot(camDir)<0;h.button.hidden=!this.showHotspots||behind||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;if(!h.button.hidden){h.button.style.left=(p.x*.5+.5)*this.width+'px';h.button.style.top=(.5-p.y*.5)*this.height+'px';}}
    if(this.northArrow)this.northArrow.style.transform=`rotate(${-this.controls.getAzimuthalAngle()*180/PI}deg)`;
  }
  pickRoom(event){
    if(!this.options.onRoomSelect&&!this.options.onSelectRoom&&!this.options.roomSelection)return;
    const rect=this.canvas.getBoundingClientRect(),pointer=new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(pointer,this.camera);
    const hits=ray.intersectObject(this.root,true);if(!hits.length)return;const first=hits[0],item=first.object.userData.instances?.[first.instanceId];
    if(!item?.roomId)return;this.selectedRoom=item.roomId;const roomData=this.roomStatuses[item.roomId];
    if(this.options.details!==false)this.showDetail('Room '+item.roomId,this.meta.name+' · Guest floor '+Math.floor(Number(item.roomId)/100),typeof roomData==='string'?roomData:'Guest room');
    this.options.onRoomSelect?.(item.roomId,{propertyId:this.meta.propertyId||this.meta.id,zone:'rooms',data:roomData});this.options.onSelectRoom?.(item.roomId);
  }
  setRooms(rooms){
    this.roomStatuses={};
    if(Array.isArray(rooms))for(const r of rooms){const property=r.propertyId||r.hotelId;if(property&&normalizeProperty(property)!==(this.meta.propertyId||this.meta.id))continue;this.roomStatuses[String(r.number??r.roomNumber??r.id??r.room)]=r;}else if(rooms&&typeof rooms==='object')this.roomStatuses={...rooms};
    if(this.layer!=='normal')this.setLayer(this.layer);return this;
  }
  setRoomStatuses(statuses){return this.setRooms(statuses);}
  setLayer(layer='normal'){
    this.layer=layer;
    const colors={occupied:'#8aaab4',vacant:'#afc49d',available:'#afc49d',clean:'#afc49d',ready:'#afc49d',dirty:'#d4b88a',cleaning:'#d4c286',inspection:'#b3a2c8',awaitinginspection:'#b3a2c8',inspected:'#8aab9c',donotdisturb:'#baabbe',maintenance:'#cf9484',outoforder:'#cf9484',ooo:'#cf9484',blocked:'#cf9484',arrival:'#c4b381',departure:'#8da5ad'};
    this.root.traverse(mesh=>{
      if(!mesh.isInstancedMesh)return;const records=mesh.userData.instances;
      if(!records?.some(r=>r.roomId&&r.name==='room-'+r.roomId))return;
      if(!mesh.userData.baseMaterial)mesh.userData.baseMaterial=mesh.material;
      if(mesh.material!==mesh.userData.baseMaterial)mesh.material.dispose();
      mesh.material=layer==='normal'?mesh.userData.baseMaterial:mesh.userData.baseMaterial.clone();
      if(layer!=='normal')mesh.material.color.set('#ffffff');
      records.forEach((r,i)=>{let color='#ffffff';if(layer!=='normal'&&r.roomId){const item=this.roomStatuses[r.roomId];const status=typeof item==='string'?item:item?.operationalStatus==='out_of_order'?'out_of_order':layer==='housekeeping'?(item?.housekeepingStatus||item?.housekeeping||item?.status):(item?.occupancyStatus||item?.occupancy||item?.status);color=colors[String(status||'').toLowerCase().replace(/[^a-z]/g,'')]||'#829da5';}mesh.setColorAt(i,new THREE.Color(color));});
      mesh.instanceColor.needsUpdate=true;
    });this.requestRender();return this;
  }
  requestRender(){if(this.destroyed)return;this.dirty=true;if(!this.frame)this.frame=requestAnimationFrame(t=>this.tick(t));}
  tick(time){
    if(this.destroyed)return;this.frame=-1;let moving=false;
    const delta=this.lastFrameTime?Math.min(.25,(time-this.lastFrameTime)/1000):1/60;this.lastFrameTime=time;
    if(this.transition){const t=Math.min(1,(time-this.transition.time)/this.transition.duration),k=ease(t);this.camera.position.lerpVectors(this.transition.from,this.transition.to,k);this.controls.target.lerpVectors(this.transition.targetFrom,this.transition.targetTo,k);moving=true;if(t===1)this.transition=null;}
    const changed=this.controls.update(delta);
    if(this.dirty||changed||moving){this.camera.updateMatrixWorld();this.renderer.render(this.scene,this.camera);this.updateHotspots();this.dirty=false;if(this.resolveReady&&this.width>16&&this.height>16){this.resolveReady(this);this.resolveReady=null;this.options.onReady?.(this.getInfo());}}
    this.frame=0;if((this.controls.autoRotate&&this.inView)||changed||moving)this.frame=requestAnimationFrame(t=>this.tick(t));
  }
  getInfo(){return {...this.meta,renderer:this.mode,geometry:{...this.kit.counts},view:{azimuth:this.controls.getAzimuthalAngle(),polar:this.controls.getPolarAngle(),distance:this.camera.position.distanceTo(this.controls.target)},render:this.renderer.info?{drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles}:undefined};}
  async exportGLB(options={}){
    const originalLayer=this.layer;if(originalLayer!=='normal')this.setLayer('normal');this.root.updateMatrixWorld(true);
    const buffer=await new GLTFExporter().parseAsync(this.root,{binary:true,onlyVisible:true,maxTextureSize:1024,includeCustomExtensions:true});
    if(originalLayer!=='normal')this.setLayer(originalLayer);if(options.download!==false)downloadBlob(new Blob([buffer],{type:'model/gltf-binary'}),options.filename||this.meta.id+'-architectural-model.glb');return buffer;
  }
  snapshot(options={}){
    const w=options.width||1200,h=options.height||850,oldSize={w:this.width,h:this.height},oldPixelRatio=this.renderer.getPixelRatio?.()||this.renderer.pixelRatio||1,cam=this.camera.clone();
    this.renderer.setPixelRatio(1);this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
    if(options.frame!==false){const sph=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target)),fit=this.getFitView({azimuth:sph.theta,polar:sph.phi,distance:sph.radius,target:this.controls.target.toArray()});this.camera.position.copy(fit.target).add(new V3().setFromSphericalCoords(fit.distance,sph.phi,sph.theta));this.camera.lookAt(fit.target);this.camera.updateMatrixWorld();}
    this.renderer.render(this.scene,this.camera);const data=this.canvas.toDataURL(options.mimeType||'image/png',options.quality??.94);this.camera.copy(cam);this.renderer.setPixelRatio(oldPixelRatio);this.renderer.setSize(oldSize.w,oldSize.h,false);this.requestRender();return data;
  }
  async exportPNG(options={}){const data=this.snapshot({...options,mimeType:'image/png'});const blob=await(await fetch(data)).blob();if(options.download!==false)downloadBlob(blob,options.filename||this.meta.id+'-model.png');return blob;}
  destroy(){
    if(this.destroyed)return;this.destroyed=true;if(this.frame>0)cancelAnimationFrame(this.frame);this.resizeObserver?.disconnect();this.visibilityObserver?.disconnect();window.removeEventListener('resize',this.boundWindowResize);this.controls.dispose();this.kit.dispose();this.ground?.geometry.dispose();this.ground?.material.dispose();this.environment?.dispose();this.renderer.dispose();this.renderer.forceContextLoss?.();this.el.remove();
  }
}
function optionsOr(obj,key,fallback){return obj[key]===undefined?fallback:obj[key];}

export function mount(container,propertyId,options){return new Viewer(container,propertyId,options);}
export function getProperties(){return ['city','azure','grand'].map(id=>({id,name:id==='city'?'Harbour City':id==='grand'?'Grand Meridian':'Azure Bay',roomCount:id==='city'?80:id==='grand'?280:180,stars:id==='city'?3:id==='grand'?5:4}));}
export { normalizeProperty };
