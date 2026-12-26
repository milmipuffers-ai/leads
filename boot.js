// Записи лежат только в этом браузере (IndexedDB), на сервер ничего не уходит
(async () => {
  const $ = s => document.querySelector(s), view = $('#view');
  const db = await new Promise((ok, no) => { const r = indexedDB.open('leads', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('kv'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(() => null);
  if (!db) { view.innerHTML = '<p class="empty">Браузер не даёт сохранять записи. Откройте сайт не в частном окне.</p>'; return; }
  const run = (name, mode, f) => new Promise((ok, no) => { const t = db.transaction(name, mode); let out; f(t.objectStore(name), v => { out = v; }); t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error || new Error('storage')); });
  const get = k => run('kv', 'readonly', (s, set) => { s.get(k).onsuccess = e => set(e.target.result); }), set = (k, v) => run('kv', 'readwrite', s => { s.put(v, k); });
  const map = v => !!v && typeof v === 'object' && !Array.isArray(v), over = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) if (v !== undefined) o[k] = map(v) && map(o[k]) ? over(o[k], v) : v; return o; };
  const all = () => run('docs', 'readonly', (s, put) => { const o = {}; s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { o[c.key] = c.value; c.continue(); } else put(o); }; });
  // Чтение и запись одним действием: две открытые вкладки не затирают друг друга
  const tabs = new BroadcastChannel('leads'); let heard = () => {};
  const put = async patch => { await run('docs', 'readwrite', s => { for (const [id, p] of Object.entries(patch)) s.get(id).onsuccess = e => { s.put(over(e.target.result || {}, p), id); }; }); tabs.postMessage(1); heard(await all()); };
  tabs.onmessage = async () => heard(await all());

  // ---------- уведомления, пока сайт открыт хотя бы в одной вкладке ----------
  const can = 'Notification' in self && 'serviceWorker' in navigator, note = {
    state: '',
    async look() { return note.state = !can ? 'none' : Notification.permission === 'denied' ? 'denied' : Notification.permission === 'granted' && await get('bell') !== 0 ? 'on' : 'off'; },
    async on() { const ok = await Notification.requestPermission() === 'granted'; if (ok) await set('bell', 1); await note.look(); return ok; },
    async off() { await set('bell', 0); await note.look(); },
    async show(title, body, tag) { if (await note.look() !== 'on') return false; const r = await navigator.serviceWorker.ready; await r.showNotification(title, { body, tag, renotify: true, requireInteraction: true, icon: 'icon-180.png', lang: 'ru' }); return true; },
  };
  self.BASE = { all, put, get, set, note, watch: f => { heard = f; } };

  // ---------- новая версия ставится сама ----------
  const born = Date.now(); let stale = false;
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller, calm = () => !$('#dlg').open && !document.activeElement?.matches('input,select,textarea') && !self.LEADS?.busy();
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; if (Date.now() - born < 6000 && calm()) location.reload(); else stale = true; });
    const reg = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => null);
    navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'calls') location.hash = 'calls'; });
    document.addEventListener('visibilitychange', async () => { if (stale && !document.hidden && calm()) return location.reload(); if (!document.hidden) (await reg)?.update().catch(() => {}); });
  }
  navigator.storage?.persist?.().catch(() => {}); await note.look().catch(() => {});
  const s = document.createElement('script'); s.src = 'app.js'; document.body.append(s);
})();
