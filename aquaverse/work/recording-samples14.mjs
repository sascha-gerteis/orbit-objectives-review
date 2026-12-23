/** Public demonstration media only. No actual site, camera or detector is implied. */
export const RECORDING_SAMPLES14=Object.freeze([
  Object.freeze({
    id:'sample-lobby-14',filename:'lobby-reference.mp4',poster:'lobby-reference-poster.jpg',
    title:'Indoor public-area reference',titleTh:'วิดีโออ้างอิงพื้นที่ส่วนกลางภายในอาคาร',
    kind:'stock-reference',classification:'Licensed stock recording',classificationTh:'วิดีโอสต็อกที่ได้รับอนุญาต',
    description:'Two people talk in a public lobby. This is stock footage for learning to review a recording, not a view of Aquaverse.',
    descriptionTh:'คนสองคนสนทนาในล็อบบี้สาธารณะ เป็นวิดีโอสต็อกสำหรับฝึกตรวจวิดีโอ ไม่ใช่ภาพ Aquaverse',
    source:'Mikhail Nilov · Pexels',sourceUrl:'https://www.pexels.com/video/man-and-woman-in-a-lobby-7821134/',
    license:'Pexels License',licenseUrl:'https://www.pexels.com/license/',durationSeconds:31.04,
    synthetic:false,annotation:'none',live:false
  }),
  Object.freeze({
    id:'sample-spill-14',filename:'spill-demo.mp4',poster:'spill-demo-poster.jpg',
    title:'Spill-response training',titleTh:'การฝึกตอบสนองเหตุของเหลวหก',
    kind:'synthetic-training',classification:'AI-generated training recording',classificationTh:'วิดีโอฝึกอบรมที่สร้างด้วย AI',
    description:'A staged indoor spill. The red box is a manually timed annotation. It is not a live detection or an actual Aquaverse incident.',
    descriptionTh:'ฉากของเหลวหกจำลองในอาคาร กรอบสีแดงกำหนดเวลาด้วยคน ไม่ใช่การตรวจจับสดหรือเหตุการณ์จริงที่ Aquaverse',
    source:'Existing ORBIT generation · Higgsfield Seedance 2.5',sourceUrl:'https://higgsfield.ai/',
    license:'Existing generated demonstration; provider terms apply',licenseUrl:'https://higgsfield.ai/',durationSeconds:10,
    synthetic:true,annotation:'manual-timed-box',live:false
  })
]);

export function recordingSample14(id){return RECORDING_SAMPLES14.find(sample=>sample.id===id)||null;}

/** Validate and canonicalise on the command boundary, never trust a caller's media label. */
export function validateRecordingReference14(reference){
  if(reference==null)return null;
  const fail=message=>{throw Object.assign(new Error(message),{status:400});};
  if(typeof reference!=='object'||Array.isArray(reference))fail('Choose a known demonstration recording.');
  const sample=recordingSample14(reference.assetId);
  if(!sample)fail('Unknown demonstration recording.');
  const offset=reference.offsetSeconds;
  if(typeof offset!=='number'||!Number.isFinite(offset)||offset<0||offset>sample.durationSeconds)fail('Recording offset must be a finite number within this recording.');
  return {version:1,assetId:sample.id,offsetSeconds:Math.round(offset*1000)/1000,durationSeconds:sample.durationSeconds,
    kind:sample.kind,sourceLabel:sample.classification,synthetic:sample.synthetic,annotation:sample.annotation,
    locationClassification:'Illustrative indoor public area; not the actual Aquaverse site',isDemo:true,live:false};
}
