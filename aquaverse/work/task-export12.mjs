/* Export only the already-authorised, already-filtered task rows supplied by the queue. */
export function spreadsheetCell(value){
 const original=String(value??'');
 const safe=/^[\s\uFEFF]*[=+\-@]/.test(original)||/^[\t\r\n]/.test(original)?"'"+original:original;
 return '"'+safe.replaceAll('"','""')+'"';
}
export function bangkokDeadline(value){const instant=Date.parse(value);return Number.isFinite(instant)?new Date(instant+7*3600000).toISOString().slice(0,19)+'+07:00':'';}
export function taskResultsCSV(filteredTasks,people,shifts=[]){
 const byId=new Map(people.map(p=>[p.id,p])),byShift=new Map(shifts.map(s=>[s.id,s]));
 const headers=['task_id','title','employee_id','employee_name','department','reviewer_id','reviewer_name','status','due_bangkok','location'];
 const rows=filteredTasks.map(t=>{const employee=byId.get(t.employeeId),reviewer=byId.get(t.reviewerId);return [t.id,t.title,t.employeeId,employee?.name||t.employeeId,employee?.department||'',t.reviewerId||'',reviewer?.name||t.reviewerId||'Unassigned',t.status,bangkokDeadline(t.due),t.location||byShift.get(t.shiftId)?.location||''];});
 return '\ufeff'+[headers,...rows].map(row=>row.map(spreadsheetCell).join(',')).join('\r\n');
}
