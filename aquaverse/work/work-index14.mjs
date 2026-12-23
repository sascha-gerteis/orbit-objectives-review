/* Derived work, never a second writable collection. The caller supplies its role-visible state. */
const CLOSED = new Set(['accepted','completed','closed','cancelled','declined','approved','rejected']);
const queue = value => ({todo:'todo',open:'todo',assigned:'todo',acknowledged:'in_progress','in progress':'in_progress',in_progress:'in_progress',reopened:'in_progress',submitted:'review',resolved:'review','pending approval':'review',returned:'returned'})[String(value||'').toLowerCase()] || (CLOSED.has(String(value||'').toLowerCase())?'closed':'todo');
export const workDeadline = value => !value ? '' : /^\d{4}-\d{2}-\d{2}$/.test(value) ? value+'T23:59:59+07:00' : value;
export function workIndex(state, { people = state.people || [], departments = [], departmentId = '', personId = '' } = {}) {
  const peopleById = new Map(people.map(p=>[p.id,p]));
  const deptFor = (id,fallback='') => peopleById.get(id)?.departmentId || departments.find(d=>d.name===peopleById.get(id)?.department)?.id || fallback;
  const output = [];
  const add = row => {
    const normalized = {...row, key:row.kind+':'+row.id, queue:queue(row.status), due:workDeadline(row.due)};
    normalized.closed = normalized.queue==='closed';
    if ((!departmentId||normalized.departmentId===departmentId) && (!personId||normalized.assigneeId===personId)) output.push(normalized);
  };
  const tasks = state.tasks || [];
  const activeFollowup = incident => tasks.find(t=>!CLOSED.has(String(t.status).toLowerCase()) && t.employeeId===incident.assigneeId && ['reported-incidents','incidents'].includes(t.related?.module) && t.related.id===incident.id && /^Follow up:/i.test(t.title||''));
  for (const t of tasks) {
    const relatedIncident = (state.incidents||[]).find(r=>['reported-incidents','incidents'].includes(t.related?.module)&&t.related.id===r.id);
    add({kind:'task',id:t.id,title:t.title,departmentId:deptFor(t.employeeId),assigneeId:t.employeeId||null,reviewerId:t.reviewerId||null,status:t.status,priority:t.priority||'normal',due:t.due,location:t.location||'',next:'Open task',row:t,related:relatedIncident?{kind:'incident',id:relatedIncident.id,title:relatedIncident.title}:null});
  }
  for (const incident of state.incidents||[]) {
    // Only the explicit same-person Follow up task replaces the active response obligation.
    // Resolution verification always remains a separate obligation, even if a linked task exists.
    if (!['Resolved','Closed'].includes(incident.status) && activeFollowup(incident)) continue;
    const review = incident.status==='Resolved';
    const declaredReviewer = departments.find(d=>d.id===incident.responderDepartmentId)?.leadId;
    const reviewer = review && declaredReviewer!==incident.resolvedBy ? declaredReviewer : null;
    add({kind:'incident',id:incident.id,title:(review?'Verify resolution: ':'')+incident.title,departmentId:incident.responderDepartmentId||deptFor(incident.assigneeId),assigneeId:review?reviewer:incident.assigneeId||null,reviewerId:reviewer,status:incident.status,priority:incident.priority||'normal',due:incident.dueAt||incident.due||'',location:incident.location||'',next:review?'Verify independently':'Open case',row:incident,review});
  }
  for (const patrol of state.patrols||[]) add({kind:'patrol',id:patrol.id,title:patrol.title||patrol.name||'Patrol: '+(patrol.route||patrol.location||patrol.id),departmentId:deptFor(patrol.ownerId,'security'),assigneeId:patrol.ownerId||null,reviewerId:null,status:patrol.status,priority:patrol.priority||'normal',due:patrol.end||patrol.due,location:patrol.location||patrol.route||'',next:'Record checkpoint',row:patrol});
  for (const purchase of state.purchases||[]) add({kind:'purchase',id:purchase.id,title:'Review purchase: '+(purchase.name||purchase.title||purchase.id),departmentId:deptFor(purchase.approverId,'finance'),requestingDepartmentId:purchase.departmentId||'',assigneeId:purchase.approverId||null,reviewerId:purchase.approverId||null,status:purchase.status,priority:purchase.priority||'normal',due:purchase.due,location:purchase.department||'',next:'Review decision',row:purchase});
  const urgency = value => ({critical:0,urgent:0,high:1,normal:2,medium:2,low:3})[value]??2;
  return output.sort((a,b)=>Number(a.closed)-Number(b.closed)||urgency(a.priority)-urgency(b.priority)||(a.due?Date.parse(a.due):Infinity)-(b.due?Date.parse(b.due):Infinity)||a.title.localeCompare(b.title));
}
export function filterWork(rows, filters={}, {people=[],now='2026-12-21T03:30:00.000Z',date='2026-12-21'}={}) {
  const names=new Map(people.map(p=>[p.id,p.name]));
  const search=String(filters.search||'').trim().toLocaleLowerCase();
  return rows.filter(w=>{
    if (filters.status==='open'&&w.closed) return false;
    if (filters.status&& !['open','all'].includes(filters.status)&&w.queue!==filters.status) return false;
    if (filters.department&&w.departmentId!==filters.department) return false;
    if (filters.person&&w.assigneeId!==filters.person) return false;
    if (filters.kind&&w.kind!==filters.kind) return false;
    if (filters.period==='overdue'&&(w.closed||!w.due||!Number.isFinite(Date.parse(w.due))||Date.parse(w.due)>=Date.parse(now))) return false;
    if (filters.period==='today'&&(!w.due||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(w.due))!==date)) return false;
    if (search&&!`${w.title} ${w.id} ${w.location} ${names.get(w.assigneeId)||''} ${names.get(w.reviewerId)||''}`.toLocaleLowerCase().includes(search)) return false;
    return true;
  });
}
