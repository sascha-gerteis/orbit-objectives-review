(function(root){
  'use strict';
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const hotelKey='orbit-hospitality-workspace-v6';
  const keys=[hotelKey,'orbit-aquaverse-11-operations','orbit-aquaverse-finance-v11',...['hotel','hospitality'].flatMap(x=>['city','azure','grand'].map(p=>'orbit12-financial-'+x+'-'+p)),'orbit12-financial-park-aquaverse'];
  function assertSnapshot(key,value){
    if(!keys.includes(key)||!object(value))throw Error('Invalid shared record collection.');
    if(key===hotelKey){
      if(value.version!==3||!['patches','created','preferences','attachments'].every(k=>object(value[k]))||!['activity','meetings'].every(k=>Array.isArray(value[k])))throw Error('Invalid hospitality workspace snapshot.');
      if(!Object.values(value.created).every(Array.isArray)||!Object.values(value.patches).every(object))throw Error('Invalid hospitality record collections.');
      if(value.drafts!==undefined&&!object(value.drafts))throw Error('Invalid hospitality drafts.');
    }else if(key==='orbit-aquaverse-11-operations'){
      if(!Number.isInteger(value.revision)||value.revision<1||!object(value.rows)||!Object.values(value.rows).every(rows=>Array.isArray(rows)&&rows.every(r=>object(r)&&typeof r.id==='string')))throw Error('Invalid park register snapshot.');
    }else if(key==='orbit-aquaverse-finance-v11'){
      if(value.version!==11||!Array.isArray(value.history)||typeof value.updatedAt!=='string')throw Error('Invalid park financial plan.');
    }else{
      if(value.schema!==12||!object(value.policy)||!object(value.periods)||!['employees','foc','events'].every(k=>Array.isArray(value[k]))||!Number.isInteger(value.sequence)||key.split('-').at(-1)!==value.propertyId)throw Error('Invalid financial control snapshot.');
    }
    return value;
  }
  root.ORBIT_SHARED_SCHEMA={keys,hotelKey,assertSnapshot};
})(globalThis);
