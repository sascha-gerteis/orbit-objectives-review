/* ORBIT 7: dependency views and accessible presentation, without changing case rules. */
(function () {
  'use strict';
  const A=window.Orbit;if(!A)return;
  const e=A.e,t=A.t,done=s=>['completed','approved','skipped'].includes(s.status);
  A.VERSION='8.0';
  // Persist a clean current store so legacy migration cannot revive cleared edits.
  // Shared workspaces retain the connection layer's server-backup/reset guard.
  if(A.connection?.mode!=='shared'){
    A.actionHandlers['reset-confirm']=()=>{
      const previous=A.saved;
      const language=previous.preferences?.language==='th'?'th':'en';
      A.saved={version:3,patches:{},created:{},preferences:{language,role:'owner',scope:'group'},drafts:{},activity:[],attachments:{},meetings:[]};
      if(!A.persist()){
        A.saved=previous;
        A.invalidateReadCache?.();
        return true;
      }
      A.invalidateReadCache?.();
      location.reload();
      return true;
    };
  }
  A.v7DependencyLevels=function(c){
    const byId=new Map(c.steps.map(s=>[s.id,s])),memo=new Map();
    function level(s,seen=new Set()){
      if(memo.has(s.id))return memo.get(s.id);
      if(seen.has(s.id))return 0;
      const trail=new Set(seen);trail.add(s.id);
      const value=s.dependsOn?.length?1+Math.max(...s.dependsOn.map(id=>byId.has(id)?level(byId.get(id),trail):0)):0;
      memo.set(s.id,value);return value;
    }
    const groups=[];c.steps.forEach(s=>{(groups[level(s)]||=[]).push(s)});return groups.filter(Boolean);
  };
  A.v7CaseMap=function(c){
    const W=A.workflow,ready=new Set(W.readySteps(c).map(s=>s.id)),teams=new Set(c.steps.filter(s=>s.status!=='skipped').map(s=>s.departmentCode));
    const state=s=>{
      if(s.status==='skipped')return t('Not needed','ไม่จำเป็น');
      if(s.status==='approved')return t('Approved','อนุมัติแล้ว');
      if(done(s))return t('Complete','เสร็จแล้ว');
      if(s.status==='blocked'||s.status==='rejected')return t('Needs attention','ต้องตรวจสอบ');
      if(ready.has(s.id))return t('Ready to act','พร้อมดำเนินการ');
      const branch=W.branchState(c,s);
      if(branch==='awaiting_diagnosis')return t('Awaiting diagnosis','รอผลวินิจฉัย');
      if(branch==='awaiting_quotation')return t('Awaiting quotation','รอใบเสนอราคา');
      return t('Waiting for handover','รอส่งมอบงาน');
    };
    return `<details class="v7-flow-map" data-viewport-key="case-map-${e(c.id)}"><summary><span class="v7-flow-symbol">${A.icon('link')}</span><span><strong>${t('See the team handovers','ดูการส่งต่องานของทีม')}</strong><small>${teams.size} ${t('departments','แผนก')} · ${ready.size} ${t(ready.size===1?'step ready now':'steps ready now','ขั้นตอนพร้อมทำ')}</small></span><span class="v7-disclosure-label">${t('View workflow','ดูขั้นตอน')}</span>${A.icon('down')}</summary><div class="v7-flow-inner"><p class="v7-flow-explainer">${t('Steps in the same row can run together when their own requirements are met. Each card shows what it waits for.','งานในแถวเดียวกันทำคู่ขนานได้เมื่อเงื่อนไขพร้อม แต่ละการ์ดแสดงงานที่ต้องรอ')}</p><ol class="v7-flow-levels">${A.v7DependencyLevels(c).map((group,i)=>`<li><span class="v7-flow-level-label">${i===0?t('Start together','เริ่มพร้อมกัน'):t('Then','จากนั้น')}</span><div class="v7-flow-nodes">${group.map(s=>`<button type="button" class="v7-flow-node ${done(s)?'is-done':''} ${s.status==='skipped'?'is-skipped':''} ${ready.has(s.id)?'is-ready':''}" data-action="v7-focus-step" data-id="${e(s.id)}" aria-label="${e(t('Go to step: ','ไปที่ขั้นตอน: ')+t(s.title,s.titleTh))}"><span class="v7-flow-node-state">${A.icon(done(s)?'check':ready.has(s.id)?'play':'clock')}${e(state(s))}</span><strong>${e(t(s.title,s.titleTh))}</strong><span class="v7-flow-person">${A.avatar(s.assigneeId)}<span>${e(A.personName(s.assigneeId))}</span></span>${s.dependsOn?.length?`<small class="v7-flow-prerequisite">${t('After: ','หลังจาก: ')}${e(s.dependsOn.map(id=>c.steps.find(x=>x.id===id)?.title||id).join(' + '))}</small>`:`<small class="v7-flow-prerequisite">${t('No earlier step required','เริ่มได้โดยไม่ต้องรองานก่อนหน้า')}</small>`}</button>`).join('')}</div></li>`).join('')}</ol></div></details>`;
  };
  const previous=A.v6CasesPage;
  A.v6CasesPage=function(){
    let html=previous.apply(this,arguments);
    const c=A.row('operationCases',A.ui.route?.q?.case);
    if(c&&html.includes('v6-detail-columns')){
      html=html.replace('<div class="v6-detail-columns">',A.v7CaseMap(c)+'<div class="v6-detail-columns">');
      let index=0;
      html=html.replace(/<article class="v6-step /g,()=>`<article tabindex="-1" data-step-key="${e(c.steps[index++]?.id||'')}" class="v6-step `);
    }
    return html;
  };
  if(A.staffViews)A.staffViews.cases=()=>A.v6CasesPage();
  A.actionHandlers['v7-focus-step']=node=>{
    const target=[...document.querySelectorAll('[data-step-key]')].find(el=>el.dataset.stepKey===node.dataset.id);
    if(target){target.scrollIntoView({block:'center',behavior:'instant'});target.focus({preventScroll:true});}
    return true;
  };
  const install=A.v5Install;
  A.v5Install=function(){install?.();
    const hydrate=A.hydrateMain;
    A.hydrateMain=function(){const result=hydrate?.apply(this,arguments);document.documentElement.dataset.orbitRelease='8';A.VERSION='8.0';return result;};
  };
})();
