/* Optional live-AI transport. Default record answers never depend on a remote service. */
(function () {
  'use strict';
  let accessCode = '';
  const cfg = () => window.ORBIT_AI_CONFIG || {};
  const state = () => ({ configured: cfg().enabled === true, ready: cfg().enabled === true && accessCode.length >= 16 });
  function setAccessCode(value) { accessCode = String(value || '').trim().slice(0, 512); return state(); }
  function endpoint() {
    const url = new URL(cfg().endpoint || '/.netlify/functions/orbit-ai', window.location.href);
    if (url.origin !== window.location.origin || url.username || url.password) throw new Error('Live AI must use this deployment’s server connection.');
    return url.href;
  }
  async function remote({ question, context = {} } = {}) {
    if (!state().configured) return { available: false, reason: 'not-configured', error: 'Live AI is not connected. Demo-record answers are available.' };
    if (!state().ready) return { available: false, reason: 'access-required', error: 'Open Live AI connection and enter the access code supplied by your administrator.' };
    const text = String(question || '').trim();
    if (!text || text.length > 1500) return { available: false, error: 'Enter a question of up to 1,500 characters.' };
    const data = { question: text, context: { ...context, dataMode: 'demo' } };
    const body = JSON.stringify(data);
    if (new TextEncoder().encode(body).byteLength > 24000) return { available: false, error: 'This selection is too large. Ask about a smaller set of records.' };
    let timer;
    try {
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), 22000);
      const response = await fetch(endpoint(), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + accessCode },
        body, credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: controller.signal
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.answer) {
        if (response.status === 401) accessCode = '';
        const fallback = response.status === 404 ? 'The live AI server is not deployed. Demo-record answers still work.' : response.status === 429 ? 'Live AI is busy. Please try again shortly.' : 'The live AI connection is unavailable. Demo-record answers still work.';
        return { available: false, reason: String(response.status), error: result?.error || fallback };
      }
      return { available: true, answer: String(result.answer), source: 'Live AI · supplied demo context', model: String(result.model || '') };
    } catch (error) {
      return { available: false, reason: error.name === 'AbortError' ? 'timeout' : 'network', error: error.name === 'AbortError' ? 'Live AI took too long. Try a shorter question; your records were not changed.' : 'The live AI server could not be reached. Demo-record answers still work.' };
    } finally { clearTimeout(timer); }
  }
  function settings() {
    document.querySelector('#orbit-ai-connection13')?.remove();
    const dialog = document.createElement('dialog');
    dialog.id = 'orbit-ai-connection13';
    dialog.style.cssText = 'width:min(520px,calc(100vw - 32px));border:1px solid #cbd8d2;border-radius:22px;padding:24px;color:#153e34;background:#fff;box-shadow:0 20px 80px #163f3433;font:16px/1.5 system-ui;';
    const form = document.createElement('form'); form.method = 'dialog';
    const heading = document.createElement('h2'); heading.textContent = 'Live AI connection'; heading.style.marginTop = '0'; form.append(heading);
    const intro = document.createElement('p'); intro.textContent = state().configured ? 'Live AI receives your question and the selected demonstration context. It can explain and draft; it cannot change or approve records.' : 'This deployment uses demo-record answers. A live model has not been connected. The hosting guide explains the optional server setup.'; form.append(intro);
    let input;
    if (state().configured) {
      const label = document.createElement('label'); label.htmlFor = 'orbit-ai-access13'; label.textContent = 'Administrator-supplied demo access code'; label.style.display = 'block'; form.append(label);
      input = document.createElement('input'); input.id = 'orbit-ai-access13'; input.type = 'password'; input.autocomplete = 'off'; input.minLength = 16; input.maxLength = 512; input.placeholder = 'Access code, never an OpenAI API key'; input.style.cssText = 'box-sizing:border-box;width:100%;min-height:48px;margin:8px 0;padding:10px;border:1px solid #a9c2b7;border-radius:10px;font:inherit'; form.append(input);
      const note = document.createElement('p'); note.textContent = 'The code is kept in memory for this page only. Reloading or disconnecting clears it.'; note.style.fontSize = '14px'; form.append(note);
    }
    const actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:18px';
    const button = (label, fn) => { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.style.cssText='min-height:44px;padding:10px 16px;border:1px solid #527966;border-radius:10px;background:#f2f8f4;color:#173e33;font:inherit;cursor:pointer'; b.addEventListener('click',fn); actions.append(b); return b; };
    if (input) button('Use this connection', () => { if (!input.reportValidity()) return; if (input.value.trim().length < 16) { input.setCustomValidity('Enter the access code supplied by your administrator.'); input.reportValidity(); input.setCustomValidity(''); return; } setAccessCode(input.value); dialog.close(); });
    if (accessCode) button('Disconnect', () => { setAccessCode(''); dialog.close(); });
    button('Close',()=>dialog.close()); form.append(actions); dialog.append(form); document.body.append(dialog); dialog.addEventListener('close',()=>dialog.remove(),{once:true}); dialog.showModal();
  }
  window.OrbitAsk13 = Object.freeze({ remote, state, settings, setAccessCode, disconnect: () => setAccessCode('') });
  document.addEventListener('click', event => { const trigger=event.target.closest?.('[data-orbit-ai-settings]'); if(trigger){event.preventDefault();settings();} });
}());
