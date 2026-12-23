/* ORBIT 5.0: shared release shell, executive summaries and focused navigation. */
(function () {
  'use strict';
  const A = window.Orbit, e = A.e, t = A.t, H = A.actionHandlers;
  A.VERSION = '6.0.1';
  const scope = () => A.ui.route?.scope || 'group';
  const q = () => A.ui.route?.q || {};
  const rows = (key, s = scope()) => A.scoped(key, s);
  const closedEnd = () => A.seed.lastClosedDate || A.seed.reportingPeriod?.end || A.today();
  const shift = (date, days) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
  const inPeriod = (r, days = 30, end = closedEnd()) => r.date && r.date >= shift(end, 1 - days) && r.date <= end;
  const sum = A.sum;
  const m = n => A.money(n, true);
  const go = (label, page, sub = '', query = {}, icon = '', kind = 'secondary') => A.button(label, 'v5-go', {kind, icon, attrs: `data-page="${e(page)}" data-sub="${e(sub)}" data-query="${e(JSON.stringify(query))}"`});
  const card = (title, note, content, action = '') => `<section class="card v5-card"><header class="v5-card-head"><div><h2>${e(title)}</h2>${note ? `<p>${e(note)}</p>` : ''}</div>${action}</header>${content}</section>`;
  const hint = text => `<p class="v5-meta">${e(text)}</p>`;
  H['v5-go'] = node => { A.navigate(scope(), node.dataset.page, node.dataset.sub || '', JSON.parse(node.dataset.query || '{}')); return true; };
  H['v5-set'] = node => { A.filter(node.dataset.key, node.dataset.value); return true; };
  A.v5Shared = {shift, inPeriod, closedEnd, go, card};

  function trendSvg(values, labels, format, label, color = '#26775e', minZero = true) {
    if (!values.length) return A.empty(t('No records for this period','ไม่มีข้อมูลในช่วงนี้'), '', 'report');
    const w = 720, h = 230, left = 56, top = 14, right = 16, bottom = 35;
    const min = minZero ? 0 : Math.min(...values) * .9, max = Math.max(1, ...values) * 1.08, span = max - min || 1;
    const x = i => left + (w - left - right) * i / Math.max(1, values.length - 1), y = v => top + (max - v) / span * (h - top - bottom);
    const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const ticks = [0, .5, 1].map(f => min + (max - min) * f);
    return `<svg class="v5-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${e(label)}"><title>${e(label)}</title><desc>${e(labels.map((s, i) => `${s}: ${format(values[i])}`).join('; '))}</desc>${ticks.map(v => `<line x1="${left}" x2="${w-right}" y1="${y(v)}" y2="${y(v)}" stroke="#e5ebe7"/><text x="${left - 9}" y="${y(v) + 4}" text-anchor="end">${e(format(v))}</text>`).join('')}<path d="${d} L${x(values.length-1)},${h-bottom} L${left},${h-bottom} Z" fill="${color}" opacity=".08"/><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${[0, Math.floor((values.length-1)/2), values.length-1].map((i,n) => `<text x="${x(i)}" y="${h - 10}" text-anchor="${n === 0 ? 'start' : n === 2 ? 'end' : 'middle'}">${e(A.date(labels[i]))}</text>`).join('')}<circle cx="${x(values.length-1)}" cy="${y(values.at(-1))}" r="4" fill="${color}"/></svg>`;
  }
  A.v5TrendSvg = trendSvg;
  const segments = (items, active, key) => `<div class="v5-segments" role="group" aria-label="${e(key)}">${items.map(([id, en, th]) => `<button data-action="v5-set" data-key="${e(key)}" data-value="${e(id)}" aria-pressed="${id===active}" class="${id===active?'active':''}">${t(en,th)}</button>`).join('')}</div>`;
  function performance() {
    const days = [7,30,90].includes(Number(q().days)) ? Number(q().days) : 30;
    const stats = A.stats(scope(), days), metric = ['revenue','occupancy','work'].includes(q().chart) ? q().chart : 'revenue';
    const controls = segments([['revenue','Revenue','รายได้'],['occupancy','Occupancy','เข้าพัก'],['work','Work','งาน']], metric, 'chart');
    const daysControl = `<select class="v5-small-select" data-filter="days" aria-label="${t('Chart period','ช่วงเวลาของกราฟ')}">${[7,30,90].map(n=>`<option value="${n}" ${days===n?'selected':''}>${n} ${t('closed days','วันปิดบัญชี')}</option>`).join('')}</select>`;
    let body;
    if (metric === 'work') {
      const tasks = rows('tasks'), states = [['open','To do','รอดำเนินการ','#86a89b'],['in_progress','In progress','กำลังดำเนินการ','#4b87ad'],['blocked','Blocked','ติดขัด','#b58136'],['review','For inspection','รอตรวจ','#8e7bb2'],['completed','Accepted','ตรวจรับแล้ว','#26775e']];
      const groups=states.map(([id,en,th,color])=>({id,label:t(en,th),color,count:tasks.filter(x=>x.status===id||(id==='completed'&&x.status==='done')).length}));
      const total=groups.reduce((n,x)=>n+x.count,0);
      body = `<div class="v5-work-chart"><strong>${A.n(total)}<small>${t('tasks in this snapshot','งานในข้อมูลตัวอย่าง')}</small></strong><div class="v5-stacked" role="img" aria-label="${e(groups.map(x=>x.label+': '+x.count).join(', '))}">${groups.filter(x=>x.count).map(x=>`<i style="width:${total?x.count/total*100:0}%;background:${x.color}"></i>`).join('')}</div><div class="v5-legend">${groups.map(x=>`<button data-action="v5-go" data-page="work" data-query="${e(JSON.stringify({status:x.id}))}"><i style="background:${x.color}"></i><span>${e(x.label)}</span><b>${A.n(x.count)}</b></button>`).join('')}</div></div>${hint(t('Current work status · completion follows the recorded acceptance workflow.','สถานะงานปัจจุบัน · งานเสร็จหลังผ่านขั้นตอนตรวจรับ'))}`;
    } else {
      const values=stats.dates.map(d=>{const rs=stats.rows.filter(x=>x.date===d);return metric==='revenue'?sum(rs,'totalRevenue'):sum(rs,'availableRoomNights')?sum(rs,'soldRoomNights')/sum(rs,'availableRoomNights')*100:0});
      const overall=metric==='revenue'?m(stats.revenue):A.pct(stats.occupancy);
      body = `<div class="v5-chart-value"><strong>${overall}</strong><span>${t(metric==='revenue'?'Recorded revenue':'Weighted room occupancy',metric==='revenue'?'รายได้ที่บันทึก':'อัตราเข้าพักถ่วงน้ำหนัก')}</span></div>${trendSvg(values,stats.dates,metric==='revenue'?m:x=>A.n(x,0)+'%',t(metric==='revenue'?'Daily revenue':'Daily occupancy',metric==='revenue'?'รายได้รายวัน':'การเข้าพักรายวัน'))}${hint(`${A.date(stats.dates[0])} – ${A.date(stats.dates.at(-1))} · ${t('Closed daily records','ข้อมูลปิดบัญชีรายวัน')}`)}`;
    }
    return card(t('Performance at a glance','ผลการดำเนินงานโดยสรุป'),'', `<div class="v5-chart-controls">${controls}${metric==='work'?'':daysControl}</div>${body}`);
  }
  function priorities() {
    const sorted=A.activeTasks(scope()).sort(A.taskSort), seen=new Set(), top=sorted.filter(x=>{const k=scope()==='group'?x.title:x.id;if(seen.has(k))return false;seen.add(k);return true}).slice(0,3);
    return card(t('Needs attention','เรื่องที่ต้องดูแล'),t('Owner and next action','ผู้รับผิดชอบและงานถัดไป'),`<div class="v5-priorities">${top.map(x=>`<button data-action="task" data-id="${e(x.id)}"><span class="v5-priority-title"><strong>${e(t(x.title,x.titleTh))}</strong>${A.badge(t(x.priority,x.priority==='critical'?'เร่งด่วน':x.priority==='high'?'สำคัญ':'ปกติ'),A.priorityTone(x.priority))}</span><span class="v5-person-line">${A.avatar(x.assigneeId)}<span>${e(A.personName(x.assigneeId))}<small>${e(A.scopeName(x.propertyId))} · ${A.date(x.dueAt)} ${A.time(x.dueAt)}</small></span></span></button>`).join('')||hint(t('No open priorities.','ไม่มีงานสำคัญที่เปิดอยู่'))}</div>`,go(t('All work','งานทั้งหมด'),'work','',{status:'active'}));
  }
  function propertyCards() {
    return `<div class="v5-property-grid">${A.properties().map(p=>{const s=A.stats(p.id);return `<button class="card v5-property" data-action="property" data-id="${e(p.id)}"><img src="${e(A.assetSrc('model-'+p.id)||'models/posters/'+p.id+'.jpg')}" alt="${e(p.name)} 3D architectural model" loading="lazy"><span class="v5-property-info"><span class="v5-meta">${p.roomCount} ${t('rooms','ห้อง')} · ${'★'.repeat(p.stars)}</span><strong>${e(t(p.name,p.nameTh))}</strong><span class="v5-property-metrics"><span><b>${A.pct(s.occupancy)}</b>${t('occupancy','เข้าพัก')}</span><span><b>${m(s.revenue)}</b>${t('revenue · 30d','รายได้ · 30 วัน')}</span></span></span>${A.icon('chevron')}</button>`}).join('')}</div>`;
  }
  function modelCard(p) {
    const open=q().explore==='1';
    return card(t('Explore the property','สำรวจโรงแรม'),t('Rooms, facilities and operational areas','ห้องพัก สิ่งอำนวยความสะดวก และพื้นที่ปฏิบัติงาน'),open?`<div id="property-model" class="model-mount" data-property="${e(p.id)}"><img class="model-fallback" src="${e(A.assetSrc('model-'+p.id)||'models/posters/'+p.id+'.jpg')}" alt="${e(p.name)} 3D model"></div>`:`<button class="v5-model-poster" data-action="release-explore" aria-label="${e(t('Explore '+p.name+' in 3D','สำรวจ '+p.nameTh+' แบบ 3D'))}"><img src="${e(A.assetSrc('model-'+p.id)||'models/posters/'+p.id+'.jpg')}" alt="${e(p.name)} architectural model"><span>${A.icon('expand')} ${t('Open 3D explorer','เปิดแบบจำลอง 3D')}</span></button>`,A.button(open?t('Close 3D','ปิด 3D'):t('Explore 3D','สำรวจ 3D'),'release-explore',{icon:open?'close':'expand'}));
  }
  function latestFollowers(s=scope()) {
    const map=new Map();for(const r of rows('followerSnapshots',s).filter(x=>x.date<=closedEnd())){const key=r.propertyId+'|'+r.channel;if(!map.has(key)||map.get(key).date<r.date)map.set(key,r)}return [...map.values()];
  }
  A.v5LatestFollowers=latestFollowers;
  function pulse() {
    const tab=['marketing','guests','food','rooms'].includes(q().pulse)?q().pulse:'marketing';
    let content='';
    if(tab==='marketing'){
      const f=latestFollowers(),channels=[...new Set(f.map(x=>x.channel))],social=rows('socialMetrics').filter(x=>inPeriod(x)),im=sum(social,'impressions'),sp=sum(social,'spend');
      content=`<div class="v5-audience">${channels.map(ch=>`<div><span>${e(ch)}</span><strong>${A.n(sum(f.filter(x=>x.channel===ch),'followers'))}</strong><small>${t('followers','ผู้ติดตาม')}</small></div>`).join('')}</div><div class="v5-inline-stats"><span>${t('Ad spend','ค่าโฆษณา')} <b>${m(sp)}</b></span><span>${t('Impressions','การแสดงผล')} <b>${A.n(im)}</b></span><span>CTR <b>${A.pct(im?sum(social,'clicks')/im*100:0)}</b></span></div>${go(t('Marketing dashboard','แดชบอร์ดการตลาด'),'departments','commercial',{tab:'channels'},'megaphone')}`;
    }else if(tab==='guests'){
      const r=rows('guestFeedback').filter(x=>inPeriod(x,30,A.today())),avg=r.length?sum(r,'rating')/r.length:0,groups=[['Positive','บวก',r.filter(x=>x.rating>=4).length,'#26775e'],['Neutral','กลาง',r.filter(x=>x.rating===3).length,'#b19057'],['Negative','ลบ',r.filter(x=>x.rating<=2).length,'#bc6b62']];
      content=`<div class="v5-chart-value"><strong>${r.length?A.n(avg,1):'—'}<small> / 5</small></strong><span>${r.length} ${t('reviews · latest 30 days','รีวิว · 30 วันล่าสุด')}</span></div><div class="v5-stacked" role="img" aria-label="${e(groups.map(g=>g[0]+': '+g[2]).join(', '))}">${groups.map(g=>`<i style="width:${r.length?g[2]/r.length*100:0}%;background:${g[3]}"></i>`).join('')}</div><div class="v5-inline-stats">${groups.map(g=>`<span>${t(g[0],g[1])} <b>${A.n(r.length?g[2]/r.length*100:0,0)}%</b></span>`).join('')}</div>${hint(t('Sentiment uses rating bands; open reviews for the guest’s comments.','ความรู้สึกจัดกลุ่มจากคะแนน เปิดรีวิวเพื่ออ่านความคิดเห็น'))}${go(t('Guest reviews & follow-up','รีวิวและการติดตามแขก'),'departments','guest',{tab:'feedback'},'smile')}`;
    }else if(tab==='food'){
      const best=rows('menuItems').filter(x=>x.category!=='Drinks'&&x.category!=='Catering'&&x.salesYesterday>0).sort((a,b)=>b.salesYesterday-a.salesYesterday||b.price-a.price).slice(0,3);
      content=`<div class="v5-best-list">${best.map((x,i)=>`<button data-action="record" data-collection="menuItems" data-id="${e(x.id)}"><b class="v5-rank">${i+1}</b>${A.assetSrc(x.mediaId)||x.imageUrl?`<img src="${e(A.assetSrc(x.mediaId)||x.imageUrl)}" alt="${e(x.name)}" loading="lazy">`:''}<span><strong>${e(t(x.name,x.nameTh))}</strong><small>${e(A.scopeName(x.propertyId))} · ${A.n(x.salesYesterday)} ${t('sold','ขาย')}</small></span><b>${m(x.price*x.salesYesterday)}</b></button>`).join('')}</div>${hint(t('Ranked by recorded units yesterday · reference food photos.','จัดอันดับตามจำนวนขายเมื่อวาน · ภาพอ้างอิงอาหาร'))}${go(t('Food & beverage dashboard','แดชบอร์ดอาหารและเครื่องดื่ม'),'departments','food',{tab:'today'},'food')}`;
    }else{
      const rs=rows('rooms'),groups=[['Occupied','มีผู้เข้าพัก',rs.filter(x=>x.occupancyStatus==='occupied').length],['Vacant & inspected','ว่างและตรวจแล้ว',rs.filter(x=>x.occupancyStatus!=='occupied'&&x.operationalStatus!=='out_of_order'&&(x.status==='ready'||x.housekeepingStatus==='inspected')).length],['Out of order','ปิดซ่อม',rs.filter(x=>x.operationalStatus==='out_of_order'||x.status==='out_of_order').length]];
      content=`<div class="v5-audience">${groups.map(x=>`<div><span>${t(x[0],x[1])}</span><strong>${A.n(x[2])}</strong><small>${t('rooms','ห้อง')}</small></div>`).join('')}</div>${hint(t('Snapshot room condition is separate from closed-day occupancy.','สภาพห้องปัจจุบันแยกจากอัตราเข้าพักของวันปิดบัญชี'))}${go(t('Room readiness','ความพร้อมห้องพัก'),'departments','rooms',{tab:'rooms'},'bed')}`;
    }
    return card(t('Business pulse','ภาพรวมธุรกิจ'),t('One area at a time','เลือกดูทีละด้าน'),`${segments([['marketing','Marketing','การตลาด'],['guests','Guests','แขก'],['food','Best sellers','เมนูขายดี'],['rooms','Rooms','ห้องพัก']],tab,'pulse')}<div class="v5-pulse-body">${content}</div>`);
  }
  A.home=()=>{
    const p=A.prop(scope());
    return A.heading(t('Management overview','ภาพรวมผู้บริหาร'),p?t(p.fullName,p.nameTh):t('Your hotel portfolio','ภาพรวมกลุ่มโรงแรม'),`${t('Operating snapshot','ข้อมูลปฏิบัติงาน')} ${A.date(A.today())} · ${t('Financial summary: last 30 closed days','สรุปการเงิน: 30 วันปิดบัญชีล่าสุด')}`,A.button(t('Meeting brief','สรุปประชุม'),'prepare-meeting',{icon:'report'}))+
      `<div class="v5-home">${A.kpis(scope())}<div class="v5-overview-grid">${performance()}${priorities()}</div><section class="v5-section"><div class="v5-section-head"><h2>${t(p?'Property overview':'Your hotels',p?'ภาพรวมโรงแรม':'โรงแรมของคุณ')}</h2>${go(t('Organization chart','ผังองค์กร'),'people','',{tab:'organization'},'people')}</div>${p?modelCard(p):propertyCards()}</section>${pulse()}<div class="v5-quick-actions">${go(t('Reservations','การจอง'),'reservations','',{},'bed')}${go(t('Handover & coordination','ส่งต่องานและประสานงาน'),'coordination','',{},'link')}${go(t('Inspections','การตรวจคุณภาพ'),'inspections','',{},'check')}${go(t('All departments','ทุกแผนก'),'departments','',{},'grid')}${go(t('Staff workspaces','พื้นที่พนักงาน'),'staff','',{tab:'select'},'people')}${go(t('Ask ORBIT','ถาม ORBIT'),'assistant','',{},'message')}</div></div>`;
  };

  const oldDeptNav=A.departmentNav;
  A.departmentNav=r=>`<div class="v5-sidebar-ops"><div class="nav-label">${t('Hotel operations','การปฏิบัติงาน')}</div>${[['reservations','Reservations','การจอง','bed'],['coordination','Handover & coordination','ส่งต่องานและประสานงาน','link'],['inspections','Inspections','การตรวจคุณภาพ','check'],['calendar','Calendar','ปฏิทิน','calendar']].map(([id,en,th,icon])=>`<a class="nav-item ${r.page===id?'active':''}" href="#/${r.scope}/${id}">${A.icon(icon)}<span>${t(en,th)}</span></a>`).join('')}</div><details class="v5-nav-departments" ${r.page==='departments'?'open':''}><summary>${t('Department shortcuts','ทางลัดแผนก')}</summary>${oldDeptNav(r)}</details>`;
  const directoryGroups=[
    ['Guest journey','การบริการแขก', [['reservations','Reservations','การจอง','bed','reservations'],['rooms','Front office & rooms','ต้อนรับและห้องพัก','bed'],['housekeeping','Housekeeping','แม่บ้าน','check'],['guest','Guest services & events','บริการแขกและอีเวนต์','smile']]],
    ['Property operations','การดำเนินงานโรงแรม', [['engineering','Engineering','วิศวกรรม','wrench'],['security','Security & cameras','รักษาความปลอดภัยและกล้อง','shield'],['food','Food & beverage','อาหารและเครื่องดื่ม','food'],['purchasing','Purchasing & stores','จัดซื้อและคลังสินค้า','box'],['energy','Energy & water','พลังงานและน้ำ','energy']]],
    ['Business & people','ธุรกิจและบุคลากร', [['commercial','Sales & marketing','การขายและการตลาด','megaphone'],['finance','Finance','การเงิน','wallet'],['people','People & culture','บุคลากร','people'],['management','Hotel leadership','ผู้บริหารโรงแรม','building'],['it','Information technology','เทคโนโลยีสารสนเทศ','settings']]],
    ['Working together','การทำงานร่วมกัน', [['coordination','Handover & coordination','ส่งต่องานและประสานงาน','link','coordination'],['inspections','Inspections & QC','ตรวจคุณภาพ','check','inspections'],['calendar','Operations calendar','ปฏิทินปฏิบัติงาน','calendar','calendar'],['people','Organization chart','ผังองค์กร','people','people'],['staff','Employee & manager workspaces','พื้นที่พนักงานและผู้จัดการ','work','staff']]]
  ];
  A.departmentDirectory=()=>A.heading(A.scopeName(),t('Departments & operations','แผนกและการปฏิบัติงาน'),t('Choose the area you need. All three hotels use these workspaces.','เลือกพื้นที่ที่ต้องการ ทั้งสามโรงแรมใช้พื้นที่ทำงานเหล่านี้'))+`<div class="v5-directory">${directoryGroups.map(([en,th,items])=>card(t(en,th),'',`<div class="v5-directory-links">${items.map(([id,en,th,icon,page])=>{const query=page==='staff'?{tab:'select'}:page==='people'?{tab:'organization'}:{};return `<button data-action="v5-go" data-page="${page||'departments'}" data-sub="${page?'':id}" data-query="${e(JSON.stringify(query))}">${A.icon(icon)}<span>${t(en,th)}</span>${A.icon('chevron')}</button>`}).join('')}</div>`)).join('')}</div>`;
  A.v5ReservationsPage=()=>A.v5ReservationsView({scope:scope()});
  A.v5CoordinationPage=()=>A.v5CoordinationView({scope:scope()});
  A.v5InspectionsPage=()=>A.v5InspectionsView({scope:scope()});
  const deptContent=A.departmentContent;
  A.departmentContent=(code,tab)=>{
    if(code==='rooms'&&tab==='reservations')return A.v5ReservationsView({scope:scope()});
    if(code==='commercial'&&tab==='channels')return A.commercialMetrics()+`<details class="v5-source-register"><summary>${t('Browse daily source records','ดูทะเบียนข้อมูลรายวัน')}</summary><p>${t('Full history. The charts above use the selected reporting period.','ประวัติทั้งหมด กราฟด้านบนใช้ช่วงเวลารายงานที่เลือก')}</p>${A.recordsView('socialMetrics')}</details>`;
    return deptContent(code,tab);
  };

  const stages=[['new','New','ใหม่','#98b5a9'],['qualified','Qualified','คัดกรองแล้ว','#6e9e8c'],['awaiting_dates','Dates pending','รอวันที่','#7b9db1'],['proposal','Proposal','เสนอราคา','#4c839b'],['negotiation','Negotiation','เจรจา','#806c9d'],['contracted','Won','สำเร็จ','#26775e'],['closed_lost','Lost','ไม่สำเร็จ','#b88377']];
  const stageKey=r=>r.stage==='closed_won'?'contracted':r.stage;
  A.salesPipeline=()=>{
    const all=rows('leads'),open=all.filter(x=>!['contracted','closed_lost'].includes(stageKey(x))),won=all.filter(x=>stageKey(x)==='contracted'),lost=all.filter(x=>stageKey(x)==='closed_lost');
    const chosen=q().stage||'',mobile=window.matchMedia('(max-width:700px)').matches,view=q().pipelineView||(mobile?'list':'board'),pageSize=mobile?6:10,search=(q().dealSearch||'').toLowerCase();
    const filtered=all.filter(x=>(!chosen||stageKey(x)===chosen)&&(!search||[x.name,x.nextAction,A.personName(x.ownerId)].join(' ').toLowerCase().includes(search)));
    const max=Math.max(1,...stages.map(([id])=>sum(all.filter(x=>stageKey(x)===id),'estimatedValue')));
    const due=open.filter(x=>x.followUpAt&&x.followUpAt.slice(0,10)<=A.today());
    const stats=`<div class="stat-grid">${A.stat(t('Open pipeline','โอกาสขายที่เปิด'),m(sum(open,'estimatedValue')),open.length+' '+t('opportunities','โอกาส'),'trend')}${A.stat(t('Weighted forecast','คาดการณ์ถ่วงน้ำหนัก'),m(sum(open,x=>x.estimatedValue*Math.max(0,Math.min(1,x.probability||0)))),t('Value × probability','มูลค่า × ความน่าจะเป็น'),'report')}${A.stat(t('Closed win rate','อัตราชนะดีลที่ปิด'),won.length+lost.length?A.pct(won.length/(won.length+lost.length)*100):'—',won.length+' '+t('won','สำเร็จ')+' · '+lost.length+' '+t('lost','ไม่สำเร็จ'),'check')}${A.stat(t('Follow-up due','ถึงกำหนดติดตาม'),due.length,t('As of the operating day','ณ วันปฏิบัติงาน'),'clock')}</div>`;
    const chart=card(t('Current pipeline by stage','โอกาสขายแยกขั้นตอน'),t('Open a stage to focus the board. Values are opportunities, not recognized revenue.','เลือกขั้นตอนเพื่อดูบอร์ด มูลค่านี้เป็นโอกาสขาย ไม่ใช่รายได้ที่รับรู้'),`<div class="v5-pipeline-chart">${stages.map(([id,en,th,color])=>{const rs=all.filter(x=>stageKey(x)===id),val=sum(rs,'estimatedValue');return `<button class="${chosen===id?'selected':''}" data-action="v5-set" data-key="stage" data-value="${chosen===id?'':id}"><span>${t(en,th)}<small>${rs.length} ${t('deals','ดีล')}</small></span><span class="v5-pipeline-track"><i style="width:${val/max*100}%;background:${color}"></i></span><b>${m(val)}</b></button>`}).join('')}</div>`);
    const deal=x=>`<button class="v5-deal" data-action="record" data-collection="leads" data-id="${e(x.id)}"><span class="v5-meta">${e(A.scopeName(x.propertyId))} · ${e(x.type||'')}</span><strong>${e(x.name)}</strong><span class="v5-deal-value">${m(x.estimatedValue)}<small>${A.n((x.probability||0)*100)}%</small></span><p>${e(x.nextAction||t('Open this opportunity to set a next action.','เปิดโอกาสขายเพื่อกำหนดขั้นตอนต่อไป'))}</p><span class="v5-person-line">${A.avatar(x.ownerId)}<span>${e(A.personName(x.ownerId))}<small>${A.date(x.followUpAt)}</small></span></span></button>`;
    const boards=stages.filter(([id])=>!chosen||chosen===id).map(([id,en,th,color])=>{const rs=filtered.filter(x=>stageKey(x)===id);return `<section class="v5-board-column"><h3><i style="background:${color}"></i>${t(en,th)} <span>${rs.length}</span></h3>${rs.slice(0,chosen?12:3).map(deal).join('')||hint(t('No opportunities match.','ไม่มีโอกาสขายที่ตรงกัน'))}${rs.length>(chosen?12:3)?A.button(t('View '+rs.length+' opportunities','ดูทั้งหมด '+rs.length+' โอกาส'),'v5-set',{attrs:`data-key="${chosen?'pipelineView':'stage'}" data-value="${chosen?'list':id}"`,kind:'ghost'}):''}</section>`}).join('');
    const pg=Math.max(1,Math.min(Math.ceil(filtered.length/pageSize)||1,Number(q().dealPage)||1));
    return stats+`<div class="v5-section">${chart}</div><section class="v5-section"><div class="v5-section-head"><h2>${t('Opportunity board','กระดานโอกาสขาย')}</h2>${segments([['board','Board','บอร์ด'],['list','List','รายการ']],view,'pipelineView')}</div><div class="toolbar"><input class="v5-search" type="search" placeholder="${t('Find an opportunity…','ค้นหาโอกาสขาย…')}" data-filter="dealSearch" value="${e(q().dealSearch||'')}" aria-label="${t('Search opportunities','ค้นหาโอกาสขาย')}"><select data-filter="stage" aria-label="${t('Sales stage','ขั้นตอนขาย')}"><option value="">${t('All stages','ทุกขั้นตอน')}</option>${stages.map(([id,en,th])=>`<option value="${id}" ${chosen===id?'selected':''}>${t(en,th)}</option>`).join('')}</select></div>${view==='board'?`<div class="v5-sales-board ${chosen?'single':''}">${boards}</div>`:`<div class="v5-deal-list">${filtered.slice((pg-1)*pageSize,pg*pageSize).map(deal).join('')||hint(t('No opportunities match these filters.','ไม่มีโอกาสขายตรงตามตัวกรอง'))}</div><div class="page-pagination"><span>${pg} / ${Math.max(1,Math.ceil(filtered.length/pageSize))}</span><div>${A.button(t('Previous','ก่อนหน้า'),'v5-set',{attrs:`data-key="dealPage" data-value="${pg-1}" ${pg<=1?'disabled':''}`})}${A.button(t('Next','ถัดไป'),'v5-set',{attrs:`data-key="dealPage" data-value="${pg+1}" ${pg*pageSize>=filtered.length?'disabled':''}`})}</div></div>`}</section>`;
  };

  H['release-more']=()=>{A.dialog(t('Workspace menu','เมนูพื้นที่ทำงาน'),`<div class="v5-menu">${[['reservations','Reservations','การจอง','bed'],['coordination','Handover & coordination','ส่งต่องานและประสานงาน','link'],['inspections','Inspections & QC','การตรวจคุณภาพ','check'],['calendar','Calendar','ปฏิทิน','calendar'],['people','Organization chart','ผังองค์กร','people'],['staff','Staff workspaces','พื้นที่พนักงาน','work'],['assistant','Ask ORBIT','ถาม ORBIT','message'],['settings','Settings & backups','ตั้งค่าและสำรองข้อมูล','settings']].map(([page,en,th,icon])=>go(t(en,th),page,'',page==='staff'?{tab:'select'}:page==='people'?{tab:'organization'}:{},icon)).join('')}${A.button(t('English / ไทย','English / ไทย'),'language',{icon:'globe'})}</div>`,'',{type:'v5-menu',size:'small'});return true};
  const oldData=A.dataSettings;
  A.dataSettings=()=>`<section class="card v5-card"><header class="v5-card-head"><div><h2>${t('One release, two workspaces','หนึ่งรุ่น สองพื้นที่ทำงาน')}</h2><p>${t('Executive and team packages use the same records and workflows.','ระบบผู้บริหารและทีมใช้ข้อมูลและขั้นตอนงานชุดเดียวกัน')}</p></div>${A.badge(A.VERSION,'green')}</header><p>${t('Changes are saved in this browser. Use a workspace backup to transfer work between the two websites or devices. Restoring replaces local changes and asks for confirmation.','การแก้ไขบันทึกในเบราว์เซอร์นี้ ใช้สำรองข้อมูลเพื่อย้ายงานระหว่างเว็บไซต์หรืออุปกรณ์ การกู้คืนจะแทนที่การแก้ไขและขอยืนยัน')}</p><div class="v5-quick-actions">${A.button(t('Export workspace','ส่งออกพื้นที่ทำงาน'),'export-backup',{icon:'download'})}${A.button(t('Restore workspace','กู้คืนพื้นที่ทำงาน'),'import-backup',{icon:'upload'})}</div></section><div class="v5-section">${oldData()}</div>`;
  const oldInstall=A.v5Install;
  A.v5Install=()=>{
    oldInstall?.();
    const hydrate=A.hydrateMain;
    A.hydrateMain=()=>{hydrate();document.documentElement.dataset.orbitRelease='5';const node=document.querySelector('.bottom-source>span');if(node)node.textContent=t('Demonstration data · Operating day 17 Dec 2026 · Saved in this browser','ข้อมูลสาธิต · วันปฏิบัติงาน 17 ธ.ค. 2569 · บันทึกในเบราว์เซอร์นี้');document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.classList.contains('v5-nav-departments'))sessionStorage.setItem('orbit-dept-open',d.open?'1':'0')}));};
    // Avoid exposing a stale drawer after navigation between sections.
    const navigate=A.navigate;
    A.navigate=(s,page,sub,query,opts)=>{A.ui.linkAfterTask=null;return navigate(s,page,sub,query,opts)};
    const filter=A.filter;
    A.filter=(key,value)=>{if(['stage','dealSearch','pipelineView'].includes(key))delete A.ui.route.q.dealPage;return filter(key,value)};
    // An open form must not cause this tab to discard another tab's saved work.
    // Keep its DOM intact, adopt the fresh records, and reject a stale write to
    // an externally changed record until the user closes/reopens that form.
    const validSaved=value=>value?.version===3&&value.patches&&typeof value.patches==='object'&&!Array.isArray(value.patches)&&value.created&&typeof value.created==='object'&&!Array.isArray(value.created)&&value.preferences&&typeof value.preferences==='object'&&!Array.isArray(value.preferences);
    const retainActor=saved=>{const r=A.ui.route,person=r?.page==='staff'&&r.q?.tab!=='select'&&A.person(r.q?.staff);if(person)saved.preferences.actorId=person.id;else delete saved.preferences.actorId;return saved};
    const fingerprint=value=>JSON.stringify(value,(_key,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.keys(item).sort().reduce((out,key)=>(out[key]=item[key],out),{}):item);
    const changedRecords=saved=>{
      const records=new Map();
      for(const collection of new Set([...Object.keys(saved.patches||{}),...Object.keys(saved.created||{})])){
        const created=new Map((saved.created?.[collection]||[]).map(row=>[row.id,row])),patches=saved.patches?.[collection]||{};
        for(const id of new Set([...created.keys(),...Object.keys(patches)]))records.set(collection+'\u001f'+id,fingerprint({...created.get(id),...patches[id]}));
      }
      return records;
    };
    let receivingStorage=false;
    const persist=A.persist;
    A.persist=()=>{
      // Rendering a received snapshot may update this tab's scope/actor only.
      // Do not broadcast those local preferences back into another tab's render.
      if(receivingStorage)return true;
      const guard=A.ui.externalStorageGuard;
      if(guard&&A.ui.drawer){
        const current=changedRecords(A.saved),conflict=guard.blocked||[...guard.changed].some(key=>current.get(key)!==guard.records.get(key));
        if(conflict){
          guard.blocked=true;A.saved=retainActor(A.clone(guard.latest));A.invalidateReadCache?.();
          if(!guard.notified){guard.notified=true;A.toast(t('This record changed in another tab. Your stale save was not applied. Close this form and reopen the record to review the latest version.','รายการนี้เปลี่ยนในแท็บอื่น จึงไม่บันทึกแบบฟอร์มเดิม โปรดปิดและเปิดรายการอีกครั้งเพื่อตรวจข้อมูลล่าสุด'),'error');}
          return false;
        }
      }
      const saved=persist();
      if(saved&&guard){guard.latest=A.clone(A.saved);guard.records=changedRecords(A.saved);}
      return saved;
    };
    const render=A.render;
    A.render=()=>{if(!A.ui.drawer)delete A.ui.externalStorageGuard;return render()};
    // New workspace sync uses this guard before adopting a received snapshot.
    // Retain stale legacy-form protection while giving one listener ownership of render.
    A.guardExternalSnapshot=fresh=>{
      if(A.ui.drawer){
        const before=changedRecords(A.saved),after=changedRecords(fresh),guard=A.ui.externalStorageGuard||{changed:new Set(),blocked:false,notified:false};
        for(const key of new Set([...before.keys(),...after.keys()]))if(before.get(key)!==after.get(key))guard.changed.add(key);
        guard.latest=A.clone(fresh);guard.records=after;A.ui.externalStorageGuard=guard;
      }else delete A.ui.externalStorageGuard;
    };
    window.addEventListener('storage',event=>{
      if(A.v8||event.key!==A.STORE||!event.newValue)return;
      try{
        // A queued event may precede a newer update; use the current shared key.
        const fresh=JSON.parse(localStorage.getItem(A.STORE)||event.newValue);if(!validSaved(fresh))return;
        A.guardExternalSnapshot(fresh);
        A.saved=retainActor(fresh);A.invalidateReadCache?.();
        if(!A.ui.drawer){
          const previous=receivingStorage;receivingStorage=true;
          try{A.render()}finally{receivingStorage=previous}
        }
      }catch(_){}
    });
  };
})();
