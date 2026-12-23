/* ORBIT 8 Marketing Studio. Pure state rules, shared by browser and server. */
(function () {
  'use strict';
  const A = window.Orbit, E = A.v8Engine;
  const M = A.v8MarketingModel = {};
  const kinds = ['content','search','campaign','email','media','influencer'];
  const managers = ['group_executive','general_manager','director','department_manager','assistant_manager','supervisor','shared_director','shared_manager'];
  const fieldSets = {
    content:['brief','copy','channel','language','tone','cta','asset','scheduleAt','deliveryStatus','variants','factsChecked','rightsChecked','campaign'],
    search:['channel','query','pageUrl','brief','headline','metaDescription','pageCopy','checklist','sampleImpressions','sampleClicks','samplePeriod','reference','factsChecked','rightsChecked'],
    campaign:['channel','brief','audience','headline','copy','budget','dailyBudget','startDate','endDate','landingUrl','keywords','negativeKeywords','measurement','utm','factsChecked','rightsChecked'],
    email:['subject','preheader','brief','copy','segment','cta','landingUrl','scheduleAt','deliveryStatus','factsChecked','rightsChecked'],
    media:['brief','asset','format','headline','subline','script','shots','factsChecked','rightsChecked'],
    influencer:['channel','creator','brief','visitDate','deliverables','benefits','deliverableLinks','caseId','factsChecked','rightsChecked']
  };
  const referenceAssets = ['double-room','twin-room','resort-pool-context','hotel-exterior-context','thai-hotel-exterior-context','breakfast-buffet','pad-thai','grilled-seabass','mango-sticky-rice','basil-chicken','cafe-latte','tropical-fruit-plate','fresh-lime-soda'].map(x=>'media/'+x+'.jpg');
  M.referenceAssets = referenceAssets;
  const clean = value => String(value == null ? '' : value).trim();
  const realDate = value => {if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value;};
  const routeFor = row => ({content:'caption-studio',search:'search-studio',campaign:'campaign-planner',email:'email-studio',media:'media-library',influencer:'influencer-desk'})[row.kind];
  const marketingOwner = (people, propertyId) => people.find(p => p.propertyId===propertyId && p.departmentCode==='commercial' && /marketing.*executive|content.*executive/i.test(p.role)) || people.find(p=>p.propertyId===propertyId&&p.departmentCode==='commercial'&&!managers.includes(p.level));
  const marketingReviewer = (people, propertyId, owner) => people.find(p=>p.id===owner?.managerId&&p.departmentCode==='commercial') || people.find(p=>p.propertyId===propertyId&&p.departmentCode==='commercial'&&managers.includes(p.level)&&p.id!==owner?.id);
  M.kinds = kinds;
  M.fieldSets = fieldSets;
  M.routeFor = routeFor;
  M.captionVariants = function(row) {
    const name = A.prop(row.propertyId)?.name || row.propertyId;
    const d=row.data||{}, brief=clean(d.brief), cta=clean(d.cta)||'Ask our team for available dates and current details.';
    const lines = brief.split(/\n+/).map(clean).filter(Boolean);
    const message = lines.join(' ');
    const en = d.tone==='concise' ? name+'\n\n'+message+'\n\n'+cta :
      d.tone==='editorial' ? 'A moment to look forward to at '+name+'.\n\n'+message+'\n\n'+cta :
      'Make your next stay a little more memorable.\n\n'+message+'\n\n'+name+' — '+cta;
    const th = name+'\n\n'+message+'\n\n'+(d.cta||'สอบถามทีมงานเพื่อยืนยันรายละเอียดและวันที่ว่าง');
    return [
      {language:d.language==='th'?'th':'en',label:d.language==='th'?'ร่างหลักจากข้อมูลของคุณ':'Main draft from your brief',text:d.language==='th'?th:en},
      {language:d.language==='th'?'th':'en',label:d.language==='th'?'ฉบับสั้น':'Short version',text:name+'\n\n'+(lines[0]||message)+'\n\n'+cta},
      {language:d.language==='th'?'th':'en',label:d.language==='th'?'ฉบับเน้นการสอบถาม':'Enquiry-led version',text:(d.language==='th'?'กำลังวางแผนการเข้าพักครั้งต่อไปใช่ไหม?':'Planning your next visit?')+'\n\n'+message+'\n\n'+cta}
    ];
  };
  M.seedRows = function () {
    const people=A.get('people'), rows=[];
    A.properties().forEach(function(p,pi) {
      const owner=marketingOwner(people,p.id), reviewer=marketingReviewer(people,p.id,owner);
      if(!owner||!reviewer) return;
      let number=0;
      const add=function(kind,title,status,data) {
        const item={id:'STUDIO-'+p.id.toUpperCase()+'-'+kind.toUpperCase()+'-'+(++number),propertyId:p.id,departmentCode:'commercial',kind,title,ownerId:owner.id,reviewerId:reviewer.id,requesterId:owner.id,status,revision:1,data,createdAt:'2026-12-18T03:00:00.000Z',updatedAt:'2026-12-18T03:00:00.000Z',history:[{at:'2026-12-18T03:00:00.000Z',actorId:owner.id,action:'Supplied demonstration brief'}],isDemo:true};
        rows.push(item);return item;
      };
      const stories=[
        ['January stays','Instagram','draft','2026-12-21T18:00:00+07:00','A relaxed stay with comfortable rooms and breakfast. Ask the reservations team to confirm the room category, dates and current package details.','media/double-room.jpg'],
        ['Festive dining story','Facebook','review','2026-12-23T12:00:00+07:00','Share a welcoming dining moment with your family. Our food and beverage team can confirm the seasonal menu, availability and dietary requests.','media/breakfast-buffet.jpg'],
        ['Weekend at the pool','Instagram','approved','2026-12-26T17:30:00+07:00','Make time to unwind beside the pool. Contact the hotel to confirm opening hours, guest access and available stay dates.','media/resort-pool-context.jpg'],
        ['New Year dining reminder','LINE','scheduled','2026-12-28T16:00:00+07:00','Planning a celebration? Ask our team about the current dining options and available tables before making your plans.','media/grilled-seabass.jpg'],
        ['Wedding venue walkthrough','TikTok','draft','2026-12-29T18:00:00+07:00','A venue visit helps you picture your wedding day. Our events team can arrange a viewing and discuss the space, menu and setup you need.','media/hotel-exterior-context.jpg'],
        ['Meet the breakfast team','Facebook','approved','2026-12-30T08:00:00+07:00','Start with a warm welcome and a well-prepared breakfast. Ask our team about current breakfast service and dietary requests.','media/breakfast-buffet.jpg']
      ];
      stories.forEach(function(s,i){
        const r=add('content',s[0],s[2],{brief:s[4],copy:p.name+'\n\n'+s[4]+'\n\nAsk our team for details.',channel:s[1],language:'en',tone:'warm',cta:'Ask our team for details.',asset:s[5],campaign:i<3?'January stays':'Festive season',scheduleAt:s[3],deliveryStatus:s[2]==='scheduled'?'connection_required':'not_scheduled',factsChecked:['approved','scheduled'].includes(s[2]),rightsChecked:['approved','scheduled'].includes(s[2])});
        r.data.variants=M.captionVariants(r);
      });
      add('search','Improve the rooms page title','draft',{channel:'SEO',query:'hotel rooms pattaya',pageUrl:'https://'+p.id+'.example/rooms',brief:'Clarify the room category, location and booking route without adding unsupported amenities.',headline:'Rooms and stays at '+p.name,metaDescription:'Explore room categories at '+p.name+'. Ask the reservations team about dates, current offers and room details.',pageCopy:'Compare the room categories and contact Reservations for the current availability and package terms.',checklist:[{label:'Confirm room facts with Reservations',done:true},{label:'Review the title and meta description',done:false},{label:'Verify the page link and booking route',done:false}],sampleImpressions:2840+pi*1930,sampleClicks:142+pi*67,samplePeriod:'1–17 Dec 2026, supplied demonstration snapshot',reference:'Search Console connection not configured',factsChecked:false,rightsChecked:true});
      add('search','Keep hotel facts consistent in AI answers','review',{channel:'GEO',query:'hotel with meeting space in Pattaya',pageUrl:'https://'+p.id+'.example/meetings',brief:'Create clear factual meeting information that can be verified against the approved venue brief.',headline:'Meetings at '+p.name,metaDescription:'Find the current venue information and contact the events team.',pageCopy:'Room capacities, available layouts and included equipment must match the approved event brief.',checklist:[{label:'Verify name, location and contact information',done:true},{label:'Confirm meeting capacities with Banquet',done:true},{label:'Add concise factual questions and answers',done:false}],samplePeriod:'Planning example; no AI visibility measurement claimed',reference:'Approved hotel and event information',factsChecked:false,rightsChecked:true});
      add('search','Prepare dining FAQs','approved',{channel:'SEO',query:'breakfast and dietary requests',pageUrl:'https://'+p.id+'.example/dining',brief:'Answer common guest questions using the dining team’s approved information.',headline:'Dining questions answered',metaDescription:'Contact the dining team for current breakfast, menu and dietary information.',pageCopy:'What time is breakfast served? Confirm the current hours with the hotel. Can you accommodate dietary needs? Please share your request with the dining team before your visit.',checklist:[{label:'Food and beverage team confirms the wording',done:true},{label:'Avoid promises about allergen-free preparation',done:true},{label:'Website editor receives the approved brief',done:false}],sampleImpressions:1680+pi*900,sampleClicks:94+pi*35,samplePeriod:'1–17 Dec 2026, supplied demonstration snapshot',reference:'Website editing connection not configured',factsChecked:true,rightsChecked:true});
      add('campaign','January stay enquiries','review',{channel:'Google Search',brief:'Reach travelers looking for a hotel stay in Pattaya. Optimize toward a measured booking enquiry, not clicks alone.',audience:'People researching Pattaya stays; approved market and language settings to be confirmed.',headline:p.name+' | Plan your stay',copy:'Explore room options and ask our reservations team about available dates.',budget:18000+pi*6000,dailyBudget:600+pi*200,startDate:'2027-01-01',endDate:'2027-01-30',landingUrl:'https://'+p.id+'.example/stays',keywords:'Pattaya hotel\nPattaya room booking',negativeKeywords:'jobs\nfree accommodation\nlong-term rental',measurement:'Enquiry confirmation + booking reference reconciliation',utm:'utm_source=google&utm_medium=cpc&utm_campaign=january_stays',factsChecked:false,rightsChecked:true});
      add('campaign','Dining discovery','draft',{channel:'Meta',brief:'Introduce dining options to nearby residents and staying guests.',audience:'Approved local audience around the property; Thai and English creative variants.',headline:'A reason to gather',copy:'Discover the current dining options at '+p.name+'.',budget:9000+pi*3000,dailyBudget:300+pi*100,startDate:'2026-12-22',endDate:'2027-01-20',landingUrl:'https://'+p.id+'.example/dining',keywords:'Dining\nCelebrations',negativeKeywords:'',measurement:'Menu views and confirmed table enquiries',utm:'utm_source=meta&utm_medium=paid_social&utm_campaign=dining',factsChecked:false,rightsChecked:false});
      add('email','January stay inspiration','draft',{subject:'Your next stay at '+p.name,preheader:'Room options, dining and a little time to unwind.',brief:'An inspiration email for opted-in previous guests, linking to verified room information.',copy:'Hello,\n\nPlanning time away? Explore the room categories and dining options at '+p.name+'. Our reservations team can help you choose available dates and confirm the current package details.\n\nWe look forward to welcoming you.',segment:'Opted-in previous leisure guests',cta:'Explore available stays',landingUrl:'https://'+p.id+'.example/stays',scheduleAt:'2026-12-27T10:00:00+07:00',deliveryStatus:'not_scheduled',factsChecked:false,rightsChecked:false});
      add('email','Corporate planning for January','review',{subject:'Plan your next team gathering',preheader:'A clear brief, a suitable venue and a dedicated events team.',brief:'A follow-up for opted-in corporate contacts who asked about meeting options.',copy:'Hello,\n\nOur sales team can help you plan a meeting at '+p.name+'. Send your preferred date, guest count and requirements so we can prepare an appropriate proposal.\n\nPlease contact your account manager to discuss the next step.',segment:'Opted-in corporate enquiries',cta:'Discuss your event',landingUrl:'https://'+p.id+'.example/meetings',scheduleAt:'2026-12-23T10:30:00+07:00',deliveryStatus:'not_scheduled',factsChecked:false,rightsChecked:true});
      add('media','Poolside stay creative','draft',{brief:'Prepare a calm portrait creative using the reference image. Replace with approved property photography before external publication.',asset:'media/resort-pool-context.jpg',format:'portrait',headline:'Time to unwind',subline:p.name,script:'Open on the pool setting. Show a quiet detail. Finish with a clear enquiry invitation.',shots:'Wide property context\nPool detail\nRoom detail\nEnd card',factsChecked:false,rightsChecked:false});
      add('media','Dining carousel','review',{brief:'Three simple dining frames: a complete dish, a detail, then a clear enquiry invitation.',asset:'media/pad-thai.jpg',format:'square',headline:'Come together over good food',subline:p.name,script:'Show the complete dish first. Avoid adding menu prices unless approved in the brief.',shots:'Whole dish\nPreparation detail\nMenu enquiry end card',factsChecked:false,rightsChecked:true});
      const linkedCase=A.get('operationCases').find(c=>c.propertyId===p.id&&/influencer/i.test(c.title+' '+c.id));
      add('influencer','Creator visit: local dining story','draft',{channel:'Instagram',creator:'Local dining creator — demonstration contact',brief:'Confirm the brief and approved benefits before sending any agreement or reservation request.',visitDate:'2026-12-27',deliverables:'1 dining reel\n3 story frames\nApproved factual caption\nPerformance screenshot after publication',benefits:'Proposed hosted dining for two; approval required, no booking made.',deliverableLinks:'',caseId:linkedCase?.id||'',factsChecked:false,rightsChecked:false});
      add('influencer','Creator visit: room walkthrough','approved',{channel:'YouTube',creator:'Travel storyteller — demonstration contact',brief:'Coordinate the approved room-viewing schedule, filming boundaries and factual review with the hotel team.',visitDate:'2026-12-29',deliverables:'1 room walkthrough\n1 short edit\nCorrect property and booking links',benefits:'Approved demonstration viewing; no complimentary room-night posted.',deliverableLinks:'',caseId:linkedCase?.id||'',factsChecked:true,rightsChecked:true});
    });
    return rows;
  };
  function allowedData(kind, input, ctx) {
    ctx.require(input&&typeof input==='object'&&!Array.isArray(input),'Provide a valid brief.','VALIDATION');
    const result={};
    Object.keys(input).forEach(function(key){
      ctx.require(fieldSets[kind].includes(key),'Unsupported field: '+key,'VALIDATION');
      ctx.require(!['sampleClicks','sampleImpressions','samplePeriod','reference','deliveryStatus','factsChecked','rightsChecked','variants'].includes(key),'This field is maintained by the workflow: '+key,'VALIDATION');
      const value=input[key];
      if(['factsChecked','rightsChecked'].includes(key)){ctx.require(typeof value==='boolean','Review checks must be true or false.','VALIDATION');result[key]=value;}
      else if(['budget','dailyBudget','sampleClicks','sampleImpressions'].includes(key)){ctx.require(Number.isFinite(Number(value))&&Number(value)>=0&&Number(value)<=100000000,'Use a valid non-negative amount.','VALIDATION');result[key]=Number(value);}
      else if(key==='checklist'){
        ctx.require(Array.isArray(value)&&value.length<=15,'Use up to 15 checklist items.','VALIDATION');
        result[key]=value.map(x=>{ctx.require(x&&typeof x.label==='string'&&x.label.trim().length>0&&x.label.length<=180&&typeof x.done==='boolean','Each checklist needs a label and true/false state.','VALIDATION');return{label:x.label.trim(),done:x.done};});
      } else if(key==='variants'){
        ctx.require(Array.isArray(value)&&value.length<=3,'Use up to three caption variants.','VALIDATION');
        result[key]=value.map(x=>{ctx.require(x&&typeof x==='object','Each variant must contain a draft.','VALIDATION');return{language:clean(x.language).slice(0,10),label:clean(x.label).slice(0,100),text:clean(x.text).slice(0,6000)};});
      } else {
        ctx.require(typeof value==='string'&&value.length<=8000,'Text fields must be shorter than 8,000 characters.','VALIDATION');
        result[key]=clean(value);
      }
    });
    ['pageUrl','landingUrl'].forEach(key=>{if(result[key]){let url;try{url=new URL(result[key]);}catch(_){}ctx.require(url&&['https:','http:'].includes(url.protocol)&&!url.username&&!url.password,'Use a complete http or https page URL.','VALIDATION');}});
    if(result.asset)ctx.require(referenceAssets.includes(result.asset),'Choose a bundled reference image.','VALIDATION');
    if(result.language)ctx.require(['en','th'].includes(result.language),'Choose English or Thai.','VALIDATION');
    if(result.format)ctx.require(['square','portrait','story'].includes(result.format),'Choose a valid export format.','VALIDATION');
    if(result.channel)ctx.require(({content:['Instagram','Facebook','LINE','TikTok','LinkedIn'],search:['SEO','GEO'],campaign:['Google Search','Meta','LINE','TikTok','LinkedIn'],influencer:['Instagram','Facebook','TikTok','YouTube','Blog']})[kind]?.includes(result.channel),'Choose a supported channel for this tool.','VALIDATION');
    if(result.tone)ctx.require(['warm','concise','editorial'].includes(result.tone),'Choose a supported writing tone.','VALIDATION');
    ['startDate','endDate','visitDate'].forEach(key=>{if(result[key])ctx.require(realDate(result[key]),'Choose a real calendar date.','VALIDATION');});
    return result;
  }
  function checkPeople(row,ctx) {
    const people=ctx.people(row.propertyId,['commercial','management']);
    const owner=people.find(p=>p.id===row.ownerId), reviewer=people.find(p=>p.id===row.reviewerId);
    ctx.require(owner&&owner.departmentCode==='commercial','Choose a marketing or sales owner assigned to this hotel.','VALIDATION');
    ctx.require(reviewer&&managers.includes(reviewer.level)&&reviewer.id!==owner.id,'Choose an independent manager at this hotel to review the work.','VALIDATION');
  }
  function editable(row,ctx) {
    return row.ownerId===ctx.actorId || ctx.isManagerFor(row.propertyId,'commercial');
  }
  function reviewerAllowed(row,ctx) {
    return row.ownerId!==ctx.actorId && row.lastEditedBy!==ctx.actorId && (row.reviewerId===ctx.actorId || (['management','group'].includes(ctx.actor?.departmentCode)&&ctx.isManagerFor(row.propertyId,'commercial')));
  }
  function ready(row,ctx) {
    const d=row.data||{};
    ctx.require(clean(row.title).length>=4&&clean(d.brief).length>=20,'Add a useful title and a brief of at least 20 characters.','VALIDATION');
    if(['content','email','campaign'].includes(row.kind))ctx.require(clean(d.copy).length>=20,'Write at least 20 characters of draft copy before review.','VALIDATION');
    if(row.kind==='email')ctx.require(clean(d.subject).length>=4&&clean(d.segment)&&clean(d.landingUrl),'Add a subject, authorized audience segment and destination link.','VALIDATION');
    if(row.kind==='campaign'){
      ctx.require(Number(d.budget)>0&&Number(d.dailyBudget)>0&&Number(d.dailyBudget)<=Number(d.budget),'Set a positive total budget and a daily budget no larger than the total.','VALIDATION');
      ctx.require(realDate(d.startDate)&&realDate(d.endDate)&&d.endDate>=d.startDate,'Check the campaign start and end dates.','VALIDATION');
      ctx.require(clean(d.measurement).length>=10&&clean(d.audience).length>=10&&d.landingUrl,'Add the audience, landing page and measurement plan.','VALIDATION');
    }
    if(row.kind==='search')ctx.require(d.query&&d.pageUrl&&d.headline&&d.pageCopy,'Add the search query, page URL, title and proposed page content.','VALIDATION');
    if(row.kind==='media')ctx.require(d.asset&&d.format&&d.headline,'Choose an image, format and headline.','VALIDATION');
    if(row.kind==='influencer')ctx.require(d.creator&&realDate(d.visitDate)&&clean(d.deliverables).length>=10,'Add the creator, visit date and agreed deliverables.','VALIDATION');
  }
  function notify(row,ctx,recipients,title,body) {
    ctx.notify({propertyId:row.propertyId,recipientIds:[...new Set(recipients.filter(Boolean))],title,body,entity:{kind:routeFor(row),id:row.id},priority:'normal'});
  }
  M.ready=ready;
  M.register = function() {
    E.register({
      namespace:'studio', collections:{studioItems:'v8StudioItems'},
      seed(){return{studioItems:M.seedRows()};},
      visible(alias,row,ctx){
        if([row.ownerId,row.reviewerId,row.requesterId].includes(ctx.actorId))return true;
        if(ctx.isManagerFor(row.propertyId,'commercial'))return true;
        return row.kind!=='influencer'&&ctx.canUseDepartment(row.propertyId,['commercial']);
      },
      reduce(action,payload,ctx){
        if(action==='create'){
          const kind=clean(payload.kind),propertyId=clean(payload.propertyId);
          ctx.require(kinds.includes(kind),'Choose a valid studio tool.','VALIDATION');
          ctx.require(ctx.canUseDepartment(propertyId,['commercial']),'This role cannot create marketing work here.');
          ctx.require(clean(payload.title).length>=4&&clean(payload.title).length<=180,'Use a title of 4–180 characters.','VALIDATION');
          const row={id:ctx.uid('STUDIO'),propertyId,departmentCode:'commercial',kind,title:clean(payload.title),ownerId:clean(payload.ownerId),reviewerId:clean(payload.reviewerId),requesterId:ctx.actorId,lastEditedBy:ctx.actorId,status:'draft',data:allowedData(kind,payload.data||{},ctx),history:[],revision:1};
          if(['content','email'].includes(kind))row.data.deliveryStatus='not_scheduled';
          row.data.factsChecked=false;row.data.rightsChecked=false;
          checkPeople(row,ctx);
          ctx.require(row.ownerId===ctx.actorId||ctx.isManagerFor(propertyId,'commercial'),'Only a manager can assign a draft to another person.');
          if(payload.generate&&kind==='content'){ctx.require(clean(row.data.brief).length>=20,'Write a brief of at least 20 characters.','VALIDATION');row.data.variants=M.captionVariants(row);row.data.copy=row.data.variants[0].text;}
          const added=ctx.add('studioItems',row);
          notify(row,ctx,[row.ownerId],'New marketing brief',row.title+' is assigned to you.');
          return{row:added||row,message:'Draft saved. Nothing has been published.'};
        }
        const row=ctx.requireRow('studioItems',payload.id);
        if(action==='update'){
          ctx.require(editable(row,ctx),'Only the owner or an authorized manager can edit this brief.');
          ctx.require(!['completed','archived'].includes(row.status),'Reopen the work before editing.','STATE');
          const next={...row,title:payload.title===undefined?row.title:clean(payload.title),ownerId:payload.ownerId===undefined?row.ownerId:clean(payload.ownerId),reviewerId:payload.reviewerId===undefined?row.reviewerId:clean(payload.reviewerId),data:{...row.data,...allowedData(row.kind,payload.data||{},ctx)}};
          ctx.require(next.title.length>=4&&next.title.length<=180,'Use a title of 4–180 characters.','VALIDATION');
          checkPeople(next,ctx);
          if(next.ownerId!==row.ownerId||next.reviewerId!==row.reviewerId)ctx.require(ctx.isManagerFor(row.propertyId,'commercial'),'Only a manager can change the owner or reviewer.');
          next.data.factsChecked=false;next.data.rightsChecked=false;
          if(['content','email'].includes(row.kind))next.data.deliveryStatus='not_scheduled';
          const changed=ctx.patch('studioItems',row.id,{title:next.title,ownerId:next.ownerId,reviewerId:next.reviewerId,data:next.data,status:'draft',lastEditedBy:ctx.actorId});
          if(row.status!=='draft'||next.ownerId!==row.ownerId)notify(row,ctx,[next.ownerId,next.reviewerId],'Marketing draft changed',next.title+' needs a fresh review before publication planning.');
          return{row:changed,message:'Changes saved. Approval has been reset for the edited draft.'};
        }
        if(action==='generate'){
          ctx.require(row.kind==='content'&&editable(row,ctx),'Only the content owner or manager can build this draft.');
          ctx.require(!['completed','archived'].includes(row.status),'This item is closed.','STATE');
          ctx.require(clean(row.data.brief).length>=20,'Write a brief of at least 20 characters first.','VALIDATION');
          const variants=M.captionVariants(row),data={...row.data,variants,copy:variants[0].text,factsChecked:false,rightsChecked:false,deliveryStatus:'not_scheduled'};
          return{row:ctx.patch('studioItems',row.id,{data,status:'draft',lastEditedBy:ctx.actorId}),message:'Three template-assisted drafts prepared from your brief.'};
        }
        if(action==='transition'){
          const to=clean(payload.to);
          if(to==='review'){
            ctx.require(editable(row,ctx),'Only the owner or manager can request review.');
            ctx.require(['draft','returned'].includes(row.status),'This item is not ready for another review request.','STATE');ready(row,ctx);
            const changed=ctx.patch('studioItems',row.id,{status:'review'});
            notify(row,ctx,[row.reviewerId],'Marketing approval requested',row.title+' is ready for your review.');
            return{row:changed,message:'Sent to the named reviewer.'};
          }
          if(to==='approved'||to==='returned'){
            ctx.require(row.status==='review','This item is not awaiting review.','STATE');
            ctx.require(reviewerAllowed(row,ctx),'Approval requires the named independent manager.');
            if(to==='approved'){
              ready(row,ctx);ctx.require(payload.factsChecked===true&&payload.rightsChecked===true,'Confirm the facts, offer terms, permissions and media rights before approval.','VALIDATION');
            } else ctx.require(clean(payload.note).length>=10,'Explain the requested changes in at least 10 characters.','VALIDATION');
            const data={...row.data,factsChecked:to==='approved',rightsChecked:to==='approved'};
            const changed=ctx.patch('studioItems',row.id,{status:to,data,reviewNote:clean(payload.note).slice(0,2000)});
            notify(row,ctx,[row.ownerId],to==='approved'?'Marketing work approved':'Changes requested',row.title+(to==='approved'?' is approved.':': '+clean(payload.note)));
            return{row:changed,message:to==='approved'?'Approval recorded. External actions still require a connection.':'Returned to the owner with your note.'};
          }
          if(to==='scheduled'){
            ctx.require(['content','email'].includes(row.kind)&&editable(row,ctx),'Only the owner or manager can plan this publication.');
            ctx.require(['approved','scheduled'].includes(row.status),'Approve the content before planning publication.','STATE');
            const when=clean(payload.scheduleAt),stamp=Date.parse(when),now=Date.parse(ctx.now());
            ctx.require(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(when)&&realDate(when.slice(0,10))&&Number.isFinite(stamp)&&stamp>now,'Choose a future date and time, with its timezone.','VALIDATION');
            const changed=ctx.patch('studioItems',row.id,{status:'scheduled',data:{...row.data,scheduleAt:when,deliveryStatus:'connection_required'}});
            notify(row,ctx,[row.ownerId],'Publication plan saved',row.title+' is on the calendar. Connect the channel or publish manually; ORBIT has not sent it.');
            return{row:changed,message:'Added to the calendar. Publication is waiting for a connected channel.'};
          }
          if(to==='completed'){
            ctx.require(editable(row,ctx)&&['search','media','influencer'].includes(row.kind),'This work cannot be completed by this role.');
            ctx.require(row.status==='approved','Complete the review before recording completion.','STATE');
            if(row.kind==='search')ctx.require((row.data.checklist||[]).length>0&&row.data.checklist.every(x=>x.done),'Complete every search improvement check before closing.','VALIDATION');
            if(row.kind==='influencer')ctx.require(clean(row.data.deliverableLinks).length>=10,'Record the delivered content references before closing.','VALIDATION');
            ctx.require(clean(payload.note).length>=10,'Record what was completed in at least 10 characters.','VALIDATION');
            const changed=ctx.patch('studioItems',row.id,{status:'completed',completionNote:clean(payload.note)});
            notify(row,ctx,[row.ownerId,row.reviewerId],'Marketing work completed',row.title+': '+clean(payload.note));
            return{row:changed,message:'Completion recorded with its evidence note.'};
          }
          ctx.require(false,'Unsupported studio transition.','VALIDATION');
        }
        ctx.require(false,'Unsupported marketing command.','VALIDATION');
      }
    });
  };
  M.register();
})();
