import * as THREE from '../../owner/models/vendor/three.module.min.js';
const V3=THREE.Vector3;

export class CanvasGeometryRenderer {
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

