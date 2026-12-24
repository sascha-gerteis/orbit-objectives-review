/* Navigation between the ORBIT website and its four demo workspaces. */
(() => {
  'use strict';
  if (window.OrbitConnectedNav13) return;

  const appNames = Object.freeze({
    website: 'ORBIT website',
    hotelOwner: 'Hotel management',
    hotelTeam: 'Hotel employee',
    parkOwner: 'Aquaverse management',
    parkTeam: 'Aquaverse employee'
  });
  const companion = Object.freeze({
    hotelOwner: 'hotelTeam', hotelTeam: 'hotelOwner',
    parkOwner: 'parkTeam', parkTeam: 'parkOwner'
  });
  const selector = '#app .staff-main > .staff-topbar, #app .app-shell > .topbar, #app .aq-shell > .main > .topbar';

  function activeApp() {
    const path = location.pathname.replace(/^\/orbit-objectives-review(?=\/|$)/, '') || '/';
    if (/^\/owner(?:\/|$)/.test(path)) return 'hotelOwner';
    if (/^\/team(?:\/|$)/.test(path)) return 'hotelTeam';
    if (/^\/aquaverse\/(?:work\/)?management\.html$/.test(path)) return 'parkOwner';
    if (/^\/aquaverse\/(?:work\/)?team\.html$/.test(path)) return 'parkTeam';
    return window.OrbitLinks?.config?.app || 'website';
  }

  function link(api, app, text, className, current) {
    const a = document.createElement('a');
    a.className = className;
    a.textContent = text;
    a.dataset.orbitWorkspace = app;
    // Keep the active workspace's exact query and hash, including selected records.
    a.href = api.url(app, current ? location.pathname + location.search + location.hash : undefined);
    a.setAttribute('aria-label', 'Open ' + appNames[app]);
    if (current) a.setAttribute('aria-current', 'page');
    return a;
  }

  function refresh() {
    const api = window.OrbitLinks;
    if (!api?.url) return;
    const header = document.querySelector(selector);
    if (!header) return;
    const app = activeApp();
    const old = header.parentElement.querySelector('.oc13-workspace-nav');
    // Park workspaces have independent entry URLs, with no website or companion switch.
    if (app === 'parkOwner' || app === 'parkTeam') { old?.remove(); return; }
    if (!companion[app]) return;
    // App render replaces the header; otherwise the existing strip needs no DOM writes.
    if (old && old.previousElementSibling === header && old.dataset.app === app) {
      const current = old.querySelector('[aria-current="page"]');
      const route = api.url(app, location.pathname + location.search + location.hash);
      if (current && current.getAttribute('href') !== route) current.setAttribute('href', route);
      return;
    }
    old?.remove();

    const nav = document.createElement('nav');
    nav.className = 'oc13-workspace-nav';
    nav.dataset.app = app;
    nav.setAttribute('aria-label', 'ORBIT demo workspaces');
    const row = document.createElement('div');
    row.className = 'oc13-workspace-row';
    row.append(link(api, 'website', 'Website', 'oc13-workspace-link', false));
    const paired = companion[app];
    row.append(link(api, paired, paired.endsWith('Team') ? 'Employee view' : 'Management view', 'oc13-workspace-link', false));

    const details = document.createElement('details');
    details.className = 'oc13-workspace-picker';
    const summary = document.createElement('summary');
    summary.textContent = 'All demos';
    const menu = document.createElement('div');
    menu.className = 'oc13-workspace-options';
    Object.entries(appNames).filter(([id]) => id === 'website' || id.startsWith('hotel')).forEach(([id, name]) => menu.append(link(api, id, name, 'oc13-workspace-option', id === app)));
    const all = document.createElement('a');
    all.className = 'oc13-workspace-option';
    all.textContent = 'Demo switcher';
    all.href = '/orbit-objectives-review/switch/#' + { hotelOwner: 'hospitality-owner', hotelTeam: 'hospitality-employee', parkOwner: 'aquaverse-owner', parkTeam: 'aquaverse-employee' }[app];
    if (window.top !== window) all.target = '_top';
    // The public demo chooser must not expose dedicated client workspaces.
    details.append(summary, menu);
    const shared = window.ORBIT_SHARED;
    if (shared?.panel) {
      const saved = document.createElement('button');
      saved.type = 'button';
      saved.className = 'oc13-workspace-saved';
      saved.dataset.shared14Status = '';
      saved.textContent = shared.status;
      saved.title = 'How this demo saves your changes';
      saved.addEventListener('click', () => shared.panel());
      row.append(saved);
    }
    row.append(details);
    nav.append(row);
    header.insertAdjacentElement('afterend', nav);
  }

  window.OrbitConnectedNav13 = Object.freeze({ refresh, activeApp });
  function start() {
    refresh();
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => { queued = false; refresh(); });
    }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', refresh);
    window.addEventListener('popstate', refresh);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') document.querySelector('.oc13-workspace-picker[open]')?.removeAttribute('open');
    });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
