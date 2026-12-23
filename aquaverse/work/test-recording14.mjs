import assert from 'node:assert/strict';
import fs from 'node:fs';
import {seed,execute,visible} from './model.mjs';
import {normalizeRegistry,migrateOperations} from './operations12.mjs';
import {RECORDING_SAMPLES14,validateRecordingReference14} from './recording-samples14.mjs';

const registry=JSON.parse(fs.readFileSync(new URL('../restoration/original-registry.json',import.meta.url)));
const departments=JSON.parse(fs.readFileSync(new URL('./departments11.json',import.meta.url)));
const templates=Object.fromEntries(departments.map(d=>[d.id,[['Clear shift assignment','Record the result','Learn safely']]]));
normalizeRegistry(registry,departments);
let state=migrateOperations(seed('demo'),registry,departments,templates),checks=0;
const actor=id=>state.people.find(p=>p.id===id);
const createPayload=reference=>({title:'Sample: visible spill observation',description:'Review of the synthetic sample only; not an actual park incident.',location:'Illustrative indoor public area',category:'Security',recordingReference:reference});
const run=(who,action,payload,id=crypto.randomUUID())=>{const result=execute(state,actor(who),{id,action,payload});state=result.state;return result.result;};
function check(name,fn){fn();checks++;console.log('PASS',name);}

check('Only the two known examples can be attached to a case',()=>{assert.equal(RECORDING_SAMPLES14.length,2);const count=state.incidents.length;assert.throws(()=>run('mali','incident.create',createPayload({assetId:'../../private.mp4',offsetSeconds:0})),/Unknown demonstration recording/);assert.equal(state.incidents.length,count);});
check('NaN, infinity, negative, missing and out-of-range offsets are rejected',()=>{for(const offsetSeconds of [NaN,Infinity,-1,10.01,undefined,'2.5'])assert.throws(()=>run('mali','incident.create',createPayload({assetId:'sample-spill-14',offsetSeconds})),/finite number within/);});
check('Payload cannot turn a sample into a live source or change its duration',()=>{const r=validateRecordingReference14({assetId:'sample-spill-14',offsetSeconds:2.5,kind:'live',live:true,durationSeconds:999,sourceUrl:'https://untrusted.example/'});assert.equal(r.kind,'synthetic-training');assert.equal(r.live,false);assert.equal(r.durationSeconds,10);assert.equal(r.annotation,'manual-timed-box');assert.equal(r.sourceUrl,undefined);});
let sampleCase;
check('Valid reference survives the canonical incident and role-visible projection',()=>{sampleCase=run('mali','incident.create',createPayload({assetId:'sample-spill-14',offsetSeconds:4.75}));assert.equal(sampleCase.recordingReference.offsetSeconds,4.75);assert.equal(sampleCase.isDemo,true);assert.equal(visible(state,actor('EMP-066'),'demo').incidents.find(r=>r.id===sampleCase.id).recordingReference.assetId,'sample-spill-14');assert.equal(visible(state,actor('mali'),'demo').incidents.find(r=>r.id===sampleCase.id).recordingReference.kind,'synthetic-training');});
check('Recording reference does not widen case permissions',()=>{const r=run('mali','incident.create',{...createPayload({assetId:'sample-lobby-14',offsetSeconds:31.04}),restricted:true});assert.ok(!visible(state,actor('EMP-067'),'demo').incidents.some(x=>x.id===r.id));assert.ok(visible(state,actor('EMP-066'),'demo').incidents.some(x=>x.id===r.id));});
check('Acknowledgement, assignment, resolution and independent closure preserve the reference',()=>{run('EMP-066','incident.acknowledge',{id:sampleCase.id,note:'Reviewing the labelled sample.'});run('EMP-066','incident.assign',{id:sampleCase.id,assigneeId:'EMP-067',note:'Review the training observation.'});run('EMP-067','incident.resolve',{id:sampleCase.id,note:'Training observation reviewed; no real operational change.'});assert.throws(()=>run('EMP-067','incident.close',{id:sampleCase.id,note:'Self verification'}),/authorised/);const r=run('EMP-066','incident.close',{id:sampleCase.id,note:'Independent training review complete.'});assert.equal(r.recordingReference.offsetSeconds,4.75);assert.equal(r.status,'Closed');assert.equal(state.assets.find(a=>a.id==='PUMP-014').status,'On hold');});
check('Retrying the same observation command does not create a second case',()=>{const payload=createPayload({assetId:'sample-lobby-14',offsetSeconds:0});run('mali','incident.create',payload,'media-retry-14');const count=state.incidents.length;const duplicate=run('mali','incident.create',payload,'media-retry-14');assert.equal(duplicate.duplicate,true);assert.equal(state.incidents.length,count);});
check('Ordinary reports keep working without a recording reference',()=>{const r=run('mali','incident.create',{title:'Ordinary test case',description:'No recording was supplied.',location:'Test location'});assert.equal(r.recordingReference,undefined);});
check('Both exact end offsets are valid and their source classifications remain distinct',()=>{for(const sample of RECORDING_SAMPLES14){const r=validateRecordingReference14({assetId:sample.id,offsetSeconds:sample.durationSeconds});assert.equal(r.offsetSeconds,sample.durationSeconds);assert.equal(r.kind,sample.kind);assert.equal(r.isDemo,true);assert.equal(r.live,false);}});
console.log(JSON.stringify({checks,status:'passed',scope:'Recording-reference model validation and existing incident lifecycle. No browser or live-camera test is implied.'}));
