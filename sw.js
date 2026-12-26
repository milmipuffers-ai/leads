// Сайт открывается и без интернета. Работает в своей папке (на GitHub Pages это /leads/)
const V = '202612261907', FILES = ["./","app.js","app.webmanifest","boot.js","calc.js","core.js","fx.js","icon-180.png","icon-512.png","onest.css","style.css","theme.js"], HOME = new URL(registration.scope);
addEventListener('install', e => e.waitUntil(caches.open('leads-' + V).then(c => c.addAll(FILES.map(f => new Request(new URL(f, HOME), { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('leads-') && x !== 'leads-' + V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open('leads-' + V).then(c => c.match(e.request.mode === 'navigate' ? HOME.href : u.origin + u.pathname)).then(r => r || fetch(e.request)));
});
addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => { const w = (await clients.matchAll({ type: 'window' }))[0]; if (w) { await w.focus().catch(() => {}); w.postMessage('calls'); } else await clients.openWindow(new URL('#calls', HOME)); })());
});
