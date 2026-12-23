/* Work answers use the same derived index as Tasks and employee profiles. */
import {answerParkQuestion as previousAnswer,safeAssistantContext13} from './assistant13.mjs';
import {workIndex,filterWork} from './work-index14.mjs';
import {DEPARTMENTS} from './domain11.mjs';
import {DEMO_DATE,DEMO_NOW} from './operations12.mjs';
export {safeAssistantContext13};

const words=value=>String(value||'').normalize('NFKC').toLocaleLowerCase().replace(/[’']/g,'').trim();
const escaped=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function answerParkQuestion(question,options={}){
  const earlier=previousAnswer(question,options);
  // Preserve every specialist answer, period guard and permission denial.
  if(!earlier.supported||!/^\d+ matching open tasks$/.test(earlier.title||''))return earlier;
  const s=options.state,q=words(question),people=s.demoPeople||s.people||[],actor=s.actor;
  const named=people.filter(p=>[p.name,p.nameTh,p.id].filter(Boolean).some(value=>q.includes(words(value))||words(value).split(' ').some(part=>part.length>3&&new RegExp('(^|[^a-z])'+escaped(part)+'(?=$|[^a-z])').test(q))));
  const department=DEPARTMENTS.find(d=>q.includes(words(d.name))||new RegExp('(^|[^a-z])'+escaped(d.id)+'(?=$|[^a-z])').test(q));
  const mine=/\b(my|me|i|mine)\b|ของฉัน|ของผม/.test(q);
  let rows=filterWork(workIndex(s,{people,departments:DEPARTMENTS}),{status:'open',department:department?.id||'',period:/overdue|late|เกินกำหนด/.test(q)?'overdue':'all'},{people,now:DEMO_NOW,date:DEMO_DATE});
  if(mine)rows=rows.filter(w=>w.assigneeId===actor.id);
  if(named.length)rows=rows.filter(w=>named.some(p=>p.id===w.assigneeId));
  if(/review|approv|decision|อนุมัติ/.test(q))rows=rows.filter(w=>w.queue==='review');
  const name=id=>people.find(p=>p.id===id)?.name||id||'Unassigned';
  const date=value=>value?new Date(value).toLocaleString('en-GB',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'not recorded';
  return {...earlier,title:rows.length+' matching open work items',lines:rows.slice(0,6).map(w=>`${w.title} · ${name(w.assigneeId)} · ${String(w.status).replaceAll('_',' ')} · due ${date(w.due)}${w.reviewerId?' · reviewer '+name(w.reviewerId):''} (${w.kind}:${w.id}).`).concat(!rows.length?['No work matches this question in your visible workspace.']:[]).concat(rows.length>6?['Showing the six highest-priority matches. The Tasks list uses this same work index.']:[]).concat('Assignments, incident response, patrols and purchase decisions keep their original records. Task acceptance does not close a case or release an attraction.'),metrics:[['Matching work',String(rows.length)],['Urgent',String(rows.filter(w=>w.priority==='urgent').length)],['Awaiting review',String(rows.filter(w=>w.queue==='review').length)]],sources:rows.slice(0,6).map(w=>w.kind+':'+w.id)};
}
