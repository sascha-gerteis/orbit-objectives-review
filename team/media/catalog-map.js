/* Exact catalog-to-reference mapping. Load after app/data.js and media/assets.js.
 * This enriches catalog records only. It never creates incident attachments or
 * claims that a reference depicts an installed unit, served dish or stock batch.
 */
(function (root) {
  'use strict';
  const seed = root.ORBIT_SEED;
  const media = root.ORBIT_MEDIA || {};
  if (!seed) return;

  const menu = {
    'chicken-burger': 'menu-v5-chicken-burger',
    'iced-tea': 'menu-v5-iced-tea',
    'chicken-fried-rice': 'menu-v5-chicken-fried-rice',
    'orange': 'menu-v5-orange',
    'tomato-pasta': 'menu-tomato-pasta',
    'jok': 'menu-jok',
    'omelette': 'menu-omelette',
    'basil-chicken': 'menu-basil-chicken',
    'tofu-basil': 'menu-tofu-basil',
    'green-curry': 'menu-green-curry',
    'tom-yum': 'menu-tom-yum',
    'club': 'menu-club-sandwich',
    'fruit': 'menu-fruit',
    'mango': 'menu-mango-sticky-rice',
    'americano': 'menu-americano',
    'latte': 'menu-latte',
    'lime': 'menu-lime',
    'breakfast-buffet': 'menu-breakfast-buffet',
    'pad-thai': 'menu-pad-thai',
    'grilled-seabass': 'menu-grilled-seabass',
    'iced-coffee': 'menu-iced-coffee'
  };
  const inventory = {
    'towel': 'inventory-towels',
    'pillowcase': 'inventory-pillowcase',
    'pillow': 'inventory-pillow',
    'hose': 'inventory-hose',
    'pump-seal': 'inventory-pump-seal',
    'air-filter': 'engineering-air-filter',
    'led': 'inventory-led',
    'gloves': 'inventory-gloves',
    'detergent': 'inventory-detergent',
    'rice': 'inventory-rice',
    'eggs': 'inventory-eggs',
    'chicken': 'inventory-chicken',
    'basil': 'inventory-basil',
    'coconut': 'inventory-coconut',
    'coffee': 'inventory-coffee',
    'tofu': 'inventory-tofu',
    'shrimp': 'inventory-shrimp',
    'seabass': 'inventory-seabass',
    'noodles': 'inventory-noodles',
    'peanuts': 'inventory-peanuts',
    'ham': 'inventory-ham',
    'milk': 'inventory-milk'
  };
  const missing = {
    'pillowcase': {
      en: 'A separate cotton pillowcase reference is not available.',
      th: 'ยังไม่มีภาพอ้างอิงปลอกหมอนผ้าฝ้ายแยกชิ้น'
    },
    'hose': {
      en: 'A matching condensate drain-hose reference is not available.',
      th: 'ยังไม่มีภาพอ้างอิงท่อระบายน้ำทิ้งแอร์ที่ตรงประเภท'
    },
    'detergent': {
      en: 'A verified neutral floor-detergent reference is not available.',
      th: 'ยังไม่มีภาพอ้างอิงน้ำยาทำความสะอาดพื้นชนิดเป็นกลางที่ตรวจสอบแล้ว'
    },
    'fridge': {
      en: 'A matching commercial preparation-refrigerator reference is not available.',
      th: 'ยังไม่มีภาพอ้างอิงตู้เย็นเตรียมอาหารเชิงพาณิชย์ที่ตรงประเภท'
    },
    'seabass': {
      en: 'A verified uncooked sea-bass fillet photograph is not available.',
      th: 'ยังไม่มีภาพอ้างอิงเนื้อปลากะพงดิบที่ตรวจสอบแล้ว'
    }
  };
  const genericMissing = {
    en: 'No matching reference photograph is attached.',
    th: 'ยังไม่ได้แนบภาพอ้างอิงที่ตรงประเภท'
  };

  function attach(record, mediaId, reason) {
    const asset = mediaId && media[mediaId];
    record.mediaId = asset ? asset.id : null;
    record.referenceMediaId = record.mediaId;
    // Keep binary media in the central lookup; rows and CSV retain a small reference.
    record.imageUrl = asset ? (asset.bundlePath || asset.path) : null;
    record.imageStatus = asset ? 'reference_photo' : 'reference_photo_unavailable';
    record.photoIsReference = Boolean(asset);
    record.mediaEvidence = false;
    record.mediaCaption = asset ? asset.caption : (reason || genericMissing);
    if (!asset) record.missingMediaReason = reason || genericMissing;
    else delete record.missingMediaReason;
  }

  (seed.menuItems || []).forEach(function (record) {
    const code = record.menuCode || record.id.split('-menu-')[1];
    attach(record, menu[code] || null);
  });
  (seed.inventory || []).forEach(function (record) {
    attach(record, inventory[record.code] || null, missing[record.code]);
  });
  (seed.assets || []).forEach(function (record) {
    const code = record.id.split('-asset-')[1] || '';
    const mediaId = code.indexOf('fcu-') === 0 ? 'engineering-fcu' : {
      'pump': 'engineering-pump',
      'lift': 'equipment-elevator',
      'ahu': 'engineering-ahu',
      'av': 'equipment-projector',
      'fridge': 'equipment-prep-fridge'
    }[code];
    attach(record, mediaId || null, missing[code]);
  });

  // Task references come from exact linked objects and stable task codes.
  // Evidence remains in task.evidence and is never synthesized from these images.
  const taskReferences = {
    '003': ['inventory-pillow'],
    '005': ['inventory-pump-seal'],
    '006': ['inventory-pump-seal'],
    '013': ['menu-basil-chicken']
  };
  (seed.tasks || []).forEach(function (record) {
    const linked = (seed.assets || []).find(function (asset) { return asset.id === record.assetId; });
    const code = record.id.split('-task-')[1] || '';
    const ids = (linked && linked.mediaId ? [linked.mediaId] : []).concat(taskReferences[code] || []);
    record.referenceMediaIds = ids.filter(function (id, index) { return Boolean(media[id]) && ids.indexOf(id) === index; });
    record.mediaId = record.referenceMediaIds[0] || null;
    record.mediaEvidence = false;
  });

  root.ORBIT_CATALOG_MEDIA = {
    version: '1.0',
    menuByCode: menu,
    inventoryByCode: inventory,
    missingByCode: missing,
    evidence: false,
    note: 'Photographic references are separate from task evidence and camera recordings.'
  };
})(typeof window !== 'undefined' ? window : globalThis);
