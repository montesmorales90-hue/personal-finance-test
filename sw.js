/* Personal Finance Planner service worker be8c4f44ab65 (generated) */
const VERSION = "be8c4f44ab65";
const CACHE = "pf-trial-shell-" + VERSION;
const ASSETS = ["./","./assets/index-BZH6TDpT.js","./assets/index-CeffjK5l.js","./assets/index-DJmZkMW9.css","./assets/index-DO_wgDK2.js","./assets/ocr-Do2WIkmQ.js","./assets/ort.wasm.min-tT04OyDK.js","./assets/sem-worker-C7ST9xB6.js","./assets/sql-wasm-Bku9E_kW.wasm","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/logo.svg","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];
// Install: cache every app file (each one retried), only then skipWaiting. A failure rejects the install and the browser retries at the next update check.
self.addEventListener('install', (e) => { e.waitUntil((async () => { const c = await caches.open(CACHE); let last; for (let i = 0; i < 3; i++) { try { await c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))); last = null; break; } catch (err) { last = err; } } if (last) throw last; await self.skipWaiting(); })()); });
// Activate: drop old caches and take control. When this replaces an OLDER version, every open page is told; pages of this generation answer at once
// (they reload themselves or show the banner). A page that stays silent is an older release whose own "reload" button is broken or absent: it is navigated
// to the same address so the new files load. Data is written after every change, so a reload loses nothing; the vault simply asks for the password again.
const acked = new Set();
self.addEventListener('activate', (e) => { e.waitUntil((async () => {
  let replaced = false; for (const k of await caches.keys()) if (k.startsWith("pf-trial-shell-") && k !== CACHE) { await caches.delete(k); replaced = true; }
  await self.clients.claim(); if (!replaced) return;
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); for (const w of wins) w.postMessage({ type: 'pf-sw-activated', version: VERSION });
  // Not awaited: navigations are only answered once activation has finished, so waiting for them here would deadlock.
  setTimeout(async () => { for (const w of wins) if (!acked.has(w.id)) { try { await w.navigate(w.url); } catch (err) { /* page gone or not navigable: nothing to do */ } } }, 3000);
})()); });
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'pf-ack' && e.source) acked.add(e.source.id); if (e.data === 'SKIP_WAITING') self.skipWaiting(); if (e.data === 'VERSION') e.source && e.source.postMessage({ version: VERSION }); });

function notifyContent(m){
  var es=m&&m.l==='es',n=m&&m.n?String(m.n).slice(0,40):'';
  if(m&&m.t==='test')return{title:es?'Notificaciones activadas':'Notifications are on',body:es?'Así se verán tus recordatorios de pago.':'This is how your payment reminders will look.',tag:'test'};
  if(m&&m.t==='many')return{title:es?'Pagos pendientes':'Payments pending',body:es?(m.c+' pagos vencidos o que vencen hoy. Toca para revisarlos.'):(m.c+' payments are due today or overdue. Tap to review them.'),tag:'many'};
  if(m&&m.t==='overdue')return{title:n?(es?'Vencido: ':'Overdue: ')+n:(es?'Pago vencido':'Payment overdue'),body:es?'Sigue pendiente. Toca para abrirlo y registrar el pago.':'Still unpaid. Tap to open it and record the payment.',tag:m.i||'due'};
  return{title:n?(es?'Vence hoy: ':'Due today: ')+n:(es?'Un pago vence hoy':'A payment is due today'),body:es?'Toca para abrir la cuenta.':'Tap to open the account.',tag:(m&&m.i)||'due'};
}
self.addEventListener('push', function (e) {
  var m = null; try { m = e.data ? e.data.json() : null; } catch (err) { m = null; }
  var c = notifyContent(m || { t: 'due', l: 'en' });
  e.waitUntil(self.registration.showNotification(c.title, { body: c.body, tag: c.tag, icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: { i: m && m.i ? m.i : null, t: m && m.t ? m.t : 'due' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var d = e.notification.data || {}; var id = d.i || (d.t === 'many' ? 'all' : (d.t === 'test' ? '' : 'all'));
  e.waitUntil((async function () {
    var wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < wins.length; i++) { var w = wins[i]; if ('focus' in w) { if (id) w.postMessage({ type: 'pf-open-due', id: id }); return w.focus(); } }
    var u = new URL('./', self.registration.scope); if (id) u.searchParams.set('due', id); return self.clients.openWindow(u.href);
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return; // never touch cross-origin traffic
  e.respondWith((async () => {
    const c = await caches.open(CACHE); const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit;
    if (u.pathname.indexOf('/ai/') >= 0) { const a = await caches.open("pf-trial-ai-pack"); const ah = await a.match(r, { ignoreSearch: true }); if (ah) return ah; } // on-device language model engine, filled by the page after consent
    if (u.pathname.indexOf('/ocr/') >= 0) { const o = await caches.open("pf-trial-ocr-pack"); const oh = await o.match(r, { ignoreSearch: true }); if (oh) return oh; } // scanner files the page downloaded itself
    if (u.pathname.indexOf('/sem/') >= 0) { const m = await caches.open("pf-trial-sem-pack"); const mh = await m.match(r, { ignoreSearch: true }); if (mh) return mh; } // on-device semantic classifier files the page downloaded after a tap
    if (r.mode === 'navigate') { const shell = (await c.match('./index.html')) || (await c.match('./')); if (shell) return shell; }
    return fetch(r); // not part of the app shell: pass through, do NOT cache
  })());
});
