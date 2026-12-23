import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {seed,execute,visible} from './model.mjs';
import {migrateOperations} from './operations12.mjs';

const memory=new Map();
globalThis.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
globalThis.sessionStorage=localStorage;
globalThis.location=new URL('https://demo.example/aquaverse/management.html');
globalThis.history={replaceState:(_a,_b,url)=>{globalThis.location=new URL(url,location);}};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.dispatchEvent=()=>{};
const players=new Map([['sample-lobby-14',{currentTime:12.3,duration:31.04,paused:false,pause(){this.paused=true;}}],['sample-spill-14',{currentTime:6.25,duration:10,paused:false,pause(){this.paused=true;}}]]);
const submit={disabled:false};
globalThis.document={addEventListener(){},querySelector(selector){if(selector.startsWith('#modal-root'))return null;if(selector.startsWith('[form='))return submit;const id=selector.match(/data-r14-recording="([^"]+)"/)?.[1];return players.get(id)||null;},querySelectorAll:()=>[],getElementById:()=>null};
globalThis.FormData=class{constructor(form){this.values=Object.entries(form.values||{});}[Symbol.iterator](){return this.values[Symbol.iterator]();}};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL(url)))});
const {getRegistry,DEPARTMENTS,TEAM_TASKS,setOperationalSnapshots}=await import('./domain11.mjs');
const {createExperience}=await import('./experience14.mjs');

function fixture(){
  let full=migrateOperations(seed('demo'),getRegistry(),DEPARTMENTS,TEAM_TASKS);setOperationalSnapshots(full);
  let state=visible(full,full.people.find(p=>p.id==='mgr'),'demo'),opened,section='Security',commands=0;
  const c={getState:()=>state,getLang:()=> 'en',getSection:()=>section,getTab:()=>'',go:s=>section=s,render(){},
    openModal:(title,body,footer)=>opened={title,body,footer},closeModal(){},toast(){},
    async command(action,payload){commands++;const out=execute(full,full.people.find(p=>p.id==='mgr'),{id:crypto.randomUUID(),action,payload});full=out.state;state=visible(full,full.people.find(p=>p.id==='mgr'),'demo');return out.result;},
    refresh(){},taskCard:t=>`<article>${t.title}</article>`,today:()=>'',schedule:()=>'',teamTable:()=>'',savedBusiness:()=>'',
    field:(_label,name,value,type,extra)=>`<input name="${name}" type="${type}" value="${value}" ${extra||''}>`,select:()=>'',
    formShell:(id,fields,attributes)=>`<form id="${id}" ${attributes||''}>${fields}<p data-error></p></form>`};
  return {x:createExperience(c),get opened(){return opened;},get full(){return full;},get commands(){return commands;}};
}
function form(asset,offset){const error={textContent:'',focus(){}};return {id:'media14-recording-observation',dataset:{asset},values:{title:'Visible sample condition',description:'The staged condition is visible in this demonstration recording.',offsetSeconds:String(offset),category:'Security'},reportValidity:()=>true,setAttribute(){},removeAttribute(){},querySelector:()=>error,error};}

test('Both rendered sample buttons pass through the real release14 wrapper and open a timestamped form',async()=>{
  const f=fixture(),html=f.x.render('Security');
  const actions=[...html.matchAll(/data-action="(media14-recording-observe)" data-asset="([^"]+)"/g)];assert.equal(actions.length,2);
  for(const[,action,asset]of actions){assert.equal(await f.x.handleAction({dataset:{action,asset}},{}),true);assert.equal(f.opened.title,'Log a sample observation');assert.match(f.opened.body,/id="media14-recording-observation"/);assert(f.opened.body.includes('value="'+players.get(asset).currentTime.toFixed(2)+'"'));assert.equal(players.get(asset).paused,true);}
});

test('A sample form passes through the real wrapper, creates its canonical case and opens preserved recording evidence',async()=>{
  const f=fixture();await f.x.handleAction({dataset:{action:'media14-recording-observe',asset:'sample-spill-14'}},{});
  const input=form('sample-spill-14',6.25);assert.equal(await f.x.handleSubmit(input,{}),true);assert.equal(f.commands,1);
  const incident=f.full.incidents.find(r=>r.recordingReference?.assetId==='sample-spill-14');assert(incident);assert.equal(incident.recordingReference.offsetSeconds,6.25);assert.equal(incident.recordingReference.kind,'synthetic-training');
  assert.equal(incident.recordingReference.live,false);assert.equal(incident.isDemo,true);assert.match(incident.location,/not Aquaverse/);
  assert.match(f.opened.body,/Linked sample recording/);assert.match(f.opened.body,/data-r14-offset="6.25"/);assert.match(f.opened.body,/spill-demo\.mp4/);
  await f.x.handleAction({dataset:{action:'p12-case',id:incident.id}},{});assert.match(f.opened.body,/data-r14-offset="6.25"/);
  assert.equal(f.full.assets.find(a=>a.id==='PUMP-014').status,'On hold');
});

test('An out-of-range timestamp reaches validation and leaves the observation form unsaved',async()=>{
  const f=fixture();await f.x.handleAction({dataset:{action:'media14-recording-observe',asset:'sample-spill-14'}},{});
  const input=form('sample-spill-14',100);await f.x.handleSubmit(input,{});
  assert.equal(f.commands,0);assert.match(input.error.textContent,/within|timestamp|offset/i);assert.equal(input.dataset.submitting,'false');assert.equal(submit.disabled,false);
});
