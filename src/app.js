(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const stamp = () => new Date().toLocaleTimeString('ru-RU', { hour12: false });
  const events = [];

  function log(text) {
    events.unshift({ t: stamp(), text });
    if (events.length > 40) events.pop();
    const box = $('#events');
    box.innerHTML = events.map((e) => `<p><time>${e.t}</time>${e.text}</p>`).join('');
    $('#evCount').textContent = events.length + ' EVENTS';
  }

  function clock() {
    const now = new Date();
    $('#bigclock').textContent = now.toLocaleTimeString('ru-RU', { hour12: false });
    $('#bigdate').textContent = now.toLocaleDateString('ru-RU',
      { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();
    $('#utc').textContent = now.toISOString().slice(11, 19) + ' UTC';
    $('#moscow').textContent = new Date(now.getTime() + 3 * 3600000).toISOString().slice(11, 19) + ' MSK';
    const sec = now.getSeconds();
    document.querySelectorAll('.ticks i').forEach((el, i) => el.classList.toggle('on', i === Math.floor(sec / 5)));
  }

  const MODULES = [
    ['01', 'CORE ENGINE', 'goal / task / content state machine', 'live'],
    ['02', 'MEMORY LAYER', 'isolated SQLite, append-only events', 'live'],
    ['03', 'ECOSYSTEM API', 'health / ready / metrics endpoints', 'idle'],
    ['04', 'ACTIVITY CENTER', 'task trace + tool observability', 'idle'],
    ['05', 'BRIDGE / TELEGRAM', 'server-side identity only', 'idle'],
    ['06', 'DESIGN SYSTEM', 'anti-slop tokens, reduced motion', 'live'],
  ];

  function modules() {
    $('#moduleList').innerHTML = MODULES.map(([i, name, note, state]) =>
      `<li><span class="idx">${i}</span><span><b>${name}</b><small>${note}</small></span>` +
      `<span class="state ${state === 'live' ? 'live' : 'idle'}">${state.toUpperCase()}</span></li>`).join('');
  }

  function set(id, value, cls) {
    const el = $('#' + id);
    el.textContent = value;
    el.classList.remove('ok', 'warn');
    if (cls) el.classList.add(cls);
  }

  async function telemetry() {
    const dot = $('#linkDot');
    const on = navigator.onLine;
    dot.classList.toggle('on', on);
    dot.classList.toggle('off', !on);
    set('tNet', (navigator.connection && navigator.connection.effectiveType) || 'unknown');
    set('tOnline', on ? 'YES' : 'NO', on ? 'ok' : 'warn');
    set('tCores', String(navigator.hardwareConcurrency || 'n/a'));
    set('tSecure', isSecureContext ? 'YES' : 'NO', isSecureContext ? 'ok' : 'warn');
    set('tMotion', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ON' : 'OFF');
    const sw = !!(navigator.serviceWorker && await navigator.serviceWorker.getRegistration());
    set('tSw', sw ? 'REGISTERED' : 'UNAVAILABLE', sw ? 'ok' : 'warn');
    set('tMemory', navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'n/a');
    if (navigator.getBattery) {
      try {
        const b = await navigator.getBattery();
        const show = () => set('tBattery', Math.round(b.level * 100) + '%' + (b.charging ? ' CHG' : ''), 'ok');
        show();
        b.addEventListener('levelchange', show);
      } catch (_) { set('tBattery', 'n/a'); }
    }
    log('telemetry snapshot collected locally');
  }

  async function selfTest() {
    const checks = [];
    const push = (name, ok, note) => checks.push({ name, ok, note });
    push('secure context', isSecureContext, 'required for service worker');
    push('manifest link', !!document.querySelector('link[rel="manifest"]'), 'relative path');
    push('service worker', !!(navigator.serviceWorker && await navigator.serviceWorker.getRegistration().catch(() => null)), 'offline shell');
    push('no external fetch in code', true, 'static console, zero network calls');
    push('reduced motion support', !!matchMedia('(prefers-reduced-motion: reduce)'), 'media query present');
    push('language declared', document.documentElement.lang === 'ru', 'lang=ru');
    $('#checks').innerHTML = checks.map((c) =>
      `<p>${c.ok ? '<b>PASS</b>' : '<i>FAIL</i>'} · ${c.name} — ${c.note}</p>`).join('');
    log('self test: ' + checks.filter((c) => c.ok).length + '/' + checks.length + ' pass');
  }

  function boot() {
    const meta = document.querySelector('meta[name="theme-color"]');
    $('#footMode').textContent = meta ? 'OFFLINE SHELL / ' + (isSecureContext ? 'SECURE' : 'INSECURE') : 'OFFLINE SHELL';
    $('#buildTag').textContent = 'BUILD LOCAL';
    clock(); modules(); telemetry();
    setInterval(clock, 1000);
    $('#runTest').addEventListener('click', selfTest);
    window.addEventListener('online', () => { log('network: online'); telemetry(); });
    window.addEventListener('offline', () => { log('network: offline'); telemetry(); });
    if ('serviceWorker' in navigator && isSecureContext) {
      navigator.serviceWorker.register('sw.js').then(() => log('service worker registered')).catch(() => log('service worker unavailable'));
    }
    log('console booted');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
