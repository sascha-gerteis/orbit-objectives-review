import {seed,execute,visible,resolveActor,uid,iso} from './model.mjs';
import {getRegistry,setOperationalSnapshots,departmentFor,DEPARTMENTS,TEAM_TASKS} from './domain11.mjs';
import {migrateOperations} from './operations12.mjs';
const OWNER='public-demo-owner';
export function migrate(s){
 const directory=getRegistry();
 if(!s.migratedAssets12){
  for(const a of directory.equipment.rows)if(!s.assets.some(x=>x.id===a.id))s.assets.push({id:a.id,name:a.name,location:a.location,status:a.status,serial:a.serial,nextService:a.service,ownerId:'EMP-043',criticality:'normal',revision:1});
  s.stock=directory.inventory.rows.map(r=>({id:r.id,name:r.name,onHand:r.qty,reorder:r.min,unit:r.unit}));
  for(const d of DEPARTMENTS)for(const [i,[title,done,learning]]of TEAM_TASKS[d.id].entries())if(!s.templates.some(t=>t.id==='aq12-'+d.id+'-'+i))s.templates.push({id:'aq12-'+d.id+'-'+i,title,done,learning,checklist:[],department:d.name});
  s.migratedAssets12=true;
 }
 migrateOperations(s,directory,DEPARTMENTS,TEAM_TASKS);
 setOperationalSnapshots(s);
 return s;
}

const opening=new Promise((resolve,reject)=>{
  const request=indexedDB.open('orbit-aquaverse-public-demo-12',1);
  request.onupgradeneeded=()=>{request.result.createObjectStore('records');request.result.createObjectStore('files');};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(new Error('Browser storage is unavailable. Allow site storage and reload this demo.'));
});
async function stateTransaction(actorId,fn,write=false){
 const db=await opening;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('records',write?'readwrite':'readonly'),store=tx.objectStore('records'),get=store.get('workspace');let result;
  get.onsuccess=()=>{try{const state=migrate(get.result||seed(OWNER));const actor=resolveActor(state,OWNER,actorId);const out=fn(state,actor);result=out.result;if(write)store.put(out.state||state,'workspace');}catch(e){reject(e);tx.abort();}};
  get.onerror=()=>reject(get.error);tx.oncomplete=()=>{if(write&&result?.ok){try{localStorage.setItem('orbit-aquaverse-12-work-version',String(Date.now()));}catch{}}resolve(result);};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('The browser could not save this change.'));
 });
}
export async function demoRequest(path,options={},actorId='mgr'){
 if(path==='/api/state')return stateTransaction(actorId,(s,a)=>({result:{...visible(s,a,OWNER),storage:'This browser only',principal:OWNER}}),true);
 if(path==='/api/command'){
  const c=JSON.parse(options.body);
  if(c.action==='membership.set')throw new Error('Employee account setup belongs to the server-backed installation. This public preview uses fictional roles.');
  return stateTransaction(actorId,(s,a)=>{const out=execute(s,a,c);setOperationalSnapshots(out.state);
if(c.action==='task.assign'&&c.payload?.related){
 // Source links live on the shared task. Register state and operational release remain separate.
}
return {state:out.state,result:{ok:true,result:out.result,state:visible(out.state,a,OWNER)}};},true);
 }
 if(path==='/api/upload'){
  const file=options.body.get('file');if(!file||!file.size||file.size>5*1024*1024)throw new Error('Choose a file between 1 byte and 5 MB.');
  if(!['image/jpeg','image/png','image/webp','application/pdf','text/plain','text/csv','video/mp4'].includes(file.type))throw new Error('Use JPG, PNG, WebP, PDF, TXT, CSV or MP4.');
  const db=await opening,id=uid('demo-file');
  await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(file,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  return stateTransaction(actorId,(s,a)=>{const meta={id,key:id,name:file.name.replace(/[\r\n"\\/]/g,'_').slice(0,160),type:file.type,size:file.size,employeeId:a.id,createdAt:iso()};s.files.push(meta);s.version++;return {state:s,result:{ok:true,file:meta}};},true);
 }
 throw new Error('This connection is not configured in the public demo.');
}
export async function demoFile(id){if(globalThis.window?.ORBIT_SHARED?.active)return window.ORBIT_SHARED.file(id);const db=await opening;return new Promise((resolve,reject)=>{const req=db.transaction('files').objectStore('files').get(id);req.onsuccess=()=>req.result?resolve(req.result):reject(new Error('File not found in this browser'));req.onerror=()=>reject(req.error);});}
