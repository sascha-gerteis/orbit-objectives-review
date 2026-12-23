(function () {
  'use strict';
  const A = window.Orbit, e = A.e, t = A.t;
  A.actionHandlers ||= {};
  const MAX_FILE = 20 * 1024 * 1024, MAX_BACKUP = 200 * 1024 * 1024;
  const allowedType = type => /^image\/(jpeg|png|webp|gif|avif|bmp|svg\+xml)$/.test(type || '') || ['video/mp4', 'video/webm', 'application/pdf', 'text/plain'].includes(type);
  const encode = blob => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(reader.error); reader.readAsDataURL(blob); });
  const digest = async blob => window.crypto?.subtle ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))).map(n => n.toString(16).padStart(2, '0')).join('') : null;
  const attachmentEntries = changes => Object.values(changes.attachments || {}).flat().concat(Object.values(changes.recordPhotos || {}).flat(),changes.cameraFiles||[]);
  const guardKeys = (value, depth = 0) => {
    if (depth > 40) throw Error(t('This backup is nested too deeply.', 'ข้อมูลสำรองซ้อนกันมากเกินไป'));
    if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
      if (['__proto__', 'constructor', 'prototype'].includes(key)) throw Error(t('The backup contains an unsupported field.', 'ข้อมูลสำรองมีฟิลด์ที่ไม่รองรับ'));
      if ((key === 'id' || /Id$/.test(key)) && typeof child === 'string' && /[<>"'`\\\r\n\x00]/.test(child)) throw Error(t('Record identifiers cannot contain markup or control characters.', 'รหัสรายการต้องไม่มีมาร์กอัปหรืออักขระควบคุม'));
      if (['offsetSeconds','durationSeconds'].includes(key) && child != null && (!Number.isFinite(child) || child < 0)) throw Error(t('Recording timestamps must be finite non-negative numbers.', 'ตำแหน่งวิดีโอต้องเป็นตัวเลขไม่ติดลบที่ถูกต้อง'));
      guardKeys(child, depth + 1);
    }
  };
  A.createWorkspaceBackup = async () => {
    const changes = A.clone(A.saved), entries = attachmentEntries(changes), seen = new Set(), assets = [], missing = [];
    let total = 0;
    for (const meta of entries) {
      if (seen.has(meta.id)) continue;
      seen.add(meta.id);
      const blob = await A.getAttachment(meta.id);
      if (!blob) { missing.push({ id: meta.id, name: meta.name, reason: 'Not available in this browser' }); continue; }
      total += blob.size;
      if (total > MAX_BACKUP) throw Error(t('This workspace exceeds the 200 MB evidence-backup limit. Download large attachments separately before exporting.', 'หลักฐานเกินขีดจำกัดสำรอง 200 MB โปรดดาวน์โหลดไฟล์ขนาดใหญ่แยกก่อนส่งออก'));
      assets.push({ id: meta.id, name: meta.name, type: blob.type || meta.type, size: blob.size, sha256: await digest(blob), data: await encode(blob) });
    }
    return { format: 'ORBIT_WORKSPACE', version: 3, exportedAt: A.now(), seedVersion: A.seed.version, changes, assets, missingAttachments: missing, summary: { attachmentCount: assets.length, attachmentBytes: total, missingCount: missing.length } };
  };
  A.prepareWorkspaceRestore = async json => {
    guardKeys(json);
    const raw = json?.changes;
    if (json?.version !== 3 || raw?.version !== 3 || !raw.patches || !raw.created || !raw.preferences || Array.isArray(raw.patches) || Array.isArray(raw.created)) throw Error(t('Choose an ORBIT version 3 workspace backup.', 'เลือกข้อมูลสำรอง ORBIT เวอร์ชัน 3'));
    const changes = A.clone(raw);
    for (const collection of Object.keys(raw.patches || {})) for (const id of Object.keys(raw.patches[collection] || {})) if (/[<>"'`\\\r\n\x00]/.test(id)) throw Error(t('A changed record identifier is invalid.', 'รหัสรายการแก้ไขไม่ถูกต้อง'));
    for (const source of Object.values(raw.cameraSources || {})) {
      if (!source || !['file','url'].includes(source.kind)) throw Error(t('The saved recording configuration is invalid.', 'การกำหนดวิดีโอที่บันทึกไม่ถูกต้อง'));
      if (source.kind === 'url') { let url; try { url = new URL(source.url); } catch (_) { throw Error('The recording URL is invalid.'); } if (url.protocol !== 'https:' || url.username || url.password) throw Error(t('Saved recording links require HTTPS without embedded credentials.', 'ลิงก์วิดีโอต้องเป็น HTTPS และไม่มีข้อมูลเข้าสู่ระบบในลิงก์')); }
      if (source.kind === 'file' && typeof source.attachmentId !== 'string') throw Error(t('The saved recording file reference is missing.', 'ไม่พบรหัสไฟล์วิดีโอที่บันทึก'));
      if (source.type && !['video/mp4','video/webm'].includes(source.type)) throw Error(t('The saved recording type is unsupported.', 'ไม่รองรับประเภทวิดีโอที่บันทึก'));
    }
    for (const key of ['patches', 'created', 'preferences', 'drafts', 'attachments', 'recordPhotos']) changes[key] ||= {};
    for (const key of ['activity', 'meetings','cameraFiles']) changes[key] ||= [];
    for (const [collection, rows] of Object.entries(changes.created)) {
      if (!Array.isArray(rows) || rows.some(row => !row || typeof row.id !== 'string' || (row.propertyId && !['group', 'city', 'azure', 'grand'].includes(row.propertyId)))) throw Error(t('The backup contains an invalid operational record.', 'ข้อมูลสำรองมีรายการดำเนินงานไม่ถูกต้อง'));
      if (new Set(rows.map(row => row.id)).size !== rows.length) throw Error(t('The backup contains duplicate record IDs.', 'ข้อมูลสำรองมีรหัสรายการซ้ำ'));
    }
    for (const rows of Object.values(changes.patches)) if (!rows || typeof rows !== 'object' || Array.isArray(rows)) throw Error(t('The backup contains an invalid change set.', 'ข้อมูลสำรองมีชุดการแก้ไขไม่ถูกต้อง'));
    if (!Array.isArray(changes.activity) || !Array.isArray(changes.meetings) || Object.values(changes.attachments).some(rows => !Array.isArray(rows)) || Object.values(changes.recordPhotos).some(rows => !Array.isArray(rows))) throw Error(t('The saved-work structure is invalid.', 'โครงสร้างงานที่บันทึกไม่ถูกต้อง'));
    const entries = attachmentEntries(changes);
    if(!Array.isArray(changes.cameraFiles))throw Error('Camera file metadata is invalid.');
    if (entries.some(meta => !meta || typeof meta.id !== 'string' || !allowedType(meta.type) || !Number.isFinite(meta.size) || meta.size < 0 || meta.size > MAX_FILE)) throw Error(t('Attachment information is invalid.', 'ข้อมูลไฟล์แนบไม่ถูกต้อง'));
    const metadataIds = new Set(entries.map(meta => meta.id)), assets = [], seen = new Set(), idMap = new Map();
    let total = 0;
    if (json.assets && !Array.isArray(json.assets)) throw Error(t('The media section is invalid.', 'ส่วนสื่อไม่ถูกต้อง'));
    for (const asset of json.assets || []) {
      if (!asset || !metadataIds.has(asset.id) || seen.has(asset.id) || !allowedType(asset.type) || !Number.isInteger(asset.size) || asset.size < 0 || asset.size > MAX_FILE || typeof asset.data !== 'string') throw Error(t('The backup contains an invalid media item.', 'ข้อมูลสำรองมีสื่อไม่ถูกต้อง'));
      seen.add(asset.id);
      total += asset.size;
      if (total > MAX_BACKUP || asset.data.length > MAX_FILE * 1.4 + 128) throw Error(t('The backup exceeds its evidence size limit.', 'ข้อมูลสำรองเกินขีดจำกัดขนาดหลักฐาน'));
      const match = asset.data.match(/^data:([^;,]+);base64,([A-Za-z0-9+/]*={0,2})$/);
      if (!match || match[1] !== asset.type) throw Error(t('The embedded media format is invalid.', 'รูปแบบสื่อที่ฝังไม่ถูกต้อง'));
      let bytes;
      try { bytes = Uint8Array.from(atob(match[2]), c => c.charCodeAt(0)); } catch (_) { throw Error(t('An embedded file cannot be decoded.', 'ไม่สามารถอ่านไฟล์ที่ฝังอยู่ได้')); }
      const blob = new Blob([bytes], { type: asset.type });
      if (blob.size !== asset.size) throw Error(t('An attachment is incomplete.', 'ไฟล์แนบไม่สมบูรณ์'));
      const hash = await digest(blob);
      if (asset.sha256 && hash && asset.sha256 !== hash) throw Error(t('An attachment checksum does not match. Keep the current workspace and use an intact backup.', 'ผลตรวจไฟล์แนบไม่ตรง โปรดใช้ข้อมูลสำรองที่สมบูรณ์'));
      const id = A.uid('RESTORED'); idMap.set(asset.id, id); assets.push({ id, blob });
    }
    const remapMediaRefs=value=>{if(value&&typeof value==='object')for(const[key,child]of Object.entries(value)){if(key==='attachmentId'&&idMap.has(child))value[key]=idMap.get(child);else if(child&&typeof child==='object')remapMediaRefs(child)}};
    remapMediaRefs(changes);
    const missing = [];
    for (const meta of entries) {
      if (idMap.has(meta.id)) { meta.id = idMap.get(meta.id); meta.persisted = true; delete meta.missing; }
      else { meta.missing = true; meta.persisted = false; missing.push(meta.name); }
    }
    return { changes, assets, exportedAt: json.exportedAt, seedVersion: json.seedVersion, missing, totalBytes: total };
  };
  A.restoreWorkspace = async prepared => {
    if (!prepared?.changes || !Array.isArray(prepared.assets)) throw Error('No validated backup is ready.');
    const current = A.saved, serialized = JSON.stringify(prepared.changes);
    let db;
    try {
      if (prepared.assets.length) {
        db = await A.attachmentDB();
        await new Promise((resolve, reject) => {
          const tr = db.transaction('attachments', 'readwrite');
          for (const row of prepared.assets) tr.objectStore('attachments').put(row);
          tr.oncomplete = resolve; tr.onerror = () => reject(tr.error); tr.onabort = () => reject(tr.error || Error('Media storage was interrupted.'));
        });
      }
      localStorage.setItem(A.STORE, serialized);
      A.saved = prepared.changes;
      for (const row of prepared.assets) A.fileCache.set(row.id, row.blob);
      A.ui.pendingBackup = null;
      return { files: prepared.assets.length, missing: prepared.missing.length };
    } catch (err) {
      A.saved = current;
      if (db && prepared.assets.length) await new Promise(resolve => { const tr = db.transaction('attachments', 'readwrite'); for (const row of prepared.assets) tr.objectStore('attachments').delete(row.id); tr.oncomplete = tr.onerror = tr.onabort = resolve; });
      throw Error(t('Restore was not applied. Your previous saved work is retained. ', 'ยังไม่คืนค่า งานเดิมยังอยู่ ') + err.message);
    } finally { db?.close(); }
  };
  A.exportJSON = async () => {
    if (A.ui.backupBusy) return;
    A.ui.backupBusy = true;
    try {
      A.toast(t('Preparing saved work and evidence files…', 'กำลังเตรียมงานและไฟล์หลักฐาน…'));
      const backup = await A.createWorkspaceBackup();
      A.download('ORBIT_Workspace_Backup_' + A.today() + '.json', JSON.stringify(backup), 'application/json');
      A.toast(backup.missingAttachments.length ? t('Backup exported with ', 'ส่งออกสำรองแล้ว มี ') + backup.missingAttachments.length + t(' unavailable attachment(s), listed in the backup.', ' ไฟล์ที่ไม่มีในเครื่อง ระบุในข้อมูลสำรองแล้ว') : t('Saved work and ', 'งานและไฟล์หลักฐาน ') + backup.assets.length + t(' evidence file(s) exported together.', ' ไฟล์ถูกส่งออกด้วยกันแล้ว'));
    } finally { A.ui.backupBusy = false; }
  };
  A.actionHandlers['export-backup'] = async () => { await A.exportJSON(); return true; };
  A.actionHandlers['import-backup'] = () => {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'application/json,.json';
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return;
      try {
        if (file.size > 300 * 1024 * 1024) throw Error(t('Choose a backup smaller than 300 MB.', 'เลือกข้อมูลสำรองขนาดเล็กกว่า 300 MB'));
        const prepared = await A.prepareWorkspaceRestore(JSON.parse(await file.text()));
        A.ui.pendingBackup = prepared;
        const notice = prepared.missing.length ? `<p class="form-error">${prepared.missing.length} ${t('attachment(s) were not included in this backup. Their records will remain marked unavailable.', 'ไฟล์แนบไม่รวมอยู่ในข้อมูลสำรอง ระบบจะแสดงว่าไฟล์เหล่านั้นไม่พร้อมใช้')}</p>` : '';
        A.dialog(t('Restore saved work', 'คืนค่างานที่บันทึก'), `<p class="record-description">${t('This replaces the local changes on this browser with the selected backup. The original demonstration records stay available.', 'แทนที่การแก้ไขในเบราว์เซอร์นี้ด้วยข้อมูลสำรอง รายการสาธิตต้นฉบับยังคงอยู่')}</p><div class="record-grid"><div class="record-field"><label>${t('Exported', 'ส่งออกเมื่อ')}</label><span>${e(prepared.exportedAt || 'Unknown')}</span></div><div class="record-field"><label>${t('Included evidence', 'หลักฐานที่รวม')}</label><span>${prepared.assets.length} ${t('files', 'ไฟล์')} · ${A.n(prepared.totalBytes / 1048576, 1)} MB</span></div></div>${notice}<p class="caption">${t('Export the current workspace first if you need both versions. Media checksums are checked before anything is replaced.', 'ส่งออกงานปัจจุบันก่อนหากต้องการเก็บทั้งสองเวอร์ชัน ตรวจผลรวมไฟล์สื่อก่อนแทนที่ข้อมูล')}</p>`, A.button(t('Keep current work', 'เก็บงานปัจจุบัน'), 'close-overlay', { kind: 'ghost' }) + A.button(t('Restore backup', 'คืนค่าข้อมูลสำรอง'), 'restore-backup-confirm', { kind: 'primary' }), { type: 'restore-backup', size: 'small' });
      } catch (err) { A.toast(err.message, 'error'); }
    }; input.click(); return true;
  };
  A.actionHandlers['restore-backup-confirm'] = async () => {
    if (A.ui.restoreBusy) return true;
    A.ui.restoreBusy = true;
    try { const result = await A.restoreWorkspace(A.ui.pendingBackup); A.closeOverlay(); A.toast(t('Workspace restored with ', 'คืนค่างานพร้อม ') + result.files + t(' evidence file(s).', ' ไฟล์หลักฐานแล้ว')); }
    finally { A.ui.restoreBusy = false; }
    return true;
  };
})();
