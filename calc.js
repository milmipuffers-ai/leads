// Лиды и заметки: расчёты без интерфейса. Нужен core.js (F). Работает и в браузере, и в node.
(function (root) {
  const F = root.F || require('../../ui/core.js');
  // Цена заказа и заработок с него. Первая цена выбирается сама.
  const TIERS = [[1770, 250], [1940, 280], [2300, 350]];
  const tiers = st => TIERS.map((t, i) => { const x = st.config.tiers?.[i]; return x?.p > 0 && x?.g > 0 ? [x.p, x.g] : t; }), tierDef = st => tiers(st)[st.config.tier || 0][0];
  // Документы: config, lead-ГГГГ-ММ[_n], note-ГГГГ-ММ[_n], wage-ГГГГ-ММ[_n]
  function build(docs) {
    const leads = [], notes = [], wages = [], where = new Map(), counts = {};
    for (const [id, d] of Object.entries(docs)) {
      const list = id.startsWith('lead-') ? leads : id.startsWith('note-') ? notes : id.startsWith('wage-') ? wages : null; if (!list) continue;
      counts[id] = Object.keys(d.items || {}).length;
      for (const [k, o] of Object.entries(d.items || {})) { where.set(k, id); if (!o.del) list.push({ ...o, id: k }); }
    }
    for (const l of [leads, wages]) l.sort((x, y) => x.date + (x.time || '') < y.date + (y.time || '') ? 1 : -1);
    return { leads, notes, wages, where, counts, config: docs.config || {} };
  }
  // Список лидов: ID через пробел, запятую или с новой строки. Цена в конце строки относится ко всем ID этой строки.
  // Сообщения, скопированные из чата, «[21.12.2026 9:24] Имя: 55012 1940», несут свои дату и время. В них берём только номера, остальное это слова
  const STAMP = /\[(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\]\s*(?:[^:\n]{0,60}:(?=\s|$))?(.*)$/, two = n => String(n).padStart(2, '0');
  function leadList(text, price, tiers) {
    const out = [], seen = new Set(); let at = null;
    for (let line of String(text).split(/\r?\n/)) {
      const m = line.match(STAMP);
      if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3], d = new Date(Date.UTC(y, m[2] - 1, m[1])), ok = d.getUTCDate() === +m[1] && m[4] < 24 && m[5] < 60; at = ok ? { date: `${y}-${two(m[2])}-${two(m[1])}`, time: `${two(m[4])}:${m[5]}:${m[6] || '00'}` } : {}; line = m[7]; }
      const w = line.split(/[\s,;]+/).filter(Boolean), isP = t => tiers.some(x => x[0] === Number(t));
      const p = at ? w.find((t, i) => i && isP(t)) : w.length > 1 && isP(w.at(-1)) ? w.at(-1) : 0;
      for (const oid of at ? w.filter(t => /\d{5}/.test(t)) : p ? w.slice(0, -1) : w) { const k = oid.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ oid: oid.slice(0, 60), price: p ? Number(p) : price, ...at }); } }
    }
    return out;
  }
  // Что перенести из записей FORMA: лиды, которых здесь ещё нет (ни записи, ни такого ID), цены, если здесь их не меняли, и зарплату.
  // Зарплату берём один раз: дальше она записывается здесь, и второй перенос посчитал бы её дважды
  function fromForma(docs, st) {
    const out = {}, have = new Set(st.leads.map(o => o.oid.trim().toLowerCase())); let n = 0;
    for (const [id, d] of Object.entries(docs)) if (id.startsWith('lead-')) { const items = Object.fromEntries(Object.entries(d.items || {}).filter(([k, o]) => !st.where.has(k) && !have.has(String(o.oid || '').trim().toLowerCase()))); if (Object.keys(items).length) { out[id] = { items }; n += Object.values(items).filter(o => !o.del).length; } }
    const c = docs.config; if (c?.tiers && !st.config.tiers) out.config = { tiers: c.tiers, tier: c.tier || 0 };
    if (!st.config.moved) { for (const { id, ...o } of wages(docs)) if (!st.where.has(id)) ((out['wage-' + o.date.slice(0, 7)] ||= { items: {} }).items)[id] = o; out.config = { ...out.config, moved: 1 }; }
    return { docs: out, n };
  }
  // Зарплата с лидов среди доходов FORMA
  const wages = docs => Object.entries(docs).filter(([id]) => id.startsWith('ops-')).flatMap(([, d]) => Object.entries(d.items || {})).filter(([, o]) => !o.del && o.type === 'inc' && o.src === 'lead').map(([id, o]) => ({ id, date: o.date, time: o.time || '', sum: F.uah(o), note: o.note || '' })).sort((x, y) => x.date + x.time < y.date + y.time ? 1 : -1);
  const api = { TIERS, tiers, tierDef, build, leadList, fromForma, wages };
  if (typeof module !== 'undefined') module.exports = api; else root.L = api;
})(typeof self !== 'undefined' ? self : this);
