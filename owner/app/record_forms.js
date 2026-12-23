(function(){'use strict';const A=window.Orbit,t=A.t,e=A.e;A.actionHandlers||={};
const schemas={
 inventory:['name','category','location','unit','supplierId','unitCost','reorderPoint','targetStock','leadTimeDays','description'],
 assets:['name','assetTag','category','location','condition','criticality','lastServiceDate','nextServiceDate','description'],
 equipment:['name','assetTag','category','location','condition','criticality','lastServiceDate','nextServiceDate','description'],
 systems:['name','type','ownerId','status','description'],
 menuItems:['name','description','category','outletId','price','recipeCost','portion','availability'],
 recipes:['name','menuItemId','inventoryId','quantityPerServing','description'],
 campaigns:['name','objective','channel','startDate','endDate','plannedBudget','audience','offer','ownerId'],
 leads:['name','type','stage','requestedDate','attendees','estimatedValue','probability','nextAction','followUpAt','ownerId'],
 marketingCalendar:['title','description','date','channel','ownerId','copy','callToAction','status'],
 events:['name','description','date','startTime','endTime','venue','attendees','setup','revenueForecast','coordinatorId'],
 rates:['name','rate','minimumStay','channel','description'],
 suppliers:['name','category','paymentTerms','leadTimeDays','email','phone','description'],
 handovers:['title','description','date','ownerId'],
 patrols:['name','description','location','dueAt','assigneeId'],
 training:['name','description','date','ownerId','status'],
 leave:['name','description','personId','startDate','endDate'],
 recruitment:['name','description','status'],
 documents:['name','body','version','ownerId'],
 compliance:['name','description','dueAt','ownerId','status'],
 projects:['name','description','budget','committed','spent','progress','dueAt','status'],
 outlets:['name','description','seats','type','status'],
 spa:['name','description','date','time','amount','status'],
 maintenancePlans:['title','assetId','roomId','dueDate','assigneeId','holdReason'],
 budgets:['name','budget','period','description']
};
const numbers=new Set(['unitCost','reorderPoint','targetStock','leadTimeDays','price','recipeCost','quantityPerServing','plannedBudget','attendees','estimatedValue','probability','revenueForecast','rate','minimumStay','budget','committed','spent','progress','seats','amount']);
const long=new Set(['description','objective','audience','offer','copy','nextAction','body','holdReason','setup']);
const statuses={unit:['piece','kg','litre','kit','length','bottle','pack'],condition:['operational','needs_inspection','maintenance','out_of_service'],criticality:['low','medium','high','critical'],availability:['available','unavailable'],stage:['new','awaiting_dates','qualified','proposal','negotiation','contracted','closed_lost'],status:['draft','planned','in_progress','review','completed','cancelled']};
const labels={unitCost:['Unit cost (THB)','ต้นทุนต่อหน่วย (บาท)'],reorderPoint:['Reorder point','จุดสั่งซื้อเพิ่ม'],targetStock:['Target stock','สต็อกเป้าหมาย'],quantityPerServing:['Quantity per serving in stock units','จำนวนต่อที่ในหน่วยสต็อก'],recipeCost:['Estimated full recipe cost (THB)','ต้นทุนสูตรเต็มประมาณ (บาท)'],probability:['Probability, 0 to 1','ความน่าจะเป็น 0 ถึง 1'],plannedBudget:['Planned budget (THB)','งบประมาณ (บาท)'],estimatedValue:['Potential booking value (THB)','มูลค่าการจองที่เป็นไปได้ (บาท)'],revenueForecast:['Quoted event booking value (THB)','มูลค่าเสนอจองอีเวนต์ (บาท)'],ownerId:['Responsible person','ผู้รับผิดชอบ'],assigneeId:['Assigned person','ผู้ปฏิบัติงาน'],coordinatorId:['Event coordinator','ผู้ประสานงานอีเวนต์'],nextServiceDate:['Next service date','กำหนดบำรุงรักษาครั้งต่อไป'],assetTag:['Asset label','ป้ายรหัสอุปกรณ์'],paymentTerms:['Payment terms','เงื่อนไขชำระเงิน']};
const nameOf=(k)=>labels[k]?t(...labels[k]):A.fieldLabel(k);
const references={outletId:'outlets',supplierId:'suppliers',personId:'people',ownerId:'people',assigneeId:'people',coordinatorId:'people',menuItemId:'menuItems',inventoryId:'inventory',assetId:'assets',roomId:'rooms'};
A.canEditRecord=key=>!!schemas[key];
A.canCreateRecord=key=>!!schemas[key]||['reservations','groupBookings','purchaseOrders','orders','payments'].includes(key);
A.recordField=(key,value,scope)=>{
 const label=nameOf(key),v=value??'';
 if(references[key]){const collection=references[key],rows=A.scoped(collection,scope);return `<div class="field ${key==='menuItemId'||key==='inventoryId'?'full':''}"><label>${e(label)}</label><select name="${key}"><option value="">${t('Choose…','เลือก…')}</option>${rows.map(x=>`<option value="${e(x.id)}" ${x.id===v?'selected':''}>${scope==='group'?e(A.scopeName(x.propertyId))+' · ':''}${e(collection==='people'?A.personName(x.id):collection==='rooms'?'Room '+x.number:x.name||x.title||x.id)}</option>`).join('')}</select></div>`}
 if(statuses[key]){const options=[...new Set([String(v||''),...statuses[key]])].filter(Boolean);return `<div class="field"><label>${e(label)}</label><select name="${key}">${options.map(x=>`<option value="${e(x)}" ${x===v?'selected':''}>${e(x.replace(/_/g,' '))}</option>`).join('')}</select></div>`}
 if(long.has(key))return `<div class="field full"><label>${e(label)}</label><textarea name="${key}" rows="${key==='body'?7:4}">${e(v)}</textarea></div>`;
 const date=/Date$|^date$/.test(key),datetime=/At$/.test(key),time=/Time$|^time$/.test(key),type=numbers.has(key)?'number':date?'date':datetime?'datetime-local':time?'time':key==='email'?'email':'text';
 return `<div class="field ${['name','title'].includes(key)?'full':''}"><label>${e(label)}</label><input name="${key}" type="${type}" ${numbers.has(key)?`min="0" step="${['price','recipeCost','unitCost','rate','amount','budget'].includes(key)?'.01':'any'}"`:''} value="${e(datetime?String(v).slice(0,16):v)}" ${['name','title'].includes(key)?'required minlength="3"':''}></div>`;
};
A.recordEdit=(collection,id)=>{
 const row=A.row(collection,id);if(!row||!A.canEditRecord(collection)){A.toast(t('Use the record’s dedicated workflow to change it.','ใช้ขั้นตอนเฉพาะของรายการเพื่อแก้ไข'),'error');return}
 const fields=schemas[collection];
 A.dialog(t('Edit ','แก้ไข ')+A.collectionName(collection),`<form id="record-edit-form" data-collection="${e(collection)}" data-id="${e(id)}"><p class="caption" style="margin-bottom:18px">${e(A.scopeName(row.propertyId))} · ${e(row.name||row.title||row.id)}</p><div class="field-grid">${fields.map(k=>A.recordField(k,row[k],row.propertyId||A.ui.route.scope)).join('')}</div>${collection==='inventory'?`<div class="scope-note" style="margin-top:18px">${A.icon('box')}<span>${t('Quantity changes use a stock movement so every receipt, issue and count correction remains traceable.','การเปลี่ยนจำนวนใช้รายการเคลื่อนไหวเพื่อให้ตรวจสอบการรับ จ่าย และปรับนับได้')}</span></div>`:''}<div class="form-error" id="record-edit-error"></div></form>`,A.button(t('Save changes','บันทึกการแก้ไข'),'record-save',{kind:'primary',icon:'save'}),{type:'record-edit',collection,id,returnRecord:{collection,id},returnTask:A.ui.drawer?.returnTask});
};
A.recordCreate=collection=>{
 if(collection==='orders')return A.orderForm();
 if(collection==='purchaseOrders')return A.purchaseForm();
 if(['events','marketingCalendar'].includes(collection))return A.actionHandlers['calendar-create']({dataset:{id:collection}});
 if(!A.canCreateRecord(collection)){A.toast(t('This register is updated by its connected workflow.','ทะเบียนนี้อัปเดตผ่านขั้นตอนที่เกี่ยวข้อง'));return}
 const scope=A.ui.route.scope,fields=schemas[collection]||['name','description'];
 A.dialog(t('Add ','เพิ่ม ')+A.collectionName(collection),`<form id="record-create-form" data-collection="${e(collection)}"><div class="field-grid"><div class="field full"><label>${t('Hotel','โรงแรม')} *</label><select name="propertyId" id="record-property"><option value="">${t('Choose a hotel','เลือกโรงแรม')}</option>${A.properties().map(p=>`<option value="${p.id}" ${scope===p.id?'selected':''}>${e(p.name)}</option>`).join('')}</select></div>${fields.map(k=>A.recordField(k,k==='date'?A.today():numbers.has(k)?0:'',scope)).join('')}${fields.includes('description')||fields.includes('body')?'':A.recordField('description','',scope)}</div><div class="form-error" id="record-create-error"></div></form>`,A.button(t('Create record','สร้างรายการ'),'record-create-save',{kind:'primary',icon:'save'}),{type:'record-create'});
};
document.addEventListener('change',event=>{
 if(event.target.id!=='record-property')return;
 const form=event.target.closest('form'),scope=event.target.value;
 for(const[key,collection]of Object.entries(references)){
  const select=form.elements.namedItem(key);if(!select)continue;
  const previous=select.value,rows=scope?A.scoped(collection,scope):[];
  select.innerHTML='<option value="">'+t('Choose…','เลือก…')+'</option>'+rows.map(x=>`<option value="${e(x.id)}">${e(collection==='people'?A.personName(x.id):collection==='rooms'?'Room '+x.number:x.name||x.title||x.id)}</option>`).join('');
  if(rows.some(x=>x.id===previous))select.value=previous;
 }
});
A.validateOperationalRecord=(collection,values,old)=>{
 const errors=[];
 for(const[k,v]of Object.entries(values)){
  if(numbers.has(k)){values[k]=Number(v);if(!Number.isFinite(values[k])||values[k]<0)errors.push(nameOf(k)+' '+t('must be zero or greater.','ต้องไม่ติดลบ'))}
  if(/At$/.test(k)&&v)values[k]=String(v).slice(0,16)+':00+07:00';
 }
 if((values.name!=null&&values.name.trim().length<3)||(values.title!=null&&values.title.trim().length<3))errors.push(t('Use a name or title with at least three characters.','ใช้ชื่ออย่างน้อยสามตัวอักษร'));
 const scope=old?.propertyId||values.propertyId;
 if(!old&&!A.prop(scope))errors.push(t('Choose the hotel for this record.','เลือกโรงแรมของรายการ'));
 for(const[key,collectionName]of Object.entries(references)){if(values[key]){const row=A.row(collectionName,values[key]);if(!row||(collectionName==='suppliers'?!A.scoped('suppliers',scope).some(x=>x.id===values[key]):row.propertyId!==scope))errors.push(nameOf(key)+' '+t('must belong to the same hotel.','ต้องอยู่ในโรงแรมเดียวกัน'))}}
 if(values.startDate&&values.endDate&&values.startDate>values.endDate)errors.push(t('The end date must be on or after the start date.','วันสิ้นสุดต้องไม่ก่อนวันเริ่ม'));
 if(values.probability!=null&&values.probability>1)errors.push(t('Probability is between 0 and 1.','ความน่าจะเป็นอยู่ระหว่าง 0 ถึง 1'));
 if(values.progress!=null&&values.progress>100)errors.push(t('Progress is between 0 and 100.','ความคืบหน้าอยู่ระหว่าง 0 ถึง 100'));
 if(collection==='inventory'&&old&&old.onHand!==0&&values.unit&&values.unit!==old.unit)errors.push(t('Keep the existing stock unit while this item has a balance. Create a separately identified item for another unit.','เมื่อมีสต็อกคงเหลือให้คงหน่วยเดิม สร้างรหัสสินค้าใหม่สำหรับหน่วยอื่น'));
 if(collection==='menuItems'&&!values.outletId)errors.push(t('Choose a service outlet.','เลือกห้องอาหาร'));
 if(collection==='inventory'&&Number(values.targetStock)<Number(values.reorderPoint))errors.push(t('Target stock cannot be below the reorder point.','สต็อกเป้าหมายต้องไม่น้อยกว่าจุดสั่งเพิ่ม'));
 if(collection==='events'&&Number(values.attendees)>Number(old?.capacity||A.prop(scope)?.meetingCapacity))errors.push(t('Attendees exceed the configured venue capacity.','จำนวนแขกเกินความจุสถานที่'));
 if(collection==='recipes'&&(!values.menuItemId||!values.inventoryId||!(Number(values.quantityPerServing)>0)))errors.push(t('A recipe mapping needs a menu item, a stock item and a positive quantity per serving.','สูตรต้องระบุเมนู สินค้าคงคลัง และจำนวนต่อที่เป็นบวก'));
 if(collection==='leave'){if(!values.startDate||!values.endDate||!/^\d{4}-\d{2}-\d{2}$/.test(values.startDate)||!/^\d{4}-\d{2}-\d{2}$/.test(values.endDate))errors.push(t('Enter both leave dates.','ระบุวันเริ่มและสิ้นสุดการลา'));else values.days=Math.round((new Date(values.endDate+'T00:00:00Z')-new Date(values.startDate+'T00:00:00Z'))/86400000)+1;}
 if(collection==='events'&&(!Number.isInteger(Number(values.attendees))||Number(values.attendees)<0))errors.push(t('Attendees must be a whole, non-negative number.','จำนวนแขกต้องเป็นจำนวนเต็มไม่ติดลบ'));
 if(collection==='recipes'&&values.menuItemId&&values.inventoryId&&A.scoped('recipes',scope).some(x=>x.id!==old?.id&&x.menuItemId===values.menuItemId&&x.inventoryId===values.inventoryId))errors.push(t('This menu item already has that stock mapping. Edit its existing quantity instead of adding a duplicate.','เมนูนี้เชื่อมสินค้านี้แล้ว ให้แก้จำนวนรายการเดิมแทนการเพิ่มซ้ำ'));
 if(collection==='recipes'&&values.inventoryId){const item=A.row('inventory',values.inventoryId);values.unit=item?.unit;values.coverage='Partial demonstration recipe';}
 if(collection==='leaves'&&values.endDate<values.startDate)errors.push(t('Check the leave dates.','ตรวจสอบวันที่ลา'));
 return errors;
};
A.saveRecordEdit=()=>{
 const f=document.getElementById('record-edit-form'),key=f.dataset.collection,old=A.row(key,f.dataset.id),values=Object.fromEntries(new FormData(f)),errors=A.validateOperationalRecord(key,values,old);
 if(errors.length){document.getElementById('record-edit-error').textContent=errors.join(' ');return}
 if(key==='inventory')Object.assign(values,A.stockValues({...old,...values},old.onHand));
 if(key==='menuItems'){values.contribution=Math.round((values.price-values.recipeCost)*100)/100;values.foodCostPercent=values.price?Math.round(values.recipeCost/values.price*10000)/100:null;}
 if(key==='campaigns')values.remainingBudget=values.plannedBudget-(old.spendToDate||0);
 if(key==='events'){values.balanceDue=Math.max(0,Math.round((Number(values.revenueForecast)-(old.depositReceived||0))*100)/100);values.refundDue=Math.max(0,Math.round(((old.depositReceived||0)-Number(values.revenueForecast))*100)/100);}
 if(key==='events')Object.assign(values,{eventOrderStatus:'awaiting_final_client_signoff',clientSignoffStatus:'pending',clientSignedOffAt:null});
 A.patch(key,old.id,values);A.log('Edited '+A.collectionName(key)+' '+old.id,old.id,old.propertyId);A.openRecord(key,old.id);A.toast(t('Changes saved.','บันทึกการแก้ไขแล้ว'));
};
A.saveRecordCreate=()=>{
 const f=document.getElementById('record-create-form'),key=f.dataset.collection,values=Object.fromEntries(new FormData(f)),errors=A.validateOperationalRecord(key,values,null);
 const description=values.description||values.body||values.objective||'';if(description.trim().length<20)errors.push(t('Add a useful description of at least 20 characters.','เพิ่มรายละเอียดอย่างน้อย 20 ตัวอักษร'));
 if(errors.length){document.getElementById('record-create-error').textContent=errors.join(' ');return}
 values.id=A.uid(key.toUpperCase());values.createdAt=A.now();values.status||='draft';values.isDemo=true;values.sourceId='LOCAL-DEMO-RECORD';
 if(key==='inventory'){Object.assign(values,{unit:values.unit||'piece',reserved:0,onHand:0,available:0,stockValue:0,reorderQuantity:values.targetStock,status:values.reorderPoint>0?'reorder':'healthy'});}
 if(['assets','equipment'].includes(key)){values.condition||='needs_inspection';values.ownerDepartmentId=values.propertyId+'-engineering';}
 if(key==='menuItems'){values.contribution=Math.round((values.price-values.recipeCost)*100)/100;values.foodCostPercent=values.price?Math.round(values.recipeCost/values.price*10000)/100:null;}
 if(key==='campaigns'){Object.assign(values,{spendToDate:0,remainingBudget:values.plannedBudget,attributedBookingEvents:0,attributedBookingValue:0});}
 A.add(key,values);A.log('Created '+A.collectionName(key)+' '+values.id,values.id,values.propertyId);A.openRecord(key,values.id);A.toast(t('Record created with its context.','สร้างรายการพร้อมรายละเอียดแล้ว'));
};

A.orderForm=()=>{
 const scope=A.ui.route.scope,menu=A.scoped('menuItems').filter(m=>m.availability!=='unavailable');
 A.dialog(t('Create a service order','สร้างรายการสั่งอาหาร'),`<form id="order-form" data-scope="${e(scope)}"><div class="field-grid"><div class="field full"><label>${t('Menu item','เมนู')} *</label><select name="itemId">${menu.map(x=>`<option value="${e(x.id)}">${scope==='group'?e(A.scopeName(x.propertyId))+' · ':''}${e(A.row('outlets',x.outletId)?.name||'Outlet not set')} · ${e(x.name)} · ${A.money(x.price)}</option>`).join('')}</select></div><div class="field"><label>${t('Quantity','จำนวน')} *</label><input name="quantity" type="number" value="1" min="1" max="200" step="1"></div><div class="field"><label>${t('Table / service location','โต๊ะ / จุดบริการ')} *</label><input name="table" required placeholder="T4 / Room service"></div><div class="field full"><label>${t('Guest request and kitchen note','คำขอแขกและบันทึกครัว')}</label><textarea name="notes" rows="3" placeholder="${t('Dietary request, service time and anything the kitchen must confirm.','ข้อจำกัดอาหาร เวลาเสิร์ฟ และสิ่งที่ครัวต้องยืนยัน')}"></textarea></div></div><div class="scope-note">${A.icon('food')}<span>${t('This creates a local service order. The kitchen must confirm dietary needs; ingredient photos are not allergen evidence.','สร้างรายการบริการในเครื่อง ครัวต้องยืนยันข้อจำกัดอาหาร ภาพวัตถุดิบไม่ใช่หลักฐานสารก่อภูมิแพ้')}</span></div><div class="form-error" id="order-form-error"></div></form>`,A.button(t('Create order','สร้างรายการ'),'order-create-save',{kind:'primary'}),{type:'order-create'});
};
A.actionHandlers['order-create-save']=()=>{
 const f=document.getElementById('order-form'),d=Object.fromEntries(new FormData(f)),item=A.row('menuItems',d.itemId),n=Number(d.quantity);
 if(!item||!Number.isInteger(n)||n<1||n>200||!d.table.trim()){document.getElementById('order-form-error').textContent=t('Choose an available dish, whole quantity from 1 to 200, and a service location.','เลือกเมนู จำนวนเต็ม 1 ถึง 200 และจุดบริการ');return}
 if(f.dataset.scope!=='group'&&item.propertyId!==f.dataset.scope){document.getElementById('order-form-error').textContent=t('Choose a menu item from the current hotel.','เลือกเมนูของโรงแรมปัจจุบัน');return}
 if(item.availability==='unavailable'){document.getElementById('order-form-error').textContent=t('This dish is marked unavailable.','เมนูนี้ไม่พร้อมขาย');return}
 const row={id:A.uid('ORDER'),propertyId:item.propertyId,outletId:item.outletId,name:'Order · '+item.name,itemId:item.id,item:item.name,quantity:n,unitPrice:item.price,total:Math.round(n*item.price*100)/100,table:d.table.trim(),notes:d.notes,status:'new',stockApplied:false,date:A.today(),createdAt:A.now(),description:n+' × '+item.name+' for '+d.table+'. '+(d.notes||'No guest-specific instructions recorded.')+' Confirm preparation and service; the mapped ingredients are issued once on service completion.',isDemo:true,sourceId:'LOCAL-DEMO-ORDER'};A.add('orders',row);A.openRecord('orders',row.id);A.toast(t('Order created.','สร้างรายการสั่งแล้ว'));return true;
};

A.purchaseForm=(itemId=null)=>{
 const scope=A.ui.route.scope,items=A.scoped('inventory'),item=itemId&&A.row('inventory',itemId);
 A.dialog(t('Prepare a purchase request','เตรียมคำขอซื้อ'),`<form id="purchase-form" data-scope="${e(scope)}"><div class="field-grid"><div class="field full"><label>${t('Stock item','สินค้า')} *</label><select name="itemId">${items.map(x=>`<option value="${e(x.id)}" ${x.id===itemId?'selected':''}>${e(A.scopeName(x.propertyId))} · ${e(x.name)} · ${A.n(x.available)} ${e(x.unit)} ${t('available','พร้อมใช้')}</option>`).join('')}</select></div><div class="field"><label>${t('Quantity in the item’s stock unit','จำนวนตามหน่วยสต็อกสินค้า')} *</label><input name="quantity" type="number" min="0.01" step="any" value="${item?.reorderQuantity||1}"></div><div class="field"><label>${t('Expected delivery','คาดว่าจะได้รับ')}</label><input name="expectedDeliveryDate" type="date" value="2026-12-20"></div><div class="field full"><label>${t('Reason, compatibility and delivery requirements','เหตุผล ความเข้ากันได้ และข้อกำหนดส่งมอบ')} *</label><textarea name="note" minlength="20" rows="4"></textarea></div></div><p class="hint">${t('The item’s recorded supplier and unit cost are used. The request waits for approval; no supplier order is sent.','ใช้ผู้ขายและราคาต่อหน่วยของสินค้า คำขอรออนุมัติ ยังไม่ส่งใบสั่งซื้อให้ผู้ขาย')}</p><div class="form-error" id="purchase-error"></div></form>`,A.button(t('Create purchase request','สร้างคำขอซื้อ'),'purchase-create-save',{kind:'primary'}),{type:'purchase-create'});
};
A.actionHandlers['purchase-create-save']=()=>{
 const f=document.getElementById('purchase-form'),d=Object.fromEntries(new FormData(f)),item=A.row('inventory',d.itemId),n=Number(d.quantity),note=d.note.trim();
 if(!item||!(n>0)||!Number.isFinite(n)||note.length<20||!d.expectedDeliveryDate){document.getElementById('purchase-error').textContent=t('Choose an item, positive quantity, delivery date and a clear reason.','เลือกสินค้า จำนวนบวก วันที่ส่งมอบ และเหตุผลที่ชัดเจน');return}
 if(f.dataset.scope!=='group'&&item.propertyId!==f.dataset.scope){document.getElementById('purchase-error').textContent=t('Choose stock from the current hotel.','เลือกสินค้าของโรงแรมปัจจุบัน');return}
 if(!item.supplierId){document.getElementById('purchase-error').textContent=t('This stock item needs a supplier before a purchase can be requested.','กำหนดผู้ขายให้สินค้าก่อนขอซื้อ');return}
 const id=A.uid('PO'),total=Math.round(n*item.unitCost*100)/100,row={id,number:id,propertyId:item.propertyId,supplierId:item.supplierId,status:'pending_approval',currency:'THB',total,expectedDeliveryDate:d.expectedDeliveryDate,description:note,lines:[{inventoryId:item.id,description:item.name,quantity:n,unit:item.unit,unitCost:item.unitCost,total,receivedQuantity:0}],createdAt:A.now(),sourceId:'LOCAL-DEMO-PO',isDemo:true};
 A.add('purchaseOrders',row);A.add('approvals',{id:A.uid('APPROVAL'),propertyId:item.propertyId,type:'purchase',recordType:'purchaseOrders',recordId:id,requestedAt:A.now(),approverId:A.prop(item.propertyId).generalManagerId,amount:total,status:'pending',reason:note,isDemo:true,sourceId:'LOCAL-DEMO-APPROVAL'});A.openRecord('purchaseOrders',id);A.toast(t('Purchase request is ready for review.','คำขอซื้อพร้อมให้ตรวจสอบ'));return true;
};
A.actionHandlers['inventory-purchase']=node=>{A.purchaseForm(node.dataset.id);return true};
})();
