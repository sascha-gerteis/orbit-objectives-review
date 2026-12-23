import {RECORDING_SAMPLES14,recordingSample14,validateRecordingReference14} from './recording-samples14.mjs';

const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mediaUrl=filename=>new URL('../media/recordings/'+filename,import.meta.url).href;
const button=(label,action,asset)=>`<button type="button" class="aq-button" data-action="${E(action)}" data-asset="${E(asset)}">${E(label)}</button>`;
const translate=(lang,en,th)=>lang==='th'?th:en;

function player(sample,{offset=0,lang='en'}={}){
  return `<div class="r14-recording-player"><video controls playsinline preload="metadata" poster="${E(mediaUrl(sample.poster))}" data-r14-recording="${E(sample.id)}" data-r14-offset="${offset}" aria-label="${E(lang==='th'?sample.titleTh:sample.title)}"><source src="${E(mediaUrl(sample.filename))}" type="video/mp4">${translate(lang,'Your browser cannot play this sample recording.','เบราว์เซอร์ไม่สามารถเล่นวิดีโอตัวอย่างนี้ได้')}</video><p class="r14-media-error" role="status" hidden>${translate(lang,'Recording unavailable. Keep the complete release together or reload. The written description remains available.','วิดีโอไม่พร้อมใช้งาน กรุณาเก็บไฟล์รุ่นนี้ให้ครบหรือโหลดใหม่ ยังสามารถอ่านคำอธิบายได้')}</p></div>`;
}

export function recordingEvidence14(record,lang='en'){
  const reference=record?.recordingReference,sample=reference&&recordingSample14(reference.assetId);
  if(!sample)return '';
  return `<section class="r14-case-recording"><h3>${translate(lang,'Linked sample recording','วิดีโอตัวอย่างที่เชื่อมโยง')}</h3><p><strong>${E(lang==='th'?sample.classificationTh:sample.classification)}</strong> · ${translate(lang,'Recorded offset','ตำแหน่งวิดีโอ')} ${E(reference.offsetSeconds)}s</p>${player(sample,{offset:reference.offsetSeconds,lang})}<p>${E(lang==='th'?sample.descriptionTh:sample.description)}</p><p class="aq-info">${translate(lang,'This case preserves the sample asset and timestamp. The recording is an illustrative reference, not evidence of an actual park incident. Case closure and qualified operating release remain separate.','เคสนี้เก็บข้อมูลวิดีโอตัวอย่างและตำแหน่งเวลา วิดีโอเป็นตัวอย่างประกอบ ไม่ใช่หลักฐานเหตุการณ์จริงในสวนสนุก การปิดเคสแยกจากการอนุญาตเปิดใช้งานโดยผู้มีหน้าที่รับผิดชอบ')}</p></section>`;
}

export function withMediaExperience14(base,c,{openCase}={}){
  let pendingObservation=null;
  const lang=()=>c.getLang?.()||'en',t=(en,th)=>translate(lang(),en,th),S=()=>c.getState();
  const canShow=section=>section==='Security'||section==='My Tools'&&S()?.actor?.departmentId==='security';

  function renderRecordings(){
    return `<section class="aq-panel r14-recordings" id="r14-recordings"><header><div><p class="aq-eyebrow">${t('RECORDING REVIEW','ตรวจสอบวิดีโอ')}</p><h2>${t('Two playable examples','วิดีโอตัวอย่างที่เล่นได้ 2 รายการ')}</h2><p>${t('Generic indoor public-area footage. Neither clip shows Aquaverse. Live camera sources are still not connected.','ตัวอย่างพื้นที่ส่วนกลางภายในอาคาร ทั้งสองคลิปไม่ใช่ภาพ Aquaverse และยังไม่มีการเชื่อมต่อกล้องสด')}</p></div></header><div class="r14-recording-grid">${RECORDING_SAMPLES14.map(sample=>{
      const cases=(S()?.incidents||[]).filter(r=>r.recordingReference?.assetId===sample.id);
      return `<article class="r14-recording-card"><p class="r14-media-kind">${E(lang()==='th'?sample.classificationTh:sample.classification)}</p><h3>${E(lang()==='th'?sample.titleTh:sample.title)}</h3>${player(sample,{lang:lang()})}<p>${E(lang()==='th'?sample.descriptionTh:sample.description)}</p><p class="r14-media-credit">${E(sample.source)} · ${sample.durationSeconds}s · <a href="${E(sample.sourceUrl)}" target="_blank" rel="noopener">${t('Source','แหล่งที่มา')}</a> · <a href="${E(sample.licenseUrl)}" target="_blank" rel="noopener">${t('Licence / terms','สิทธิ์ใช้งาน / ข้อกำหนด')}</a></p><div class="r14-media-actions">${button(t('Log a sample observation','บันทึกสิ่งที่สังเกตจากตัวอย่าง'),'media14-recording-observe',sample.id)}</div><p class="r14-media-hint">${t('Pause at the point you want to record. Its timestamp stays with the case.','หยุดวิดีโอที่ต้องการบันทึก ตำแหน่งเวลาจะถูกเก็บไว้กับเคส')}</p>${cases.length?`<div class="r14-recording-cases"><strong>${t('Linked cases visible to you','เคสที่เชื่อมโยงและคุณมีสิทธิ์ดู')}</strong>${cases.map(r=>`<button type="button" class="r14-case-link" data-action="p12-case" data-id="${E(r.id)}"><span>${E(r.title)}</span><small>${E(r.status)} · ${E(r.recordingReference.offsetSeconds)}s</small></button>`).join('')}</div>`:''}</article>`;
    }).join('')}</div><details class="r14-recording-help"><summary>${t('How recording review works','วิธีตรวจสอบวิดีโอ')}</summary><ol><li>${t('Play, pause or seek using the video controls. Read the classification before making an observation.','เล่น หยุด หรือเลื่อนเวลาโดยใช้ตัวควบคุม อ่านประเภทวิดีโอก่อนบันทึกสิ่งที่สังเกต')}</li><li>${t('Log an observation and describe only what is visible. The existing case queue routes it to the named response team.','บันทึกเฉพาะสิ่งที่มองเห็น ระบบเคสเดิมจะส่งต่อให้ทีมตอบสนองที่ระบุ')}</li><li>${t('Open the linked case to acknowledge, assign follow-up work and record the outcome through the existing review process.','เปิดเคสที่เชื่อมโยงเพื่อรับทราบ มอบหมายงานติดตาม และบันทึกผลตามขั้นตอนตรวจรับเดิม')}</li></ol><p>${t('The spill box is a manual annotation in a generated clip. No live detection, face recognition or automatic operational release runs here.','กรอบของเหลวหกเป็นคำอธิบายภาพที่กำหนดด้วยคนในคลิปที่สร้างขึ้น ไม่มีการตรวจจับสด การจดจำใบหน้า หรือการอนุญาตเปิดใช้งานอัตโนมัติ')}</p></details></section>`;
  }

  function hydrate(){
    for(const video of document.querySelectorAll('video[data-r14-recording]')){
      if(video.dataset.r14Bound)continue;
      video.dataset.r14Bound='1';
      const failure=()=>{const note=video.parentElement?.querySelector('.r14-media-error');if(note)note.hidden=false;};
      video.addEventListener('error',failure);video.querySelector('source')?.addEventListener('error',failure);
      const seek=()=>{const offset=Number(video.dataset.r14Offset);if(Number.isFinite(offset)&&offset>0&&Number.isFinite(video.duration))video.currentTime=Math.min(offset,video.duration);};
      if(video.readyState>=1)seek();else video.addEventListener('loadedmetadata',seek,{once:true});
    }
  }

  function observationForm(assetId){
    const sample=recordingSample14(assetId);if(!sample)return;
    const video=document.querySelector(`#modal-root video[data-r14-recording="${sample.id}"]`)||document.querySelector(`video[data-r14-recording="${sample.id}"]`);
    const offset=Math.max(0,Math.min(sample.durationSeconds,Number(video?.currentTime)||0));video?.pause();
    pendingObservation={assetId:sample.id,offsetSeconds:offset};
    const fields=`<p class="aq-info"><strong>${E(lang()==='th'?sample.classificationTh:sample.classification)}</strong><br>${E(lang()==='th'?sample.descriptionTh:sample.description)}</p>${player(sample,{offset,lang:lang()})}${c.field(t('Sample observation title','หัวข้อสิ่งที่สังเกตจากตัวอย่าง'),'title','','text','required minlength="5" maxlength="200"')}${c.field(t('What is visibly happening?','มองเห็นอะไรเกิดขึ้น?'),'description','','textarea','required minlength="15" maxlength="3000"')}${c.field(t('Recording offset (seconds)','ตำแหน่งวิดีโอ (วินาที)'),'offsetSeconds',offset.toFixed(2),'number',`required min="0" max="${sample.durationSeconds}" step="0.01"`)}${c.select(t('Response category','ประเภทการตอบสนอง'),'category',[['Security',t('Security','รักษาความปลอดภัย')],['Guest support',t('Guest support','บริการผู้มาใช้บริการ')],['Engineering',t('Engineering','วิศวกรรม')],['Operations',t('Operations','ปฏิบัติการ')]],'Security')}<p>${t('Location: illustrative indoor public area, not the Aquaverse site. This creates a demonstration case and preserves the recording reference. It does not dispatch an emergency response.','สถานที่: พื้นที่ส่วนกลางจำลองภายในอาคาร ไม่ใช่สถานที่จริงของ Aquaverse การบันทึกจะสร้างเคสสาธิตและเก็บข้อมูลวิดีโออ้างอิง ไม่ได้ส่งหน่วยฉุกเฉิน')}</p>`;
    c.openModal(t('Log a sample observation','บันทึกสิ่งที่สังเกตจากตัวอย่าง'),c.formShell('media14-recording-observation',fields,`data-asset="${E(sample.id)}"`),`<button type="submit" class="aq-button primary" form="media14-recording-observation">${t('Save sample case','บันทึกเคสตัวอย่าง')}</button><button type="button" class="aq-button" data-action="close">${t('Cancel','ยกเลิก')}</button>`,true);hydrate();
  }

  return {
    ...base,
    render(section){const html=base.render(section);return canShow(section)?`${html||''}${renderRecordings()}`:html;},
    async handleAction(b,event){if(b.dataset.action==='media14-recording-observe'){observationForm(b.dataset.asset);return true;}const handled=await base.handleAction(b,event);hydrate();return handled;},
    async handleSubmit(form,event){
      if(form.id!=='media14-recording-observation'){const handled=await base.handleSubmit(form,event);hydrate();return handled;}
      if(form.dataset.submitting==='true')return true;
      const showError=message=>{const node=form.querySelector('[data-error]');if(node){node.textContent=message;node.focus?.();}else c.toast(message);};
      try{
        if(!pendingObservation||pendingObservation.assetId!==form.dataset.asset)throw Error(t('Reopen the recording before logging this observation.','เปิดวิดีโออีกครั้งก่อนบันทึก'));
        if(form.reportValidity&&!form.reportValidity())return true;
        const values=Object.fromEntries(new FormData(form)),reference=validateRecordingReference14({assetId:form.dataset.asset,offsetSeconds:Number(values.offsetSeconds)});
        const title=String(values.title||'').trim(),description=String(values.description||'').trim();
        if(title.length<5||description.length<15)throw Error(t('Add a title and describe the visible condition.','เพิ่มหัวข้อและอธิบายสิ่งที่มองเห็น'));
        form.dataset.submitting='true';form.setAttribute('aria-busy','true');
        const submit=document.querySelector('[form="media14-recording-observation"][type="submit"]');if(submit)submit.disabled=true;
        const result=await c.command('incident.create',{title:t('Sample: ','ตัวอย่าง: ')+title,description:t('Demonstration recording review. This is not an actual Aquaverse incident.\n\n','การตรวจวิดีโอตัวอย่าง ไม่ใช่เหตุการณ์จริงที่ Aquaverse\n\n')+description,location:'Illustrative indoor public area · not Aquaverse',category:values.category,severity:'normal',restricted:false,recordingReference:reference});
        pendingObservation=null;c.closeModal();openCase?.(result.id);hydrate();c.toast(t('Sample case saved with its recording and timestamp.','บันทึกเคสตัวอย่างพร้อมข้อมูลวิดีโอและเวลาแล้ว'));
      }catch(error){showError(error.message);form.dataset.submitting='false';form.removeAttribute('aria-busy');const submit=document.querySelector('[form="media14-recording-observation"][type="submit"]');if(submit)submit.disabled=false;}
      return true;
    },
    hydrate(){base.hydrate?.();hydrate();}
  };
}
