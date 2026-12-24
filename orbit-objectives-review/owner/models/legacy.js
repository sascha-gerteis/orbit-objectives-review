import * as THREE from './vendor/three.module.min.js';
import { ModelKit } from './kit.js';

/** Exact decoding of the supplied original Azure Bay triangle payload. */
export function buildOriginalAzure(payload) {
  if(!payload?.meshBase64)throw new Error('The preserved Azure Bay payload is not loaded. Include legacy-azure-payload.js before viewer.js.');
  const K=new ModelKit('azure-original'), binary=atob(payload.meshBase64), raw=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)raw[i]=binary.charCodeAt(i);
  const data=new DataView(raw.buffer), stride=payload.stride||26, groups=Array.from({length:4},()=>({p:[],n:[],c:[]})), c=new THREE.Color();
  for(let offset=0;offset<raw.length;offset+=stride){
    const kind=Math.min(data.getUint8(offset+24),3), group=groups[kind];
    const normal=[data.getInt8(offset+18)/127,data.getInt8(offset+19)/127,data.getInt8(offset+20)/127];
    c.setRGB(data.getUint8(offset+21)/255,data.getUint8(offset+22)/255,data.getUint8(offset+23)/255,THREE.SRGBColorSpace);
    for(let v=0;v<3;v++){
      group.p.push(data.getInt16(offset+v*6,true)*.01,data.getInt16(offset+v*6+2,true)*.01,data.getInt16(offset+v*6+4,true)*.01);
      group.n.push(...normal);group.c.push(c.r,c.g,c.b);
    }
  }
  const names=['original architecture and landscaping','original glazing and metal','original pools and water','original ground'];
  const mats=[new THREE.MeshStandardMaterial({color:0xffffff,roughness:.83,metalness:0,vertexColors:true,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:.35,vertexColors:true,envMapIntensity:1.2,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.12,metalness:.2,vertexColors:true,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true,side:THREE.DoubleSide})];
  groups.forEach((group,i)=>{
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(group.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(group.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(group.c,3));
    mats[i].name=names[i];K.zone(i===2?'pool':i===3?'site':'rooms');const m=K.mesh(names[i],g,mats[i]);m.castShadow=i!==3;m.receiveShadow=true;if(i===3)K.records.at(-1).excludeFromFrame=true;
  });
  K.finish();K.counts.rooms=180;K.groundY=-2.24;
  const box=new THREE.Box3().setFromObject(K.root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const meta={id:'azure-original',propertyId:'azure',name:'Azure Bay',roomCount:180,stars:4,floors:9,original:true,description:'The exact original Azure Bay architectural model, preserved with all 128,541 source triangles.',center:[center.x,Math.max(8,size.y*.35+box.min.y),center.z],camera:{azimuth:-.68,polar:PI/2-.57,distance:242},views:{arrival:{azimuth:-.2,polar:1.15,distance:210,target:[0,10,0]},garden:{azimuth:.8,polar:.95,distance:230,target:[0,10,0]},roof:{azimuth:-.25,polar:.3,distance:240,target:[0,7,0]}},geometry:{...K.counts},hotspots:[{id:'lobby',title:'Resort arrival',description:'The entrance and arrival sequence in the original Azure Bay architectural model.',position:[-21,5.5,10],metric:'Arrival & reception'},{id:'rooms',title:'Azure Bay guest rooms',description:'The preserved guest-room façades, balconies and architectural detailing.',position:[-10,19,3.8],metric:'180 guest rooms'},{id:'pool',title:'Pool & leisure',description:'The original landscaped resort grounds and pool terraces.',position:[30,1.3,20],metric:'Pool & outdoor leisure'},{id:'restaurant',title:'Garden restaurant',description:'The original restaurant and leisure pavilion beside the resort gardens.',position:[30,6.9,-6],metric:'Dining & leisure'},{id:'engineering',title:'Roof services',description:'The original service plant, roof enclosure and louvered terrace.',position:[-25,32.8,-19],metric:'Plant & maintenance'}]};
  return {K,meta};
}
const PI=Math.PI;
