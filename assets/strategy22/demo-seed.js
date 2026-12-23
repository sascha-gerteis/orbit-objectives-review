/* Illustrative starting content for the objectives module: past decisions, employee ideas,
   department operating plans and preview automation rules. Fictional, and shown as sample
   content in the interface. Used only until this browser has saved its own changes. */
(function(root){'use strict';
const H=(scope,dep)=>'hotel|'+scope+'|'+dep,P=dep=>'park|aquaverse|'+dep;
const dec=(id,key,where,at,type,title,reason,result,actor,responsible,due)=>({id:'sample-d-'+id,key,where,at:at+'T09:00:00+07:00',type,title,reason,result,actor,responsible,due,sample:true});
const idea=(id,key,where,at,title,description,by,person,status,reviewNote)=>({id:'sample-i-'+id,key,where,at:at+'T14:00:00+07:00',title,description,by,person,status,reviewNote,sample:true});
const AZ='Azure Bay',decisions=[
 dec(1,H('azure','commercial'),'Commercial · '+AZ,'2026-12-18','Management decision','Move the festive campaign budget to short video','Short-form video brought most of the recorded follower growth in the first half of December.','Follow-up open','Owner','Akarin Rattanakul','2026-12-28'),
 dec(2,H('azure','engineering'),'Engineering · '+AZ,'2026-12-15','Management decision','Service pool pumps before the holiday peak','Two related work orders in one month. Planned service costs less than closing the pool in a full week.','Follow-up open','Owner','Kanokwan Kamol','2026-12-26'),
 dec(3,H('azure','housekeeping'),'Housekeeping · '+AZ,'2026-12-10','Improvement review','Pre-stage linen on each floor before 09:00','Trial on two floors, then compare room release times.','Approved','Owner'),
 dec(4,H('group','company'),'Company objectives · Orbit Hotels','2026-12-02','Goal change','Set December revenue target at 120% of November','High season bookings support a stretch target. Review weekly against closed days.','Target recorded','Owner'),
 dec(5,H('azure','food'),'Food & Beverage · '+AZ,'2026-11-27','Management decision','Trim the lunch menu from 42 to 30 dishes','Slow-moving dishes drove prep waste.','Completed 9 December. Kitchen confirmed the new menu and prep list are in use.','Owner','Warin Suwan','2026-12-09'),
 dec(11,P('marketing'),'Marketing · Aquaverse','2026-12-17','Management decision','Publish one behind-the-scenes video every weekday','Consistent posting supports the 50,000 follower objective.','Follow-up open','Owner','Ananya Prasert','2027-01-08'),
 dec(12,P('engineering'),'Engineering · Aquaverse','2026-12-14','Management decision','Hold two spare slide pumps on site','Lead time for a replacement is longer than the acceptable downtime.','Follow-up open','Owner','Suda Prasert','2026-12-30'),
 dec(13,P('admissions'),'Admissions · Aquaverse','2026-12-11','Improvement review','Open a separate lane for pre-booked tickets','Use the existing east gate at peak arrival time.','Approved','Owner'),
 dec(14,P('company'),'Company objectives · Aquaverse','2026-12-01','Goal change','Set monthly attendance target 15% above November','Based on recorded November daily average.','Target recorded','Owner'),
 dec(15,P('food'),'Food & Beverage · Aquaverse','2026-11-24','Management decision','Add mobile ordering signs near the wave pool','Longest recorded food queue was next to the wave pool.','Completed 5 December. Signs installed and checked by the F&B lead.','Owner','Suda Vongsa','2026-12-05')
],ideas=[
 idea(1,H('azure','commercial'),'Commercial · '+AZ,'2026-12-19','Reply templates for wedding enquiries','Most enquiries ask the same five questions. A template saves about 20 minutes per enquiry and shortens reply time.','Weerawat Sukjai','person-0159','Submitted'),
 idea(2,H('azure','housekeeping'),'Housekeeping · '+AZ,'2026-12-08','Pre-stage linen on each floor before 09:00','Fewer lift trips and earlier room release on high checkout days.','Suthida Sakulchai','person-0070','Approved','Trial on two floors, then compare room release times.'),
 idea(3,H('azure','rooms'),'Front Office · '+AZ,'2026-12-16','Send the parking map before arrival','Guests arriving by car call reception for directions. Adding the map to the arrival message removes those calls.','Wipa Thanasiri','person-0052','Submitted'),
 idea(4,H('azure','engineering'),'Engineering · '+AZ,'2026-11-28','Label spare parts by room type','Technicians lose time matching air-conditioning filters.','Krit Wattanakit','person-0101','Implemented','Labels are in place in the main store.'),
 idea(11,P('marketing'),'Marketing · Aquaverse','2026-12-18','Shared shot list for daily filming','One list for ride teams and marketing avoids filming the same slide twice in a week.','Mali','mali','Submitted'),
 idea(12,P('admissions'),'Admissions · Aquaverse','2026-12-09','Open a separate lane for pre-booked tickets','Pre-booked guests wait behind walk-in payments between 10:00 and 11:30.','Ploy Wongchai','EMP-027','Approved','Use the existing east gate at peak arrival time.'),
 idea(13,P('operations'),'Operations · Aquaverse','2026-12-15','Photo evidence on opening checks','A photo per check point removes the follow-up call to the supervisor.','Ananya Vongsa','EMP-003','Submitted')
];
/* Monthly controllable operating plans in THB: [plan, spent, committed]. */
const hotelPlan={rooms:[180000,121000,18000],housekeeping:[260000,188000,24000],engineering:[340000,251000,62000],security:[95000,61000,8000],food:[210000,149000,31000],people:[150000,84000,22000],purchasing:[60000,35000,5000],guest:[120000,76000,14000],it:[230000,172000,40000],energy:[90000,52000,16000]};
const parkPlan={lifeguards:[210000,142000,18000],water:[320000,236000,45000],services:[280000,197000,26000],sales:[190000,118000,20000],events:[360000,241000,74000],purchasing:[70000,41000,6000],it:[240000,171000,33000]};
const share={azure:1,city:.72,grand:1.35};
const plan=(department,[budget,actual,committed],k,label)=>({id:'plan-'+department,name:'Department operating plan',period:'December 2026',budget:Math.round(budget*k),actual:Math.round(actual*k),committed:Math.round(committed*k),source:label});
function departmentPlans(business,scope,department){
 if(business==='hotel'&&hotelPlan[department]){const k=scope==='group'?share.azure+share.city+share.grand:share[scope];return k?[plan(department,hotelPlan[department],k,'Illustrative controllable spend. Excludes payroll, food cost and utilities, which Finance reports.')]:[];}
 if(business==='park'&&parkPlan[department])return[plan(department,parkPlan[department],1,'Illustrative controllable spend. Not included in the Finance budget register.')];
 return[];
}
const rule=(department,title,condition,action,enabled,matches,lastRun='2026-12-21 06:00',failed=false)=>({department,title,condition,action,enabled,matches,lastRun:enabled?lastRun:'Not run',failed});
const rules={hotel:[
 rule('rooms','Arrivals without a ready room','Room not released two hours before check-in','Alert housekeeping and the duty manager',true,2),
 rule('food','Ingredient below par level','Stock under the daily par','Draft a purchase request for review',true,3),
 rule('finance','Invoice due within five days','Unpaid invoice nears its due date','Add to the payment review list',true,4),
 rule('commercial','Lead without a reply','No reply 24 hours after the enquiry','Remind the lead owner',true,1),
 rule('guest','Low guest rating','Rating of 3 or lower recorded','Open a service recovery task',true,2),
 rule('it','Access review due','Employee leaves or changes role','Create an access review task',false,0)],
park:[
 rule('operations','Opening check missing','Attraction check not recorded by 09:15','Alert the operations supervisor',true,1,'2026-12-21 09:15'),
 rule('lifeguards','Uncovered lifeguard post','Post has no named lifeguard','Alert the lifeguard lead',true,0,'2026-12-21 09:30'),
 rule('water','Water test overdue','No reading for two hours','Create a test task',true,1,'2026-12-21 10:00'),
 rule('engineering','Planned maintenance due','Service date within seven days','Create a maintenance task',true,3),
 rule('marketing','Daily social report','Every day at 18:00','Compile the recorded channel numbers',true,1,'2026-12-20 18:00'),
 rule('retail','Stock below reorder level','Quantity under the reorder point','Draft a purchase request for review',true,2),
 rule('finance','Invoice due within five days','Unpaid invoice nears its due date','Add to the payment review list',true,2),
 rule('people','Certificate expiring','Training expires within 30 days','Notify the employee and manager',true,1,'2026-12-21 06:00',true),
 rule('admissions','Attendance summary','Gates close','Send the daily count to management',false,0)]};
const automation=(business,department,whole)=>(rules[business]||[]).filter(r=>whole||r.department===department).map(({department:_,...r})=>r);
root.OrbitStrategySeed={decisions,ideas,departmentPlans,automation};
})(typeof window!=='undefined'?window:globalThis);
