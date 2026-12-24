import assert from 'node:assert/strict';
import fs from 'node:fs';
import {workIndex,filterWork} from './work-index14.mjs';
import {seed,execute,visible} from './model.mjs';
import {migrateOperations,DEMO_DATE,DEMO_NOW} from './operations12.mjs';

const memory=new Map();
globalThis.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
globalThis.sessionStorage=localStorage;
globalThis.location=new URL('https://demo.example/aquaverse/management.html');
globalThis.history={replaceState:(_a,_b,url)=>{globalThis.location=new URL(url,location);}};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.dispatchEvent=()=>{};
globalThis.document={addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL(url)))});
const {getRegistry,DEPARTMENTS,TEAM_TASKS,setOperationalSnapshots}=await import('./domain11.mjs');
let full=migrateOperations(seed('demo'),getRegistry(),DEPARTMENTS,TEAM_TASKS);setOperationalSnapshots(full);
const actor=id=>full.people.find(p=>p.id===id),all=()=>workIndex(full,{people:full.people,departments:DEPARTMENTS});
let checks=0;const check=(label,fn)=>{fn();checks++;console.log('PASS',label);};
const command=(id,action,payload)=>{const result=execute(full,actor(id),{id:crypto.randomUUID(),action,payload});full=result.state;return result.result;};


await import('../../assets/strategy22/model.js');await import('../../assets/strategy22/ui.js');const {context}=await import('../../assets/strategy22/park.mjs');const M=window.OrbitStrategyModel,U=window.OrbitStrategyUI;
const manager=visible(full,actor('mgr'),'demo'),work=workIndex(manager,{people:manager.people,departments:DEPARTMENTS});const contexts=[];
for(const d of [{id:'company',name:'Company objectives'},...DEPARTMENTS]){const c=context(d.id,manager,work,true);contexts.push(c);assert(U.render(c).includes('data-ost-context'));assert(M.goals(c).length);for(const tab of ['goals','budget','decisions','flow','automation','knowledge','ideas']){const h=U.panelContent(c,tab);assert(!h.includes('NaN'),d.id+'/'+tab);assert(h.includes('ost-panel-body'));}if(d.id==='company'){assert.equal(c.linkedGoals.length,18);assert(U.panelContent(c,'goals').includes('Linked department objectives'));}else{const p=full.people.find(x=>x.departmentId===d.id&&x.level!=='manager');if(p){const s=visible(full,p,'demo'),staff=context(d.id,s,workIndex(s,{people:s.people,departments:DEPARTMENTS}),false);assert.equal(M.goals(staff)[0].value,M.goals(c)[0].value,d.id);assert(!U.render(staff).includes('Edit target'));assert(!U.panelContent(staff,'goals').includes('data-tab="budget"'));}}console.log('PASS',d.id);}
const c=contexts.find(x=>x.department==='marketing'),p=actor('mali'),s=visible(full,p,'demo'),staff=context('marketing',s,workIndex(s,{people:s.people,departments:DEPARTMENTS}),false),g=M.goals(c)[0];M.saveGoal(c,g,g.id,55000,'Gain 55,000 followers','Demo decision');assert.equal(M.goals(staff)[0].target,55000);M.saveIdea(staff,'One content calendar','Avoid repeated uploads of the same schedule.');const idea=M.scopedState(c).ideas[0];M.reviewIdea(c,idea.id,'Approved','Review approved');assert.equal(M.scopedState(staff).ideas[0].status,'Approved');{const f=M.progress(g).forecast;assert(Number.isFinite(f)&&f>g.value,'follower goal projects a deadline result')};console.log('PASS park department and employee goals, all planning panels, persisted target and idea handoff');
