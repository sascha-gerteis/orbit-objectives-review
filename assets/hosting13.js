(() => {
  'use strict';
  const L = window.OrbitLinks;
  if (!L) return;
  const keys = Object.keys(L.routes), form = document.querySelector('#hosting-form'), status = document.querySelector('#hosting-status');
  const config = L.config, current = { ...(config.urls || {}) };
  const back = document.querySelector('.brand');
  if (back) {
    back.href = L.url(config.app);
    back.setAttribute('aria-label', 'Back to ' + (L.labels[config.app] || 'ORBIT'));
  }
  try { Object.assign(current, JSON.parse(sessionStorage.getItem('orbit13:preview-links') || '{}')); } catch {}
  keys.forEach(k => { document.querySelector('#link-' + k).value = current[k] || ''; });
  function show(message, error = false) { status.textContent = message; status.dataset.error = String(error); }
  function values() {
    const out = {};
    for (const k of keys) {
      const input = document.querySelector('#link-' + k), v = input.value.trim();
      if (v && !L.safe(v)) { input.focus(); throw new Error(L.labels[k] + ': use an HTTPS address without a username or password. Local HTTP preview addresses are also supported.'); }
      out[k] = v ? L.safe(v).href : '';
    }
    return out;
  }
  function showLinks() {
    const container = document.querySelector('#configured-links'); container.replaceChildren();
    for (const k of keys) {
      const a = document.createElement('a'); a.href = L.url(k); a.textContent = L.labels[k]; a.target = '_blank'; a.rel = 'noopener'; container.append(a);
    }
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    try {
      const out = { release: '13', urls: values() };
      const content = '/* ORBIT 14 deployment links. Links only; never add secrets. */\nwindow.ORBIT_DEPLOYMENT = ' + JSON.stringify(out, null, 2) + ';\n';
      const blob = new Blob([content], { type: 'text/javascript;charset=utf-8' }), objectURL = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = objectURL; a.download = 'orbit-links.js'; a.click(); setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
      show('Downloaded orbit-links.js. Replace the file in your extracted package, then upload the package to apply these links for everyone.');
    } catch (err) { show(err.message, true); }
  });
  document.querySelector('#preview-links').addEventListener('click', () => {
    try { sessionStorage.setItem('orbit13:preview-links', JSON.stringify(values())); L.rewrite(); showLinks(); show('These links are active in this browser session only. Open a destination below to check it.'); }
    catch (err) { show(err.message, true); }
  });
  document.querySelector('#reset-links').addEventListener('click', () => {
    try { sessionStorage.removeItem('orbit13:preview-links'); } catch {}
    keys.forEach(k => { document.querySelector('#link-' + k).value = config.urls?.[k] || ''; });
    L.rewrite(); showLinks(); show('Browser test cleared. The deployed configuration is active again.');
  });
  const q = new URLSearchParams(location.search), requested = q.get('app');
  if (keys.includes(requested) && !config.available?.includes(requested) && !L.safe(current[requested])) {
    document.querySelector('#missing-link').hidden = false;
    document.querySelector('#missing-title').textContent = L.labels[requested] + ' has not been linked on this deployment.';
    document.querySelector('#missing-copy').textContent = 'This standalone package contains ' + L.labels[config.app] + '. Add the other deployment’s address below, or use the complete website package to open all four included demos.';
  }
  document.querySelector('#deployment-summary').textContent = 'Release 14 review · This package: ' + (L.labels[config.app] || 'ORBIT') + ' · Included applications: ' + (config.available || []).map(k => L.labels[k]).filter(Boolean).join(', ') + '.';
  showLinks();
})();
