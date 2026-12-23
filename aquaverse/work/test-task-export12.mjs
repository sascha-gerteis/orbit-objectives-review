import assert from 'node:assert/strict';
import fs from 'node:fs';
import {taskResultsCSV,spreadsheetCell,bangkokDeadline} from './task-export12.mjs';
const people=[{id:'a',name:'A Person',department:'Water Quality'},{id:'b',name:'B Person',department:'Security'},{id:'lead',name:'The Reviewer',department:'Leadership'}],shifts=[{id:'shift-a',location:'Water plant'}];
const records=Array.from({length:37},(_,i)=>({id:'TASK-'+i,title:i===0?'=HYPERLINK("https://example.invalid","test")':'Check '+i,employeeId:i<30?'a':'b',reviewerId:'lead',status:i<25?'todo':'accepted',due:'2026-12-21T11:00:00.000Z',shiftId:'shift-a'}));
const authorised=records.filter(t=>t.employeeId==='a'),filtered=authorised.filter(t=>t.status==='todo'),csv=taskResultsCSV(filtered,people,shifts);
let count=0;function check(label,fn){fn();count++;console.log('PASS',label);}
check('Export contains all 25 filtered rows, not the 20-row visible page',()=>assert.equal(csv.split('\r\n').length,26));
check('Unauthorised assignees and filtered-out statuses are absent',()=>{assert.ok(!csv.includes('"B Person"'));assert.ok(!csv.includes('"accepted"'));assert.ok(!csv.includes('TASK-30'));});
check('Required identity, department, reviewer, location and Bangkok deadline fields exist',()=>{for(const value of ['"employee_id"','"employee_name"','"department"','"reviewer_name"','"due_bangkok"','"location"','"Water Quality"','"The Reviewer"','"Water plant"','2026-12-21T18:00:00+07:00'])assert.ok(csv.includes(value),value);});
check('User-entered formula prefixes are neutralised, including leading whitespace',()=>{for(const input of ['=1+1','+SUM(A1:A2)','-1+2','@SUM(A1:A2)','  =1+1','\t=1+1'])assert.ok(spreadsheetCell(input).startsWith('"\''));assert.ok(csv.includes("'\u003dHYPERLINK"));});
check('CSV quotes, commas and newlines remain within an escaped cell',()=>assert.equal(spreadsheetCell('a,"b"\nc'),'"a,""b""\nc"'));
check('Invalid and missing deadlines remain empty rather than inventing a date',()=>{assert.equal(bangkokDeadline('bad-date'),'');assert.equal(bangkokDeadline(undefined),'');});
check('The download handler calls the same taskRows filter as rendering',()=>{const source=fs.readFileSync(new URL('./experience12.mjs',import.meta.url),'utf8');assert.ok(source.includes("function tasks(){const rows=taskRows()"));assert.ok(source.includes("if(a==='p12-export-tasks'){const rows=taskRows()"));assert.ok(!source.includes('taskResultsCSV(rows.slice'));});
console.log('Filtered task export checks:',count);
