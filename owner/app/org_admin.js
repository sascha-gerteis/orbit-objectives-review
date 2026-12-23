/* ORBIT local organization editor. Load after management.js and task.js, before app.js. */
(function () {
  'use strict';
  const A = window.Orbit;
  if (!A || !A.organizationView || !A.dialog) throw new Error('Organization editor requires the ORBIT management and dialog modules.');
  if (A.orgAdmin) return;
  const e = A.e, t = A.t;
  const managerLevels = new Set(['group_executive', 'shared_director', 'shared_manager', 'general_manager', 'director', 'department_manager', 'assistant_manager', 'supervisor']);
  const rank = {group_executive:0, shared_director:1, shared_manager:2, general_manager:2, director:3, department_manager:4, assistant_manager:5, supervisor:6, specialist:7, employee:8};
  const copy = value => A.clone(value);
  const title = p => p ? (A.lang() === 'th' && p.titleTh ? p.titleTh : p.title) : t('No reporting manager', 'ไม่มีผู้บังคับบัญชา');
  const name = p => p?.personId ? A.personName(p.personId) : t('Vacant position', 'ตำแหน่งว่าง');
  const label = p => p ? name(p) + ' — ' + title(p) + ' · ' + A.scopeName(p.propertyId) : t('Group leadership', 'ผู้บริหารกลุ่ม');
  const current = row => (!row.effectiveFrom || row.effectiveFrom.slice(0,10) <= A.today()) && (!row.effectiveTo || row.effectiveTo.slice(0,10) >= A.today());
  const percent = row => Number(row.allocationPercent ?? ((row.allocationFte ?? row.allocation ?? row.fte ?? 0) * 100));
  const cleanPercent = value => Math.round(value * 10) / 10;
  const error = (code, en, th) => ({ok:false, code, error:t(en, th)});
  const protectedRole = p => ['group_ceo', 'group_coo', 'general_manager'].includes(p?.roleCode);
  const positions = () => A.get('positions');
  const allAssignments = () => A.get('assignments');
  const sharedAssignments = personId => allAssignments().filter(x => x.personId === personId && x.type === 'shared_service' && x.propertyId !== 'group' && current(x));

  function parentIssue(child, parent) {
    if (!child) return error('missing_position', 'Choose an existing position.', 'เลือกตำแหน่งที่มีอยู่ในระบบ');
    if (protectedRole(child)) return error('protected_leadership', 'The Group Chief Executive → Chief Operating Officer → hotel General Manager chain is protected.', 'สายบังคับบัญชา ประธานบริหารกลุ่ม → ประธานฝ่ายปฏิบัติการ → ผู้จัดการทั่วไปโรงแรม ได้รับการคงไว้');
    if (!parent) return error('missing_manager', 'Choose an existing reporting manager.', 'เลือกผู้บังคับบัญชาที่มีอยู่ในระบบ');
    if (child.id === parent.id || child.personId && child.personId === parent.personId) return error('self_reporting', 'A person or position cannot report to itself.', 'บุคคลหรือตำแหน่งไม่สามารถเป็นผู้บังคับบัญชาของตนเอง');
    if (child.propertyId !== parent.propertyId) return error('cross_property', 'Choose a manager within this hotel or group team. Hotel General Managers retain their existing link to the Group COO.', 'เลือกผู้บังคับบัญชาในโรงแรมหรือทีมส่วนกลางเดียวกัน ผู้จัดการทั่วไปโรงแรมยังขึ้นตรงต่อประธานฝ่ายปฏิบัติการกลุ่ม');
    const map = new Map(positions().map(p => [p.id,p])), seen = new Set();
    let cursor = parent;
    while (cursor) {
      if (cursor.id === child.id || seen.has(cursor.id)) return error('reporting_cycle', 'This change would create a circular reporting line. Choose a manager outside this position’s reporting branch.', 'การเปลี่ยนแปลงนี้ทำให้สายบังคับบัญชาวนกลับ เลือกผู้บังคับบัญชาที่อยู่นอกสายลูกทีมของตำแหน่งนี้');
      seen.add(cursor.id);
      if (cursor.reportsToPositionId && !map.has(cursor.reportsToPositionId)) return error('broken_hierarchy', 'The selected manager has an incomplete reporting line. Resolve that link first.', 'สายบังคับบัญชาของผู้จัดการที่เลือกยังไม่ครบ โปรดแก้ไขสายนั้นก่อน');
      cursor = map.get(cursor.reportsToPositionId);
    }
    if (!managerLevels.has(parent.level) || !parent.personId || !A.person(parent.personId)) return error('manager_authority', 'Choose an occupied manager or supervisor position.', 'เลือกตำแหน่งผู้จัดการหรือหัวหน้างานที่มีผู้ดำรงตำแหน่ง');
    if ((rank[parent.level] ?? 99) > (rank[child.level] ?? 99)) return error('manager_level', 'Choose a manager at the same or a senior leadership level.', 'เลือกผู้บังคับบัญชาที่อยู่ในระดับผู้นำเดียวกันหรือสูงกว่า');
    if (child.level === 'group_executive' && !['group_ceo','group_coo'].includes(parent.roleCode)) return error('executive_structure', 'Group directors report to the Group Chief Executive or Chief Operating Officer.', 'ผู้อำนวยการกลุ่มขึ้นตรงต่อประธานบริหารกลุ่มหรือประธานฝ่ายปฏิบัติการ');
    return null;
  }

  function reasonIssue(reason) {
    if (typeof reason !== 'string' || reason.trim().length < 15) return error('reason_required', 'Add at least 15 characters explaining the responsibility or coverage change.', 'อธิบายเหตุผลการเปลี่ยนความรับผิดชอบหรือการจัดสรรเวลาอย่างน้อย 15 ตัวอักษร');
    if (reason.trim().length > 1000) return error('reason_too_long', 'Keep the change reason within 1,000 characters.', 'อธิบายเหตุผลไม่เกิน 1,000 ตัวอักษร');
    return null;
  }

  function validateReportingLine(positionId, parentId, reason, options = {}) {
    const child = A.row('positions', positionId), parent = A.row('positions', parentId);
    const issue = parentIssue(child,parent) || reasonIssue(reason);
    if (issue) return issue;
    if (options.expectedParent !== undefined && (child.reportsToPositionId || '') !== (options.expectedParent || '')) return error('stale_reporting_line', 'This reporting line changed while the editor was open. Reopen the position and review it again.', 'สายบังคับบัญชานี้เปลี่ยนระหว่างเปิดแบบฟอร์ม โปรดเปิดตำแหน่งอีกครั้งแล้วตรวจสอบ');
    if (child.reportsToPositionId === parent.id) return error('unchanged', 'Choose a different reporting manager before saving.', 'เลือกผู้บังคับบัญชาคนใหม่ก่อนบันทึก');
    const person = child.personId ? A.person(child.personId) : null;
    if (person && ![person.primaryPositionId,person.positionId].includes(child.id)) return error('incumbent_mismatch', 'The linked person does not hold this primary position. Resolve the position record before changing its manager.', 'บุคคลที่เชื่อมอยู่ไม่ได้ดำรงตำแหน่งหลักนี้ โปรดตรวจสอบข้อมูลตำแหน่งก่อนเปลี่ยนผู้บังคับบัญชา');
    return {ok:true,child,parent,person,reason:reason.trim()};
  }

  function validateAllocations(personId, values, reason, options = {}) {
    const person = A.person(personId), assignments = sharedAssignments(personId);
    if (!person || person.propertyId !== 'group' || !assignments.length) return error('shared_person_required', 'Choose an existing shared colleague with current hotel allocations.', 'เลือกบุคลากรส่วนกลางที่มีการจัดสรรเวลาให้โรงแรมอยู่แล้ว');
    if (!values || typeof values !== 'object' || Array.isArray(values)) return error('invalid_allocations', 'Enter a percentage for each existing shared assignment.', 'ระบุสัดส่วนเวลาของแต่ละรายการจัดสรรที่มีอยู่');
    const expectedIds = new Set(assignments.map(x => x.id)), ids = Object.keys(values);
    if (ids.length !== expectedIds.size || ids.some(id => !expectedIds.has(id))) return error('assignment_scope', 'Update the existing shared assignments together. This editor does not create people or additional assignments.', 'ปรับรายการจัดสรรที่มีอยู่พร้อมกัน แบบฟอร์มนี้ไม่สร้างบุคลากรหรือรายการจัดสรรใหม่');
    const properties = new Set();
    for (const row of assignments) {
      if (properties.has(row.propertyId)) return error('duplicate_assignment', 'This colleague has duplicate current assignments for one hotel. Resolve those records before editing coverage.', 'บุคลากรคนนี้มีรายการจัดสรรปัจจุบันซ้ำในโรงแรมเดียว โปรดตรวจสอบรายการก่อนแก้ไข');
      properties.add(row.propertyId);
      if (!A.prop(row.propertyId)) return error('missing_property', 'An existing assignment points to an unavailable hotel.', 'รายการจัดสรรที่มีอยู่เชื่อมกับโรงแรมที่ไม่พบในระบบ');
      const value = Number(values[row.id]);
      if (values[row.id] === '' || values[row.id] == null || !Number.isFinite(value) || value < 0 || value > 100 || Math.abs(value * 10 - Math.round(value * 10)) > .000001) return error('allocation_range', 'Use percentages from 0 to 100, in increments of 0.1.', 'ใช้สัดส่วนตั้งแต่ 0 ถึง 100 โดยเพิ่มหรือลดครั้งละ 0.1');
      if (options.expected && (!Object.prototype.hasOwnProperty.call(options.expected,row.id) || Math.abs(percent(row) - Number(options.expected[row.id])) > .000001)) return error('stale_allocations', 'These allocations changed while the editor was open. Reopen the colleague and review them again.', 'สัดส่วนเวลาเปลี่ยนระหว่างเปิดแบบฟอร์ม โปรดเปิดบุคลากรอีกครั้งแล้วตรวจสอบ');
    }
    const other = allAssignments().filter(x => x.personId === personId && current(x) && !expectedIds.has(x.id));
    if (other.some(x => !Number.isFinite(percent(x)) || percent(x) < 0)) return error('invalid_existing_allocation', 'An existing allocation has an invalid percentage. Resolve it first.', 'สัดส่วนเวลาที่มีอยู่ไม่ถูกต้อง โปรดแก้ไขก่อน');
    const proposed = assignments.map(row => ({...row,allocationPercent:cleanPercent(Number(values[row.id])),allocationFte:cleanPercent(Number(values[row.id]))/100}));
    const otherTotal = other.reduce((sum,x) => sum + percent(x),0), total = proposed.reduce((sum,x) => sum + x.allocationPercent,otherTotal);
    if (total > 100.000001) return error('overallocated', `The total is ${A.n(total,1)}%. All current assignments for this person must total 100% or less.`, `รวมเป็น ${A.n(total,1)}% สัดส่วนเวลาปัจจุบันทั้งหมดของบุคคลนี้ต้องไม่เกิน 100%`);
    const issue = reasonIssue(reason);if (issue) return issue;
    if (proposed.every((row,i) => Math.abs(row.allocationPercent-percent(assignments[i])) < .000001)) return error('unchanged', 'Change at least one allocation before saving.', 'ปรับสัดส่วนเวลาอย่างน้อยหนึ่งรายการก่อนบันทึก');
    return {ok:true,person,assignments,proposed,other,total:cleanPercent(total),reason:reason.trim()};
  }

  function snapshotPosition(p) {
    const person = p?.personId ? A.person(p.personId) : null;
    return p ? {positionId:p.id,personId:p.personId || null,title:p.title,titleTh:p.titleTh,personName:person?.name || '',personNameTh:person?.nameTh || '',propertyId:p.propertyId} : null;
  }

  // One local-storage write commits every linked patch and its history together.
  function commit(patches, entry) {
    const previous = A.saved, next = copy(previous), at = A.now();
    try {
      next.patches ||= {};next.created ||= {};next.activity ||= [];
      for (const change of patches) {
        next.patches[change.collection] ||= {};
        next.patches[change.collection][change.id] = {...(next.patches[change.collection][change.id] || {}),...copy(change.values),updatedAt:at};
      }
      entry = {...entry,id:A.uid('ORG'),at,actorId:A.saved.preferences.actorId || 'owner-preview',actorName:t('Owner preview','ตัวอย่างเจ้าของ'),localOnly:true};
      (next.created.organizationChanges ||= []).push(entry);
      next.activity.unshift({id:A.uid('ACT'),at,text:entry.summary,entityId:entry.entityId,propertyId:entry.propertyId,actor:'Owner preview',organizationChangeId:entry.id});
      next.activity = next.activity.slice(0,1000);A.saved = next;
      if (!A.persist()) {A.saved = previous;return error('storage_failed','The change could not be saved on this device. No linked records were changed.','บันทึกการเปลี่ยนแปลงในอุปกรณ์นี้ไม่ได้ ข้อมูลที่เชื่อมโยงยังไม่เปลี่ยนแปลง');}
      return {ok:true,entry};
    } catch (err) {
      A.saved = previous;
      return error('storage_failed','The local change could not be saved: ' + err.message,'บันทึกการเปลี่ยนแปลงในอุปกรณ์นี้ไม่ได้: ' + err.message);
    }
  }

  function saveReportingLine(positionId, parentId, reason, options = {}) {
    const result = validateReportingLine(positionId,parentId,reason,options);if (!result.ok) return result;
    const {child,parent,person} = result, before = snapshotPosition(A.row('positions',child.reportsToPositionId)), after = snapshotPosition(parent);
    const patches = [{collection:'positions',id:child.id,values:{reportsToPositionId:parent.id}}];
    if (person) patches.push({collection:'people',id:person.id,values:{managerId:parent.personId,managerPositionId:parent.id}});
    const saved = commit(patches,{kind:'reporting_line',entityId:child.id,propertyId:child.propertyId,affectedPropertyIds:[child.propertyId],subject:snapshotPosition(child),before,after,reason:result.reason,summary:'Updated reporting line for '+child.title+' ('+name(child)+')'});
    if (saved.ok) {A.orgAncestors?.(parent.id).forEach(id => A.ui.peopleExpanded.add(id));saved.position = A.row('positions',child.id);}
    return saved;
  }

  function saveAllocations(personId, values, reason, options = {}) {
    const result = validateAllocations(personId,values,reason,options);if (!result.ok) return result;
    const {person,assignments,proposed,other} = result;
    const patches = proposed.map(x => ({collection:'assignments',id:x.id,values:{allocationPercent:x.allocationPercent,allocationFte:x.allocationFte}}));
    const merged = [...other,...proposed];
    for (const id of new Set(proposed.map(x => x.positionId))) {
      const position = A.row('positions',id);if (!position || position.personId !== personId) return error('position_mismatch','The shared assignment does not match this person’s position. Resolve that link first.','รายการจัดสรรไม่ตรงกับตำแหน่งของบุคคลนี้ โปรดแก้ไขการเชื่อมโยงก่อน');
      const coverage = {};
      for (const row of merged.filter(x => x.positionId === id && x.type === 'shared_service' && x.propertyId !== 'group')) coverage[row.propertyId] = (coverage[row.propertyId] || 0) + percent(row)/100;
      patches.push({collection:'positions',id,values:{sharedCoverage:coverage}});
    }
    patches.push({collection:'people',id:personId,values:{coveragePropertyIds:[...new Set(merged.filter(x => percent(x)>0).map(x => x.propertyId))]}});
    const compact = rows => rows.map(x => ({assignmentId:x.id,propertyId:x.propertyId,allocationPercent:percent(x)}));
    const saved = commit(patches,{kind:'shared_allocation',entityId:personId,propertyId:'group',affectedPropertyIds:[...new Set(assignments.map(x => x.propertyId))],subject:{personId,personName:person.name,personNameTh:person.nameTh,title:person.role,titleTh:person.roleTh},before:compact(assignments),after:compact(proposed),totalPercent:result.total,reason:result.reason,summary:'Updated shared hotel coverage for '+person.name});
    return saved.ok ? {...saved,total:result.total} : saved;
  }

  function candidates(position) {return protectedRole(position) ? [] : positions().filter(parent => !parentIssue(position,parent));}
  function sharedPeople(scope) {
    const ids = new Set(allAssignments().filter(x => x.type === 'shared_service' && current(x) && (scope === 'group' || x.propertyId === scope)).map(x => x.personId));
    return A.get('people').filter(p => p.propertyId === 'group' && ids.has(p.id));
  }
  const option = (value,text,selected) => `<option value="${e(value)}"${selected?' selected':''}>${e(text)}</option>`;
  const reasonField = () => `<div class="field full"><label for="org-change-reason">${t('Reason and responsibility','เหตุผลและความรับผิดชอบ')}</label><textarea id="org-change-reason" name="reason" rows="3" maxlength="1000" required aria-describedby="org-reason-help" placeholder="${t('Explain why this responsibility or coverage plan is changing.','อธิบายเหตุผลที่เปลี่ยนความรับผิดชอบหรือแผนการจัดสรรเวลา')}"></textarea><p class="hint" id="org-reason-help">${t('At least 15 characters. The reason, before/after values and time are kept in the local change history.','อย่างน้อย 15 ตัวอักษร ระบบเก็บเหตุผล ข้อมูลก่อนและหลัง และเวลาไว้ในประวัติการเปลี่ยนแปลงของอุปกรณ์นี้')}</p></div>`;

  function reportingForm(scope, requestedId) {
    const list = positions().filter(p => scope === 'group' || p.propertyId === scope);
    const position = list.find(p => p.id === requestedId) || list.find(p => !protectedRole(p)) || list[0];
    if (!position) return A.empty(t('No positions available','ไม่มีตำแหน่ง'),t('This scope has no configured positions.','ยังไม่มีตำแหน่งในขอบเขตนี้'),'people');
    const parent = A.row('positions',position.reportsToPositionId), locked = protectedRole(position), allowed = candidates(position);
    if (parent && !allowed.some(p => p.id === parent.id)) allowed.unshift(parent);
    const direct = positions().filter(p => p.reportsToPositionId === position.id).length;
    return `<form id="org-admin-form" data-mode="reporting" novalidate><input type="hidden" name="expectedParent" value="${e(position.reportsToPositionId || '')}"><div class="field-grid"><div class="field full"><label for="org-position">${t('Person and position','บุคคลและตำแหน่ง')}</label><select id="org-position" name="positionId" data-org-position>${list.map(p => option(p.id,label(p),p.id===position.id)).join('')}</select></div><div class="field full"><label for="org-parent">${t('Reports to','ผู้บังคับบัญชา')}</label><select id="org-parent" name="parentId" ${locked?'disabled':''} aria-describedby="org-parent-help">${parent?'':option('',t('Choose a manager','เลือกผู้บังคับบัญชา'),true)}${allowed.map(p => option(p.id,label(p),p.id===position.reportsToPositionId)).join('')}</select><p class="hint" id="org-parent-help">${locked?t('This leadership link is protected. Select another position to edit its reporting line.','สายผู้บริหารนี้ได้รับการคงไว้ เลือกตำแหน่งอื่นเพื่อแก้ไขสายบังคับบัญชา'):t('The manager must belong to the same hotel or group team. Functional support links remain separate.','ผู้บังคับบัญชาต้องอยู่ในโรงแรมหรือทีมส่วนกลางเดียวกัน สายสนับสนุนตามหน้าที่แสดงแยกต่างหาก')}</p></div></div><div class="org-admin-summary" id="org-reporting-impact"><strong>${e(title(position))}</strong><p>${e(name(position))} · ${A.n(direct)} ${t('direct reports. Those reporting links move with this position.','ลูกทีมโดยตรง สายลูกทีมเหล่านี้ยังเชื่อมกับตำแหน่งเดิม')}</p><p>${t('Current manager','ผู้บังคับบัญชาปัจจุบัน')}: ${e(parent?label(parent):t('Group leadership','ผู้บริหารกลุ่ม'))}</p></div>${locked?'':reasonField()}<p id="org-admin-error" class="form-error" role="alert" tabindex="-1"></p><input type="hidden" name="locked" value="${locked?'1':'0'}"></form>`;
  }

  function allocationForm(scope, requestedId) {
    const people = sharedPeople(scope), person = people.find(p => p.id === requestedId) || people[0];
    if (!person) return A.empty(t('No shared allocations available','ไม่มีรายการจัดสรรส่วนกลาง'),t('This editor updates existing shared colleagues and assignments.','แบบฟอร์มนี้ปรับข้อมูลบุคลากรส่วนกลางและรายการจัดสรรที่มีอยู่'),'people');
    const rows = sharedAssignments(person.id), ids = new Set(rows.map(x => x.id));
    const other = allAssignments().filter(x => x.personId === person.id && current(x) && !ids.has(x.id)).reduce((sum,x) => sum + percent(x),0);
    return `<form id="org-admin-form" data-mode="allocations" novalidate><input type="hidden" name="baseline" value="${e(JSON.stringify(Object.fromEntries(rows.map(x => [x.id,percent(x)]))))}"><input type="hidden" name="otherTotal" value="${e(other)}"><div class="field"><label for="org-shared-person">${t('Shared colleague','บุคลากรส่วนกลาง')}</label><select id="org-shared-person" name="personId" data-org-person>${people.map(p => option(p.id,A.personName(p.id)+' — '+(A.lang()==='th'?p.roleTh:p.role),p.id===person.id)).join('')}</select></div><p class="caption org-admin-explanation">${t('Plan this colleague’s existing hotel support across the whole group. All current allocations together must be 100% or less. Remaining time stays unallocated.','วางแผนการสนับสนุนโรงแรมของบุคลากรคนนี้ในภาพรวมกลุ่ม สัดส่วนเวลาปัจจุบันทั้งหมดต้องไม่เกิน 100% เวลาที่เหลือยังไม่ได้จัดสรร')}</p><div class="org-allocation-rows">${rows.map((row,i) => `<div class="org-allocation-row"><label for="org-allocation-${i}"><strong>${e(A.scopeName(row.propertyId))}</strong><small>${e(A.deptName(row.departmentId))}</small></label><div class="org-percent"><input id="org-allocation-${i}" name="allocation-${e(row.id)}" data-org-allocation="${e(row.id)}" type="number" min="0" max="100" step="0.1" required inputmode="decimal" value="${percent(row)}" aria-describedby="org-allocation-total"><span aria-hidden="true">%</span></div></div>`).join('')}</div><div id="org-allocation-total" class="org-admin-summary" aria-live="polite"></div>${reasonField()}<p id="org-admin-error" class="form-error" role="alert" tabindex="-1"></p></form>`;
  }

  function historyBody(scope) {
    const changes = A.get('organizationChanges').filter(x => scope === 'group' || x.propertyId === scope || x.affectedPropertyIds?.includes(scope)).sort((a,b) => String(b.at).localeCompare(String(a.at)));
    if (!changes.length) return `<div class="org-admin-summary"><strong>${t('No organization changes recorded','ยังไม่มีประวัติการเปลี่ยนแปลงองค์กร')}</strong><p>${t('Saved reporting lines and shared allocations appear here with their reason and before/after values.','รายการสายบังคับบัญชาและการจัดสรรเวลาที่บันทึกจะแสดงที่นี่ พร้อมเหตุผลและข้อมูลก่อนกับหลัง')}</p></div>`;
    const managerText = p => p ? ((A.lang()==='th'?p.personNameTh:p.personName) || p.personName) + ' — ' + (A.lang()==='th' && p.titleTh?p.titleTh:p.title) : t('Group leadership','ผู้บริหารกลุ่ม');
    return `<ol class="org-admin-history">${changes.slice(0,40).map(row => {const subject = (A.lang()==='th'?row.subject.personNameTh:row.subject.personName)||row.subject.personName;const detail = row.kind==='reporting_line'?`<p><b>${t('Before','ก่อน')}:</b> ${e(managerText(row.before))}</p><p><b>${t('After','หลัง')}:</b> ${e(managerText(row.after))}</p>`:row.after.map(after => {const before=row.before.find(x=>x.assignmentId===after.assignmentId);return `<p>${e(A.scopeName(after.propertyId))}: ${A.n(before?.allocationPercent || 0,1)}% → ${A.n(after.allocationPercent,1)}%</p>`}).join('');return `<li><strong>${e(subject)} · ${row.kind==='reporting_line'?t('Reporting line','สายบังคับบัญชา'):t('Shared coverage','การจัดสรรเวลาส่วนกลาง')}</strong><small>${A.date(row.at,{day:'numeric',month:'short',year:'numeric'})} ${A.time(row.at)} · ${e(row.actorName)}</small>${detail}<p class="org-history-reason">${e(row.reason)}</p></li>`}).join('')}</ol>${changes.length>40?`<p class="caption">${t('Showing the latest 40 changes. The complete history remains in the local workspace export.','แสดง 40 รายการล่าสุด ประวัติทั้งหมดอยู่ในไฟล์ส่งออกของพื้นที่ทำงานนี้')}</p>`:''}`;
  }

  function updateAllocationTotal() {
    const form = document.getElementById('org-admin-form'), out = document.getElementById('org-allocation-total');if (!form || !out) return;
    const total = [...form.querySelectorAll('[data-org-allocation]')].reduce((sum,input) => sum + (Number(input.value) || 0),Number(form.elements.otherTotal?.value || 0));
    out.classList.toggle('org-admin-overallocated',total>100.000001);
    out.textContent = t('Total allocation: ','สัดส่วนเวลารวม: ')+A.n(total,1)+'% · '+(total<=100?t('Unallocated: ','ยังไม่จัดสรร: ')+A.n(100-total,1)+'%':t('Exceeds available capacity','เกินเวลาที่จัดสรรได้'));
  }

  function open(options = {}) {
    const previous = A.ui.orgAdminDraft || {}, scope = A.ui.route?.scope || 'group';
    const state = A.ui.orgAdminDraft = {mode:options.mode || previous.mode || 'reporting',positionId:options.positionId || previous.positionId,personId:options.personId || previous.personId};
    const body = `<p class="org-admin-intro">${t('Edit reporting responsibility or planned shared support in this local demonstration workspace. Every saved change includes a reason and history. Staff identities, employment and payroll records stay intact.','แก้ไขผู้รับผิดชอบตามสายบังคับบัญชาหรือแผนการสนับสนุนส่วนกลางในพื้นที่สาธิตของอุปกรณ์นี้ ทุกการเปลี่ยนแปลงมีเหตุผลและประวัติ ข้อมูลบุคคล การจ้างงาน และบัญชีเงินเดือนยังคงเดิม')}</p><div class="org-admin-tabs" aria-label="${t('Organization editor sections','ส่วนของแบบแก้ไของค์กร')}">${[['reporting','Reporting line','สายบังคับบัญชา'],['allocations','Shared coverage','จัดสรรส่วนกลาง'],['history','Change history','ประวัติการเปลี่ยนแปลง']].map(([id,en,th])=>`<button type="button" class="btn small ${state.mode===id?'primary':'secondary'}" data-action="org-admin-mode" data-id="${id}" aria-pressed="${state.mode===id}">${t(en,th)}</button>`).join('')}</div>${state.mode==='history'?historyBody(scope):state.mode==='allocations'?allocationForm(scope,state.personId):reportingForm(scope,state.positionId)}`;
    const canSave = state.mode !== 'history', footer = `<button type="button" class="btn secondary" data-action="close-overlay">${t('Close','ปิด')}</button>${canSave?`<button type="button" class="btn primary" data-action="org-admin-save">${t('Save locally','บันทึกในอุปกรณ์นี้')}</button>`:''}`;
    A.dialog(t('Edit organization','แก้ไของค์กร'),body,footer,{type:'org-admin',id:state.positionId || state.personId,orgMode:state.mode});
    const form = document.getElementById('org-admin-form'), save = document.querySelector('[data-action="org-admin-save"]');if (save) save.disabled = !form || form.elements.locked?.value==='1';updateAllocationTotal();
    return state;
  }

  function saveFromForm() {
    const form = document.getElementById('org-admin-form');if (!form) return;
    const fd = new FormData(form), mode = form.dataset.mode;let result;
    if (mode === 'reporting') result = saveReportingLine(fd.get('positionId'),fd.get('parentId'),String(fd.get('reason') || ''),{expectedParent:fd.get('expectedParent')});
    else {
      const values = Object.fromEntries([...form.querySelectorAll('[data-org-allocation]')].map(input => [input.dataset.orgAllocation,input.value]));
      let expected;try {expected = JSON.parse(fd.get('baseline'));} catch {expected = {};}
      result = saveAllocations(fd.get('personId'),values,String(fd.get('reason') || ''),{expected});
    }
    if (!result.ok) {const out = document.getElementById('org-admin-error');out.textContent=result.error;out.focus();return;}
    A.closeOverlay();A.toast(mode==='reporting'?t('Reporting line saved locally with its change history.','บันทึกสายบังคับบัญชาพร้อมประวัติในอุปกรณ์นี้แล้ว'):t('Shared coverage saved locally. Staff and payroll records are unchanged.','บันทึกแผนส่วนกลางในอุปกรณ์นี้แล้ว ข้อมูลบุคลากรและเงินเดือนยังคงเดิม'));
  }

  A.orgAdmin = {open,validateReportingLine,saveReportingLine,validateAllocations,saveAllocations,parentCandidates:candidates,sharedAssignments,protectedRole};
  const originalView = A.organizationView;
  A.organizationView = function (...args) {
    return `<div class="toolbar org-admin-entry"><p class="caption">${t('Keep the reporting line and shared support plan accountable.','ระบุสายบังคับบัญชาและแผนสนับสนุนส่วนกลางอย่างชัดเจน')}</p><button type="button" class="btn secondary small" data-action="org-admin-open">${A.icon('edit')}${t('Edit organization','แก้ไของค์กร')}</button></div>`+originalView.apply(this,args);
  };
  A.actionHandlers ||= {};
  A.actionHandlers['org-admin-open'] = () => {open({mode:'reporting'});return true;};
  A.actionHandlers['org-admin-mode'] = node => {open({mode:node.dataset.id});return true;};
  A.actionHandlers['org-admin-save'] = () => {saveFromForm();return true;};
  document.addEventListener('change', event => {
    if (event.target.matches('[data-org-position]')) open({mode:'reporting',positionId:event.target.value});
    if (event.target.matches('[data-org-person]')) open({mode:'allocations',personId:event.target.value});
  });
  document.addEventListener('input', event => {if (event.target.matches('[data-org-allocation]')) updateAllocationTotal();});
  const style = document.createElement('style');style.id='orbit-org-admin-style';style.textContent=`.org-admin-entry .caption{flex:1;min-width:180px}.org-admin-intro{font-size:13px;line-height:1.8;margin-bottom:16px}.org-admin-tabs{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:21px}.org-admin-tabs .btn{font-size:11px;padding:8px 12px}.org-admin-summary{padding:14px 16px;background:#f0f4ec;border:1px solid #dbe4d4;border-radius:10px;margin:16px 0 20px;font-size:12px;line-height:1.7;color:#3f5540}.org-admin-summary strong{display:block;margin-bottom:4px}.org-admin-summary p{font-size:12px;margin:4px 0 0}.org-admin-explanation{margin:12px 0 16px;line-height:1.8}.org-allocation-row{display:grid;grid-template-columns:minmax(0,1fr)110px;gap:14px;align-items:center;padding:13px 0;border-bottom:1px solid var(--line)}.org-allocation-row label strong{font-size:13px;display:block}.org-allocation-row label small{display:block;color:var(--muted);font-size:11px;margin-top:3px}.org-percent{display:flex;align-items:center;gap:7px}.org-percent input{width:84px;min-width:0;min-height:42px;padding:9px;border:1px solid #c6d0c1;border-radius:7px;background:white;font-size:15px}.org-admin-overallocated{background:#fff1eb;border-color:#d8aaa0;color:#943c32}.org-admin-history{padding:0;list-style:none}.org-admin-history li{padding:16px 0;border-bottom:1px solid var(--line)}.org-admin-history li>strong{display:block;font-size:13px}.org-admin-history li>small{display:block;margin:5px 0 10px;font-size:11px;color:var(--muted)}.org-admin-history p{font-size:12px;line-height:1.7;margin:3px 0}.org-history-reason{padding:10px 12px;background:#f3f5ef;border-radius:7px;margin-top:10px!important}.org-admin-history b{font-weight:600}.org-admin-entry .btn{white-space:nowrap}@media(max-width:600px){.org-admin-intro{font-size:12px}.org-admin-tabs .btn{min-height:38px;font-size:11px;padding:8px 10px}.org-percent input{font-size:16px}.org-allocation-row{grid-template-columns:minmax(0,1fr)100px;gap:10px}.org-admin-summary{padding:12px}.org-admin-entry{align-items:flex-start;flex-direction:column}}`;
  document.head.appendChild(style);
})();
