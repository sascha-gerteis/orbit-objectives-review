(function(){'use strict';const A=window.Orbit,t=A.t,e=A.e;
A.reportPeriod=type=>{
 const q=A.ui.route.q;
 if(q.period==='custom')return {start:q.start||A.seed.reportingPeriod.start,end:q.end||A.seed.lastClosedDate};
 return Number(q.period||({daily:1,weekly:7,quarterly:90,annual:365}[type]||30));
};
A.periodControls=type=>{
 const q=A.ui.route.q,value=q.period||String({daily:1,weekly:7,quarterly:90,annual:365}[type]||30),s=A.stats(A.ui.route.scope,A.reportPeriod(type));
 const partial=value!=='custom'&&s.dates.length<Number(value);
 return `<div class="period-bar no-print"><label>${t('Report period','ช่วงรายงาน')}<select data-filter="period" aria-label="${t('Report period','ช่วงรายงาน')}">${[[1,'Last closed day','วันปิดล่าสุด'],[7,'Last 7 closed days','7 วันปิดล่าสุด'],[30,'Last 30 closed days','30 วันปิดล่าสุด'],[90,'Last 90 closed days','90 วันปิดล่าสุด'],[365,'Last 365 closed days','365 วันปิดล่าสุด'],['custom','Choose dates','เลือกวันที่']].map(([v,en,th])=>`<option value="${v}" ${String(v)===value?'selected':''}>${t(en,th)}</option>`).join('')}</select></label>${value==='custom'?`<label>${t('From','จาก')}<input type="date" data-filter="start" value="${e(q.start||A.seed.reportingPeriod.start)}" max="${A.seed.lastClosedDate}"></label><label>${t('To','ถึง')}<input type="date" data-filter="end" value="${e(q.end||A.seed.lastClosedDate)}" max="${A.seed.lastClosedDate}"></label>`:''}<span>${t('Work and room states show the current snapshot.','สถานะงานและห้องพักแสดงภาพรวมปัจจุบัน')}</span></div>${partial?`<div class="scope-note report-coverage">${A.icon('info')}<span>${t('Partial coverage:','ข้อมูลมีไม่ครบช่วง:')} ${s.dates.length} / ${value} ${t('closed days available. Missing days have not been projected or filled in.','วันปิดบัญชีที่มีข้อมูล ไม่ได้คาดการณ์หรือเติมวันที่ไม่มีข้อมูล')}</span></div>`:''}${!s.dates.length?`<div class="scope-note">${A.icon('info')}<span>${t('No closed trading records exist in the selected range. Choose dates between','ไม่มีข้อมูลปิดบัญชีในช่วงนี้ โปรดเลือกวันที่ระหว่าง')} ${A.date(A.seed.reportingPeriod.start)} – ${A.date(A.seed.lastClosedDate)}.</span></div>`:''}`;
};
})();
