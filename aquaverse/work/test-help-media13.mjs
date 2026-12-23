import assert from 'node:assert/strict';
import fs from 'node:fs';
const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};globalThis.sessionStorage=localStorage;
globalThis.location=new URL('https://demo.example/aquaverse/management.html');globalThis.history={replaceState:(_a,_b,url)=>{globalThis.location=new URL(url,location);}};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.document={addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL(url)))});
const {getRegistry,DEPARTMENTS,TEAM_TASKS}=await import('./domain11.mjs');
const {seed,visible}=await import('./model.mjs');const {migrateOperations}=await import('./operations12.mjs');const {createExperience}=await import('./experience12.mjs');
const state=migrateOperations(seed('demo'),getRegistry(),DEPARTMENTS,TEAM_TASKS);let role='mgr',section='Today',html='';
const context={getState:()=>visible(state,state.people.find(p=>p.id===role),'demo'),getLang:()=> 'en',getSection:()=>section,getTab:()=>'',go:x=>section=x,render:()=>{},openModal:(_title,body)=>html=body,closeModal:()=>{},toast:()=>{}};
for(const [id,page,clip] of [['mgr','management','owner'],['mali','team','team']]){
 role=id;section='Today';location=new URL('https://demo.example/aquaverse/'+page+'.html');const x=createExperience(context);x.openHelp();
 assert.ok(html.includes('release13-park-'+clip+'.mp4'));assert.ok(html.includes('release13-park-'+clip+'.vtt'));assert.ok(html.includes('Release 13 captioned screenshot orientation'));assert.ok(html.includes('0:21'));assert.ok(!html.includes('release12-park-'));
 for(const ext of ['.mp4','.jpg','.vtt'])assert.ok(fs.existsSync(new URL('../../videos/release13-park-'+clip+ext,import.meta.url)));
 console.log('PASS',page,'current orientation sources, captions, chapters and local files');
 await x.handleAction({dataset:{action:'p12-nav',section:id==='mgr'?'Money':'My Tools',panel:'foc'}},{});x.openHelp();assert.ok(html.includes('shared12/videos/staff-foc.mp4'));assert.ok(html.includes('Financial workflow reference recorded in release 12'));console.log('PASS',page,'specialized financial reference stays labeled');
}
