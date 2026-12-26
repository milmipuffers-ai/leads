// Лиды и перезвоны: интерфейс. Записи хранит boot.js (BASE), расчёты в core.js (F) и calc.js (L)
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ICON = {
  wallet: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11v3M16 13.5h.01M20 11h-4a2.5 2.5 0 0 0 0 5h4',
  layers: 'm12 3 9 5-9 5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM10 3h4l.6 2.6 1.9 1.1 2.5-.8 2 3.4-1.9 1.8v2.2l1.9 1.8-2 3.4-2.5-.8-1.9 1.1L14 21h-4l-.6-2.4-1.9-1.1-2.5.8-2-3.4 1.9-1.8v-2.2L3 9.3l2-3.4 2.5.8 1.9-1.1Z',
  up: 'm4 17 6-6 4 4 7-8M15 7h6v6', plus: 'M12 5v14M5 12h14', chev: 'm6 9 6 6 6-6', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7', x: 'M6 6l12 12M18 6 6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6', 
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',
  snow: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4.500 11l3.300-1.200L7.200 6.300M19.500 13l-3.300 1.200.6 3.500M4.500 13l3.300 1.200-.6 3.500M19.500 11l-3.300-1.200.6-3.500',
  phone: 'M6 3h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L16 12.500l5 1.500v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4ZM10 21.500h4', ok: 'm5 12.500 4.500 4.500L19 7.500',
  check: 'M5 5h14v16H5ZM9 3h6v4H9ZM8.500 14l2.500 2.500 4.500-5',
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const VIEWS = [['leads', 'Лиды', 'check', 'Закрытые лиды'], ['calls', 'Перезвоны', 'phone', 'Перезвоны'], ['options', 'Настройки', 'gear', 'Настройки']];
const today = () => F.ymd(new Date()), uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const M = n => esc(F.money(n));

// ---------- состояние ----------
const bell = BASE.note;
let docs = {}, st = L.build({}), ready = false, dlg = null, saved = { at: 0, n: 0 };
const blank = () => ({ who: '', text: '', date: '', time: '' });
let ui = { view: 'leads', lead: { id: '', price: 0, date: '', own: false, sold: '', gain: '' }, lc: { a: '', b: '', m: '', q: '', n: 10 }, note: blank(), nq: '', done: 20 };

const put = (id, patch) => { if (!ready) throw new Error('not ready'); return BASE.put({ [id]: patch }); };
const why = () => 'Не удалось сохранить в этом браузере. Откройте сайт заново и попробуйте ещё раз.';
const SHARD = 350;
async function saveItems(kind, list) {
  const plan = {}, size = { ...st.counts };
  for (const { id, m, ...o } of list) {
    let to = st.where.get(id);
    if (!to) { const base = `${kind}-${m}`; let n = 1; to = base; while ((size[to] || 0) >= SHARD) to = base + '_' + (++n); size[to] = (size[to] || 0) + 1; }
    (plan[to] ||= {})[id] = o;
  }
  await BASE.put(Object.fromEntries(Object.entries(plan).map(([d, items]) => [d, { items }])));
}
const saveLeads = list => saveItems('lead', list.map(o => ({ id: o.id, m: o.date.slice(0, 7), oid: o.oid, price: o.price, gain: o.gain, date: o.date, time: o.time || '', note: o.note || '', off: o.off || null, del: o.del || null })));
const saveLead = o => saveLeads([o]);
const saveWage = o => saveItems('wage', [{ id: o.id, m: o.date.slice(0, 7), sum: o.sum, date: o.date, time: o.time || '', note: o.note || '', del: o.del || null }]);
const saveNote = o => saveItems('note', [{ id: o.id, m: F.ymd(new Date(o.made)).slice(0, 7), who: o.who, text: o.text, at: o.at || null, done: o.done || null, res: o.done && o.res || null, made: o.made, del: o.del || null }]);

let tt;
function toast(text, act, fn) {
  const t = $('#toast'); t.innerHTML = `<div><span>${esc(text)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}</div>`;
  if (act) $('button', t).onclick = () => { t.innerHTML = ''; fn(); };
  clearTimeout(tt); tt = setTimeout(() => t.innerHTML = '', act ? 9000 : 4500);
}
const attempt = async (fn, ok, act, undo) => { try { await fn(); if (ok) toast(ok, act, undo); } catch (e) { console.error(e); toast(why(e)); } };

// ---------- отрисовка ----------
let due = false;
function later() { if (due) return; due = true; requestAnimationFrame(() => { due = false; render(); }); }
function render(force) {
  const v = $('#view'), a = document.activeElement, busy = !force && v.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName), wait = lateNotes().length;
  $('#tabs').innerHTML = VIEWS.map(([id, n, i]) => `<a href="#${id}"${id === ui.view ? ' aria-current="page"' : ''}>${ico(i)}${n}${id === 'calls' && wait ? `<i class="dot" aria-label="Ждут звонка: ${wait}">${wait}</i>` : ''}</a>`).join('');
  $('#title').textContent = VIEWS.find(x => x[0] === ui.view)[3]; tools();
  if (busy) { if (a.id === 'lead-q') leadList(); if (ui.view === 'calls') noteList(); return; }
  if (!ready) return; const open = $$('details[id][open]', v).map(d => d.id);
  v.innerHTML = PAGE[ui.view](); open.forEach(i => { const d = document.getElementById(i); if (d) d.open = true; });
  if (ui.view === 'leads') { leadList(); leadChart(); }
  if (ui.view === 'calls') noteList();
}
document.addEventListener('focusout', e => { if ($('#view').contains(e.target)) setTimeout(() => { if (!$('#view').contains(document.activeElement)) later(); }, 150); });
const snowOn = () => st.config.snow == null ? !FX.calm : !!st.config.snow;
// Праздник за закрытый лид: суммы падают сверху и звучат монеты
const party = sums => { FX.burst(sums); if (!st.config.mute) FX.ding(); };
function tools() {
  const t = $('#tools'), focus = t.contains(document.activeElement) ? document.activeElement.dataset.k : '', night = LOOK.night;
  t.innerHTML = `<button class="ib snowb lookb" data-do="look" data-k="look" aria-label="${night ? 'Включить дневной вид' : 'Включить ночной вид'}" title="${night ? 'Дневной вид' : 'Ночной вид'}">${ico(night ? 'sun' : 'moon')}</button><button class="ib snowb" data-do="snow" data-k="snow" aria-pressed="${snowOn()}" aria-label="Снег" title="Снег">${ico('snow')}</button>`;
  if (ready) FX.snow(snowOn()); if (focus) $(`[data-k="${focus}"]`, t)?.focus();
}
const stat = (icon, tone, name, val, sub) => `<div class="panel stat c3"><span class="ic ${tone}">${ico(icon)}</span><dl><dt>${name}</dt><dd style="--n:${val.length}">${val}</dd>${sub ? `<small>${sub}</small>` : ''}</dl></div>`;
const daysN = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней'}`;
const timeFor = (date, old) => old && old.date === date ? old.time || '' : date === today() ? F.hm(new Date()) : '12:00:00';

// ---------- закрытые лиды ----------
const leadN = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'лид' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'лида' : 'лидов'}`;
const leadIn = (a, b) => st.leads.filter(o => o.date >= a && o.date <= b), leadSum = l => F.cents(l.reduce((s, o) => s + (o.off ? 0 : o.gain), 0));
const gainOf = p => L.tiers(st).find(t => t[0] === p)?.[1] || 0, leadPrice = () => gainOf(ui.lead.price) ? ui.lead.price : L.tierDef(st);
// Сколько закрыто и сколько из них отменено
const leadCount = l => { const off = l.filter(o => o.off).length; return leadN(l.length - off) + (off ? `, отменено ${off}` : ''); };
const wageSum = () => F.cents(st.wages.reduce((s, o) => s + o.sum, 0)), wageLeft = () => F.cents(leadSum(st.leads) - wageSum());
const findLead = id => st.leads.find(o => o.id === id), leadTwin = (oid, not) => st.leads.find(o => o.id !== not && o.oid.trim().toLowerCase() === oid.toLowerCase());
const bulk = (text, price) => { const all = L.leadList(text, price, L.tiers(st)), fresh = all.filter(x => !leadTwin(x.oid)); return { fresh, old: all.length - fresh.length, sum: F.cents(fresh.reduce((s, x) => s + gainOf(x.price), 0)) }; };
const leadRow = o => { const ts = L.tiers(st), std = ts.some(([p]) => p === o.price); return `<div class="row act${o.off ? ' gone' : ''}"><span class="dt">${F.dm(o.date)}<small>${esc((o.time || '').slice(0, 5))}</small></span><span class="cat"><span class="ic s${o.off ? ' n' : ''}">${ico(o.off ? 'x' : 'check')}</span><span>${esc(o.oid)}</span></span>
  <span class="ds">${o.off ? `<span class="dim">${o.price || 'Свой'}</span>` : `<select data-do="lead-re" data-id="${esc(o.id)}" aria-label="Цена заказа ${esc(o.oid)}">${std ? '' : `<option value="" selected>${o.price || 'Свой'}</option>`}${ts.map(([p]) => `<option value="${p}"${p === o.price ? ' selected' : ''}>${p}</option>`).join('')}</select>`}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><span class="num ${o.off ? 'dim' : 'pos'}">${o.off ? 'Отменён' : M(o.gain)}</span>
  <span class="ax"><button class="btn sm" data-do="lead-off" data-v="${esc(o.id)}">${o.off ? 'Вернуть' : 'Отменить'}</button><button class="ib" data-do="lead-edit" data-v="${esc(o.id)}" aria-label="Изменить">${ico('edit')}</button></span></div>`; };
// Выбранные дни: одна дата, промежуток или весь показанный месяц
const lcMonth = () => ui.lc.m || (ui.lc.b || today()).slice(0, 7);
const lcRange = () => ui.lc.a ? [ui.lc.a, ui.lc.b || ui.lc.a] : F.range({ kind: 'month', at: lcMonth() + '-01' });
const lcName = () => { const [a, b] = lcRange(); return !ui.lc.a ? F.periodName({ kind: 'month', at: a }) : F.periodName(a === b ? { kind: 'day', at: a } : { kind: 'custom', at: a, from: a, to: b }); };
function leadCal() {
  const m = lcMonth(), { a, b } = ui.lc, end = b || a, per = {}; for (const o of st.leads) if (!o.off && o.date.startsWith(m)) per[o.date] = (per[o.date] || 0) + 1;
  const top = Math.max(1, ...Object.values(per));
  return `<div class="cal lc"><div class="step"><button class="ib" data-do="lc-m" data-v="-1" data-k="lc-prev" aria-label="Предыдущий месяц">${ico('left')}</button><b>${F.MONTH[+m.slice(5) - 1]} ${m.slice(0, 4)}</b><button class="ib" data-do="lc-m" data-v="1" data-k="lc-next" aria-label="Следующий месяц">${ico('right')}</button></div>
    <div class="days" aria-hidden="true">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => `<span>${d}</span>`).join('')}</div>
    <div class="days">${F.monthGrid(m).map(d => { if (!d) return '<span></span>'; const n = per[d] || 0, on = a && d >= a && d <= end; return `<button data-do="lc-d" data-v="${d}" data-k="lc${d}" class="${[n && !on && 'heat', on && 'in', on && (d === a || d === end) && 'end', d === today() && 'now'].filter(Boolean).join(' ')}"${n && !on ? ` style="--h:${Math.round(14 + 46 * n / top)}%"` : ''} aria-label="${F.dmy(d)}, ${leadN(n)}" aria-pressed="${!!on}">${+d.slice(8)}<small>${n || ''}</small></button>`; }).join('')}</div>
    <p class="hint" role="status">${!a ? 'Нажмите на день, потом на второй, чтобы выбрать все дни между ними.' : b ? '' : 'Нажмите на второй день, чтобы выбрать промежуток.'}</p></div>`;
}
function leadList() {
  const el = $('#lead-list'); if (!el) return;
  const q = ui.lc.q.trim().toLowerCase(), ops = q ? st.leads.filter(o => o.oid.toLowerCase().includes(q)) : leadIn(...lcRange());
  el.innerHTML = `<div class="head lsum"><div><h3>${q ? 'Найдено за всё время' : esc(lcName())}</h3><p class="dim">${leadCount(ops)}</p></div><p class="num big-num pos">${M(leadSum(ops))}</p></div>
    ${ops.length ? `<p class="dim">${[...new Set(ops.filter(o => !o.off).map(o => o.price))].sort((x, y) => x - y).map(p => `${p ? 'По ' + p : 'Без цены'}: ${ops.filter(o => !o.off && o.price === p).length}`).join(' · ')}</p>
    <div class="rows leads"><div class="row h act"><span>Дата</span><span>ID заказа</span><span>Цена</span><span class="num">Заработал</span><span></span></div>${ops.slice(0, ui.lc.n).map(leadRow).join('')}</div>${ops.length > ui.lc.n ? `<button class="btn sm" style="margin-top:14px" data-do="lead-more">Показать ещё (${ops.length - ui.lc.n})</button>` : ''}` : `<p class="empty">${q ? 'Лида с таким ID нет.' : 'В эти дни лидов нет.'}</p>`}`;
}
// График как на бирже: свеча идёт от числа лидов прошлого дня к числу лидов этого дня, внизу столбики заработка
const leadWatch = new ResizeObserver(() => { const el = $('#lead-chart'); if (el && el.clientWidth !== +el.dataset.w) leadChart(); });
let candles = [];
function leadChart() {
  const el = $('#lead-chart'); if (!el) return; leadWatch.disconnect(); leadWatch.observe(el);
  const W = el.clientWidth, H = 320, t = today(); el.dataset.w = W; if (W < 50) return;
  let [a, b] = lcRange(); if (b > t && a <= t) b = t; if (F.days(a, b) < 14) a = F.addDays(b, -29);
  const n = F.days(a, b), R = 46, size = Math.max(1, Math.ceil(n / Math.floor((W - R) / 11))), by = {};
  for (const o of st.leads) if (!o.off) { const x = by[o.date] ||= { n: 0, g: 0 }; x.n++; x.g += o.gain; }
  const take = (from, k) => { let c = 0, g = 0; for (let i = 0; i < k; i++) { const x = by[F.addDays(from, i)]; if (x) { c += x.n; g += x.g; } } return [c, F.cents(g)]; };
  candles = []; let prev = take(F.addDays(a, -size), size)[0];
  for (let i = 0; i < n; i += size) { const d = F.addDays(a, i), k = Math.min(size, n - i), [c, g] = take(d, k); candles.push({ a: d, b: F.addDays(d, k - 1), o: prev, c, g }); prev = c; }
  const last = candles.at(-1), diff = last.c - last.o, up = 'var(--up)', dn = 'var(--fall)', col = x => x.c >= x.o ? up : dn;
  const top = Math.max(4, ...candles.map(x => Math.max(x.o, x.c))), st1 = Math.ceil(top / 4), max = st1 * 4, vmax = Math.max(1, ...candles.map(x => x.g));
  const T = 14, B = 212, V0 = 288, V1 = 232, w = (W - R) / candles.length, bw = Math.min(16, Math.max(3, w * .66)), X = i => (i + .5) * w, Y = v => B - v / max * (B - T), each = Math.ceil(64 / w);
  el.innerHTML = `<div class="head"><div><h2>Лиды / день</h2><p class="dim">${F.dm(a)} – ${F.dm(b)}${size > 1 ? `, свеча за ${daysN(size)}` : ''}</p></div><p class="tick" style="color:${col(last)}"><b>${last.c}</b> <span>${diff > 0 ? '▲ +' : diff < 0 ? '▼ −' : '= '}${Math.abs(diff)}${last.o ? ` (${diff < 0 ? '−' : '+'}${Math.round(Math.abs(diff) / last.o * 100)}%)` : ''}</span></p></div>
    <div class="lchart"><svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="График лидов по дням с ${F.dm(a)} по ${F.dm(b)}, сейчас ${last.c}">
    ${[0, 1, 2, 3, 4].map(i => `<line x1="0" x2="${W - R}" y1="${Y(i * st1)}" y2="${Y(i * st1)}" stroke="var(--rule)"/><text x="${W - R + 10}" y="${Y(i * st1) + 4}">${i * st1}</text>`).join('')}
    ${candles.map((x, i) => { const y = Y(Math.max(x.o, x.c)), h = Math.max(2, Math.abs(Y(x.o) - Y(x.c))), v = x.g ? Math.max(2, x.g / vmax * (V0 - V1)) : 0; return `<g fill="${col(x)}"><rect x="${X(i) - bw / 2}" y="${y - (h === 2 ? 1 : 0)}" width="${bw}" height="${h}" rx="1.5"/><rect x="${X(i) - bw / 2}" y="${V0 - v}" width="${bw}" height="${v}" opacity=".45"/></g>${i % each ? '' : `<text x="${X(i)}" y="${H - 8}" text-anchor="${i ? 'middle' : 'start'}">${F.dm(x.a)}</text>`}`; }).join('')}
    <line x1="0" x2="${W - R}" y1="${Y(last.c)}" y2="${Y(last.c)}" stroke="${col(last)}" stroke-dasharray="3 4"/><rect x="${W - R + 3}" y="${Y(last.c) - 11}" width="${R - 5}" height="22" rx="5" fill="${col(last)}"/><text class="now" x="${W - R / 2}" y="${Y(last.c) + 5}" text-anchor="middle">${last.c}</text><line id="lc-x" y1="${T}" y2="${V0}" stroke="var(--dim)" stroke-dasharray="4 4" visibility="hidden"/></svg><div class="tip" hidden></div></div>
    <p class="hint">Зелёная свеча: закрыто столько же или больше, чем ${size > 1 ? 'в прошлый раз' : 'днём раньше'}. Красная: меньше. Столбики внизу: сколько заработано.</p>`;
}
document.addEventListener('pointermove', e => {
  const box = e.target.closest?.('.lchart'), all = $('.lchart'); if (!all) return; const tip = $('.tip', all), x = $('#lc-x'); if (!box) { tip.hidden = true; x.setAttribute('visibility', 'hidden'); return; }
  const r = box.getBoundingClientRect(), w = (r.width - 46) / candles.length, i = Math.max(0, Math.min(candles.length - 1, Math.floor((e.clientX - r.left) / w))), c = candles[i], X = (i + .5) * w; x.setAttribute('x1', X); x.setAttribute('x2', X); x.setAttribute('visibility', 'visible');
  tip.innerHTML = `<b>${c.a === c.b ? F.dmy(c.a) : F.dm(c.a) + ' – ' + F.dmy(c.b)}</b><div><span>Закрыто</span><span>${c.c}</span></div><div><span>Было до этого</span><span>${c.o}</span></div><div><span>Заработал</span><span>${M(c.g)}</span></div>`; tip.hidden = false; tip.style.left = Math.max(0, X + 14 + tip.offsetWidth > r.width ? X - 14 - tip.offsetWidth : X + 14) + 'px';
});
let leadBusy = false;
async function addLead() {
  const l = ui.lead, oid = l.id.trim(), date = l.date || today(), back = () => $('#lead-id')?.focus();
  if (leadBusy) return; if (!oid) { toast('Введите ID заказа.'); return back(); }
  if (!ready) return toast('Данные ещё загружаются.');
  const x = l.own ? ownLead(l.sold, l.gain) : { price: leadPrice(), gain: gainOf(leadPrice()) }; if (x.say) { toast(x.say); return $('#own-gain')?.focus(); }
  const twin = leadTwin(oid); if (twin && !l.own) { toast(twinSay(twin)); return back(); }
  leadBusy = true;
  try {
    await saveLead({ id: 'l' + uid(), oid, price: x.price, gain: x.gain, date, time: timeFor(date) });
    ui.lead = { ...ui.lead, id: '', price: 0, own: false, sold: '', gain: '' }; render(true); party([x.gain]); toast(`Заказ ${oid}: ${F.money(x.gain)}${date === today() ? '' : ', записан на ' + F.dmy(date)}${twin ? '. Это второй лид с таким ID' : ''}`);
  } catch (e) { toast(why(e)); }
  leadBusy = false; back();
}
// Свой лид: цену продажи можно не писать, заработок нужен
function ownLead(sold, gain) {
  const g = F.parseAmt(gain), p = String(sold ?? '').trim() ? F.parseAmt(sold) : 0;
  return !(g > 0) ? { say: 'Напишите, сколько вы получите с этого лида.' } : !(p >= 0) ? { say: 'Напишите цену продажи числом.' } : { price: p, gain: g };
}
const twinSay = t => t.off ? `Заказ ${t.oid} записан ${F.dmy(t.date)} и отменён. Его можно вернуть в списке.` : `Заказ ${t.oid} уже записан ${F.dmy(t.date)}${t.price ? ` по цене ${t.price}` : ''}. Цену можно поменять в списке.`;
const delLead = id => { const o = findLead(id); return attempt(() => saveLead({ ...o, del: 1 }), 'Лид удалён', 'Вернуть', () => attempt(() => saveLead({ ...o, del: null }), 'Лид возвращён')); };
document.addEventListener('submit', e => { if (e.target.id === 'lead-form') { e.preventDefault(); addLead(); } });
const bulkDays = l => { const d = l.map(x => x.date).filter(Boolean).sort(); return d.length ? `. Даты из списка: ${d[0] === d.at(-1) ? F.dm(d[0]) : F.dm(d[0]) + ' – ' + F.dm(d.at(-1))}` : ''; };
const bulkHint = () => { const b = bulk($('#bulk').value, +$('#bulk-p').value); $('#bulk-n').textContent = b.fresh.length || b.old ? `Новых: ${leadN(b.fresh.length)}, ${F.money(b.sum)}${b.old ? `. Уже записаны: ${b.old}` : ''}${bulkDays(b.fresh)}` : ''; };
document.addEventListener('input', e => { if (/^bulk/.test(e.target.id)) bulkHint(); });
// Список, вставленный в поле одного ID, открываем в окне списка
document.addEventListener('paste', e => { if (e.target.id !== 'lead-id') return; const t = e.clipboardData?.getData('text') || ''; if (L.leadList(t, 1, L.tiers(st)).length > 1 && /\n./.test(t.trim())) { e.preventDefault(); show('leadbulk', { text: t }); bulkHint(); } });
document.addEventListener('input', e => { if (e.target.id === 'lead-id') ui.lead.id = e.target.value; if (e.target.id === 'own-sold') ui.lead.sold = e.target.value; if (e.target.id === 'own-gain') { ui.lead.gain = e.target.value; $('#lead-form [type=submit]').textContent = leadGo(); } if (e.target.id === 'lead-date') ui.lead.date = e.target.value === today() ? '' : e.target.value; });

const leadGo = () => { const g = ui.lead.own ? F.parseAmt(ui.lead.gain) : gainOf(leadPrice()); return g > 0 ? `Записать ${F.money(g)}` : 'Записать'; };

// ---------- перезвоны и заметки ----------
const live = () => st.notes.filter(o => !o.done), lateNotes = () => live().filter(o => o.at && o.at <= Date.now()).sort((a, b) => a.at - b.at), findNote = id => st.notes.find(o => o.id === id);
const stamp = (date, time) => { const [y, m, d] = date.split('-').map(Number), [h, i] = time.split(':').map(Number); return new Date(y, m - 1, d, h, i).getTime(); };
const hhmm = at => F.hm(new Date(at)).slice(0, 5);
function whenIs(at) { const d = F.ymd(new Date(at)), t = today(); return `${d === t ? 'сегодня' : d === F.addDays(t, 1) ? 'завтра' : d === F.addDays(t, -1) ? 'вчера' : F.dm(d)} в ${hhmm(at)}`; }
const QUICK = [['30', '30 минут'], ['60', 'Час'], ['180', '3 часа'], ['eve', 'Вечером, 18:00'], ['tom', 'Завтра, 10:00'], ['tom2', 'Завтра, 18:00']];
const quickAt = v => { const t = today(); return v === 'eve' ? stamp(t, '18:00') : v === 'tom' ? stamp(F.addDays(t, 1), '10:00') : v === 'tom2' ? stamp(F.addDays(t, 1), '18:00') : Math.ceil((Date.now() + v * 6e4) / 6e4) * 6e4; };
const quick = what => `<div class="chips" role="group" aria-label="Когда напомнить">${QUICK.filter(([v]) => v !== 'eve' || quickAt(v) > Date.now()).map(([v, n]) => `<button type="button" data-do="${what}" data-v="${v}">${n}</button>`).join('')}</div>`;
// Время из полей: null без напоминания, иначе будущее время или ошибка
function readAt(date, time) { if (!time) { if (date) return { say: 'Укажите время, во сколько напомнить.' }; return { at: null }; } const at = stamp(date || today(), time); return at > Date.now() ? { at } : { say: 'Это время уже прошло. Выберите другое.' }; }
const noteGo = () => { const n = ui.note, x = readAt(n.date, n.time); return x.at ? `Напомнить ${whenIs(x.at)}` : 'Сохранить заметку'; };
const title = o => o.who || o.text.split('\n')[0] || 'Заметка';
let noteBusy = false;
async function addNote() {
  const n = ui.note, o = { id: 'n' + uid(), who: n.who.trim(), text: n.text.trim(), made: Date.now() }, x = readAt(n.date, n.time);
  if (noteBusy || !ready) return; if (!o.who && !o.text) { toast('Напишите ID.'); return $('#n-who').focus(); } if (x.say) { toast(x.say); return $('#n-time').focus(); }
  noteBusy = true; await attempt(async () => { await saveNote({ ...o, at: x.at }); ui.note = blank(); render(true); toast(x.at ? `Напомню ${whenIs(x.at)}: ${title(o)}` : 'Заметка сохранена'); }); noteBusy = false;
}
const noteCard = o => {
  const late = !o.done && o.at && o.at <= Date.now(), v = esc(o.id);
  return `<article class="call${late ? ' hot' : ''}${o.done ? ' off' : ''}"><button class="ib" data-do="note-edit" data-v="${v}" aria-label="Открыть заявку: ${esc(title(o))}">${ico('edit')}</button><div class="t"><div><h3>${esc(title(o))}</h3></div>${o.at || o.done ? `<p class="at ${late ? 'late' : 'dim'}">${o.done ? (o.res === 'lost' ? 'отмена ' : 'закрыт ') + whenIs(o.done) : ico('bell') + whenIs(o.at)}</p>` : ''}</div>
    ${o.text && o.who ? `<p class="txt">${esc(o.text)}</p>` : ''}
    <div class="acts">${o.done ? `<button class="btn sm" data-do="note-back" data-v="${v}">Вернуть</button>` : `<button class="btn main" data-do="note-won" data-v="${v}">Закрыл</button><button class="btn" data-do="note-hour" data-v="${v}">+1 час</button><button class="btn" data-do="note-lost" data-v="${v}">Отмена</button>`}</div></article>`;
};
function noteList() {
  const el = $('#note-list'); if (!el) return; const q = ui.nq.trim().toLowerCase(), hit = o => !q || [o.who, o.text].some(s => String(s || '').toLowerCase().includes(q));
  const now = Date.now(), t = today(), all = live().filter(hit), at = f => all.filter(o => o.at && f(o)).sort((a, b) => a.at - b.at), isDay = o => F.ymd(new Date(o.at)) === t, done = st.notes.filter(o => o.done && hit(o)).sort((a, b) => b.done - a.done);
  const group = (n, l) => l.length ? `<section class="cgroup"><h2>${n} <span class="dim">${l.length}</span></h2>${l.map(noteCard).join('')}</section>` : '';
  const html = group('Пора звонить', at(o => o.at <= now)) + group('Сегодня', at(o => o.at > now && isDay(o))) + group('Позже', at(o => o.at > now && !isDay(o))) + group('Заметки без времени', all.filter(o => !o.at).sort((a, b) => b.made - a.made));
  const open = $('#done')?.open;
  el.innerHTML = (html || `<p class="empty">${q ? 'Ничего не нашлось.' : 'Пока никому не надо перезванивать. Запишите ID и выберите время.'}</p>`) + (done.length ? `<details class="more" id="done"${open || (q && !html) ? ' open' : ''}><summary>Закрытые и отменённые (${done.length})</summary>${done.slice(0, ui.done).map(noteCard).join('')}${done.length > ui.done ? '<button class="btn sm" data-do="done-more">Показать ещё</button>' : ''}</details>` : '');
}
// Уведомления браузера
function bellBox(full) {
  const s = bell.state, box = (t, p, b = '') => `<section class="panel bellbox"><div class="head"><h2>${t}</h2></div><p>${p}</p>${b ? `<div class="acts">${b}</div>` : ''}</section>`, keep = 'Они приходят, пока сайт открыт, хотя бы в свёрнутом окне. Чтобы напомнило и при закрытом сайте, откройте заявку карандашом и нажмите «В календарь».';
  if (s === 'on') return full ? box('Уведомления включены', keep, '<button class="btn" data-do="bell-test">Проверить</button><button class="btn" data-do="bell-off">Выключить</button>') : '';
  if (s === 'denied') return box('Уведомления запрещены', 'Разрешите их для этого сайта: значок слева от адреса, «Уведомления», «Разрешить». Потом обновите страницу.');
  if (s === 'none') return box('Уведомления здесь не работают', 'Этот браузер их не показывает. Напоминание появится на самой странице, а кнопка «В календарь» внутри заявки добавит звонок в Google Календарь.');
  return box('Включите уведомления', keep, '<button class="btn main" data-do="bell-on">Включить уведомления</button>');
}
// Звонок в Google Календаре: он напомнит сам, даже когда сайт закрыт. Открывается заполненное окно, сохраняет его человек
const gcal = o => { const z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''); return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Перезвонить: ' + title(o), dates: `${z(o.at)}/${z(o.at + 9e5)}`, details: o.text.slice(0, 500) }); };
// Пока сайт открыт, напоминаем и на самой странице
const rung = new Set(); let lastTick = Date.now();
function tick() {
  if (!ready) return; const now = Date.now(), fresh = live().filter(o => o.at && o.at <= now && o.at > lastTick - 1000 && !rung.has(o.id + o.at)); lastTick = now;
  if (!fresh.length) return; fresh.forEach(o => rung.add(o.id + o.at)); if (!st.config.mute) FX.ding();
  toast(fresh.length > 1 ? `Пора перезвонить: ${fresh.length}` : 'Пора перезвонить: ' + title(fresh[0]), 'Открыть', () => { location.hash = 'calls'; }); later();
  for (const o of fresh) bell.show('Перезвонить: ' + title(o), o.who ? o.text : '', o.id + o.at).catch(() => {});
}
setInterval(tick, 5000);

const PAGE = {
  leads() {
    const l = ui.lead, t = today(), day = leadIn(t, t), mon = leadIn(...F.range({ kind: 'month', at: t })), left = wageLeft(), hot = lateNotes();
    return `${copyOld() ? '<section class="panel hotbar"><div><b>Сохраните копию записей в файл: они лежат только в этом браузере.</b></div><button class="btn sm" data-do="copy-save">Сохранить копию</button></section>' : ''}${hot.length ? `<section class="panel hotbar"><div>${ico('bell')}<b>Пора перезвонить: ${esc(hot.length > 1 ? hot.length : title(hot[0]))}</b></div><a class="btn sm" href="#calls">Открыть</a></section>` : ''}<div class="grid">${stat('check', '', 'Сегодня', M(leadSum(day)), leadCount(day))}${stat('up', '', 'Этот месяц', M(leadSum(mon)), leadCount(mon))}${stat('wallet', '', 'Забрал', M(wageSum()), st.wages[0] ? `последний раз ${F.dmy(st.wages[0].date)}` : 'ещё не забирал')}${stat('layers', 'o', left < 0 ? 'Лишнее' : 'Осталось', M(Math.abs(left)), left < 0 ? 'забрано больше, чем по лидам' : 'ещё не забрано')}
      <section class="panel"><div class="head"><h2>Записать закрытый лид</h2><button class="btn sm" data-do="lead-bulk">Вставить список</button></div><form id="lead-form" class="lead" novalidate>
        <label class="f">ID заказа<input id="lead-id" autocomplete="off" maxlength="60" value="${esc(l.id)}" placeholder="Введите ID"></label>
        <div class="tiers" role="group" aria-label="Цена заказа">${L.tiers(st).map(([p, g]) => `<button type="button" data-do="lead-p" data-v="${p}" aria-pressed="${!l.own && leadPrice() === p}"><b>${p}</b><span>${M(g)}</span></button>`).join('')}<button type="button" class="mini" data-do="lead-own" aria-pressed="${l.own}" aria-label="Свой лид: за сколько продал и сколько получу" title="Свой лид">💻</button><button type="button" class="mini" data-do="tiers" aria-label="Настроить цены" title="Настроить цены">⚙️</button></div>
        ${l.own ? `<div class="own"><label class="f">За сколько продал<input id="own-sold" inputmode="decimal" autocomplete="off" placeholder="Можно не писать" value="${esc(l.sold)}"></label><label class="f">Сколько получу<input id="own-gain" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(l.gain)}"></label></div>` : ''}
        <label class="f">Дата<input id="lead-date" type="date" value="${esc(l.date || t)}"></label>
        <button class="btn main" type="submit">${esc(leadGo())}</button></form></section>
      <section class="panel c7"><div class="head"><h2>Календарь</h2>${ui.lc.a ? '<button class="btn sm" data-do="lc-all">Весь месяц</button>' : ''}</div>${leadCal()}
      <label class="f lq">Поиск по ID<input id="lead-q" type="search" autocomplete="off" placeholder="Введите ID или его часть" value="${esc(ui.lc.q)}"></label><div id="lead-list"></div></section>
      <section class="panel c5"><div class="head"><h2>Зарплата</h2><button class="btn main sm" data-do="wage">${ico('plus')}Забрал</button></div>
      ${st.wages.slice(0, 50).map(o => `<button class="line wage" data-do="wage" data-v="${esc(o.id)}"><span>${F.dmy(o.date)}${o.note ? ` <span class="dim">${esc(o.note)}</span>` : ''}</span><span class="num pos">+${M(o.sum)}</span></button>`).join('') || '<p class="empty">Когда заберёте зарплату, нажмите «Забрал» и укажите сумму и день.</p>'}</section>
      <section class="panel"><div id="lead-chart"></div></section></div>`;
  },
  calls() {
    const n = ui.note;
    return `<div class="calls"><div class="stack">${bellBox(false)}
      <section class="panel"><div class="head"><h2>Кому перезвонить</h2></div><form id="note-form" class="note" novalidate>
        <label class="f wide">ID<input id="n-who" data-n="who" autocomplete="off" maxlength="80" value="${esc(n.who)}"></label>
        <label class="f wide">Заметка<textarea id="n-text" data-n="text" rows="2" maxlength="2000" placeholder="О чём договорились">${esc(n.text)}</textarea></label>
        <div class="wide"><p class="lab">Когда напомнить</p>${quick('note-q')}</div>
        <label class="f">День<input id="n-date" data-n="date" type="date" min="${today()}" value="${esc(n.date)}"></label><label class="f">Время<input id="n-time" data-n="time" type="time" value="${esc(n.time)}"></label>
        <button class="btn main wide" type="submit">${esc(noteGo())}</button></form></section></div>
      <section class="panel"><label class="f">Поиск<input id="note-q" type="search" autocomplete="off" placeholder="ID или слово из заметки" value="${esc(ui.nq)}"></label><div id="note-list"></div></section></div>`;
  },
  options() {
    return `<div class="stack">${bellBox(true)}
      <section class="panel"><div class="head"><h2>Звук и цены</h2></div><div class="acts"><button class="btn" data-do="mute">${st.config.mute ? 'Включить звук' : 'Выключить звук'}</button><button class="btn" data-do="tiers">Цены лидов</button></div></section>
      <section class="panel"><div class="head"><h2>Копия записей</h2></div><p>${copyLine()}</p><p class="empty">Записи лежат только в этом браузере на этом компьютере. Если очистить данные браузера или сменить компьютер, вернуть их можно только из копии.</p><div class="acts"><button class="btn main" data-do="copy-save">Сохранить копию</button><button class="btn" data-do="copy-load">Загрузить копию</button></div></section>
      <section class="panel"><div class="head"><h2>Старые лиды из FORMA</h2></div><p>${st.config.moved ? 'Уже перенесены. Повторный перенос добавит только те лиды, которых здесь нет.' : 'В FORMA откройте «Настройки» и нажмите «Сохранить копию данных», потом загрузите этот файл здесь. В самой FORMA ничего не изменится.'}</p><div class="acts"><button class="btn" data-do="copy-load">Загрузить файл из FORMA</button></div></section></div>`;
  },
};
// Копия в файл: единственная защита, если браузер потеряет записи
const total = () => st.leads.length + st.notes.length + st.wages.length, stamped = () => Object.values(docs).reduce((n, d) => n + JSON.stringify(d).length, 0);
const copyOld = () => total() > 0 && stamped() !== saved.n && Date.now() - (saved.at || st.first) > 3 * 864e5;
const copyLine = () => saved.at ? `Последняя копия: ${whenIs(saved.at)}.${stamped() !== saved.n ? ' После неё есть новые записи.' : ''}` : 'Копии ещё нет.';
async function copySave() {
  const n = stamped(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ leads: 1, docs })], { type: 'application/json' })); a.download = `лиды-копия-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  saved = { at: Date.now(), n }; await BASE.set('saved', saved); render(true); toast('Копия в «Загрузках». Там ваши записи, не пересылайте её.');
}
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v), okDoc = ([k, d]) => (k === 'config' || /^(lead|note|wage)-\d{4}-\d{2}(_\d+)?$/.test(k)) && isMap(d) && (k === 'config' || isMap(d.items));
async function copyLoad(file) {
  let c; try { c = JSON.parse(await file.text()); } catch { /* сообщение ниже */ }
  if (c?.forma === 1 && isMap(c.docs)) return bring(c.docs);
  if (c?.leads !== 1 || !isMap(c.docs) || !Object.entries(c.docs).every(okDoc)) return 'Это не копия записей. Нужен файл отсюда или из FORMA.';
  // Своя копия: добавляем то, чего здесь нет, нынешние записи не трогаем
  const out = {}; let n = 0; for (const [id, d] of Object.entries(c.docs)) if (id === 'config') out.config = { ...d, ...st.config }; else { const items = Object.fromEntries(Object.entries(d.items).filter(([k, o]) => isMap(o) && !st.where.has(k))); n += Object.values(items).filter(o => !o.del).length; if (Object.keys(items).length) out[id] = { items }; }
  await BASE.put(out); return n ? `Добавлено записей из копии: ${n}` : 'Все записи из этой копии здесь уже есть.';
}
// ---------- окна ----------
const dateF = (n, v, l) => `<label class="f">${l}<input id="${n}" name="${n}" type="date" value="${esc(v || '')}" required></label>`;
const fail = m => { throw { say: m }; };
const pick = (at, req) => `<div class="two"><label class="f">День<input id="date" name="date" type="date" value="${at ? F.ymd(new Date(at)) : ''}"${req ? ' required' : ''}></label><label class="f">Время<input id="time" name="time" type="time" value="${at ? hhmm(at) : ''}"${req ? ' required' : ''}></label></div>`;
const FORM = {
  lead: {
    html({ id }) {
      const o = findLead(id);
      return ['Изменить лид', `<label class="f">ID заказа<input id="oid" name="oid" autocomplete="off" maxlength="60" required value="${esc(o.oid)}"></label><div class="two"><label class="f">За сколько продал<input id="price" name="price" inputmode="decimal" autocomplete="off" value="${o.price || ''}"></label><label class="f">Сколько получу<input id="gain" name="gain" inputmode="decimal" autocomplete="off" required value="${o.gain}"></label></div>${dateF('date', o.date, 'Дата')}<label class="f">Комментарий<input id="note-f" name="note" autocomplete="off" maxlength="200" value="${esc(o.note)}"></label>`, 'Удалить'];
    },
    async save(d, { id }) {
      const o = findLead(id), oid = d.oid.trim(), x = ownLead(d.price, d.gain), twin = oid.toLowerCase() !== o.oid.toLowerCase() && leadTwin(oid, id); if (x.say) fail(x.say); if (twin) fail(`Заказ ${oid} уже записан ${F.dmy(twin.date)}.`);
      await saveLead({ ...o, oid, price: x.price, gain: x.gain, date: d.date, time: timeFor(d.date, o), note: d.note.trim() }); return 'Сохранено';
    },
    del: ({ id }) => delLead(id),
  },
  tiers: {
    html: () => ['Цены лидов', `<p class="dim">Отметьте цену, которая ставится к новому заказу сама.</p><div class="tierset"><span></span><span class="dim">Цена</span><span class="dim">Сколько получу</span>${L.tiers(st).map(([p, g], i) => `<input type="radio" name="def" id="def-${i}" value="${i}"${p === L.tierDef(st) ? ' checked' : ''} aria-label="Ставить цену ${i + 1} сама"><input name="p${i}" id="tp-${i}" inputmode="decimal" autocomplete="off" value="${p}" aria-label="Цена ${i + 1}"><input name="g${i}" id="tg-${i}" inputmode="decimal" autocomplete="off" value="${g}" aria-label="Заработок с цены ${i + 1}">`).join('')}</div><p class="dim">Новые суммы действуют на новые лиды. Уже записанные не изменятся.</p>`],
    async save(d) {
      const t = [0, 1, 2].map(i => ({ p: F.parseAmt(d['p' + i]), g: F.parseAmt(d['g' + i]) })); if (t.some(x => !(x.p > 0) || !(x.g > 0))) fail('Заполните все цены и суммы числами больше нуля.'); if (new Set(t.map(x => x.p)).size < 3) fail('Цены должны отличаться друг от друга.');
      await put('config', { tiers: { ...t }, tier: +d.def || 0 }); ui.lead.price = 0; return 'Цены сохранены';
    },
  },
  leadbulk: {
    html: ({ text = '' }) => ['Лиды списком', `<label class="f">ID заказов<textarea id="bulk" name="text" rows="8" required placeholder="ID с новой строки или сообщения из чата">${esc(text)}</textarea></label><label class="f">Цена<select id="bulk-p" name="price">${L.tiers(st).map(([p, g]) => `<option value="${p}"${p === L.tierDef(st) ? ' selected' : ''}>${p}, заработок ${M(g)}</option>`).join('')}</select></label>${dateF('date', ui.lead.date || today(), 'Дата')}<p class="dim">Сообщения из чата вида [21.12.2026 9:24] запишутся на свои дату и время. Если заказ дороже, напишите цену после ID, например: 55012 1940. Цену можно поправить и потом, в списке.</p><p id="bulk-n" role="status"></p>`, null, 'Записать'],
    async save(d) {
      const b = bulk(d.text, +d.price); if (!b.fresh.length) fail(b.old ? 'Все эти заказы уже записаны.' : 'Вставьте хотя бы один ID.'); if (b.fresh.length > 300) fail('За один раз можно записать до 300 лидов.');
      const time = timeFor(d.date); await saveLeads(b.fresh.map(x => ({ id: 'l' + uid(), oid: x.oid, price: x.price, gain: gainOf(x.price), date: x.date || d.date, time: x.date ? x.time : time })));
      party(b.fresh.map(x => gainOf(x.price)));
      return `Записано: ${leadN(b.fresh.length)}, ${F.money(b.sum)}${b.old ? `. Уже были раньше: ${b.old}` : ''}`;
    },
  },
  note: {
    html({ id }) {
      const o = findNote(id);
      return ['Заявка', `${!o.done && o.at > Date.now() ? `<div class="acts"><a class="btn sm" href="${esc(gcal(o))}" target="_blank" rel="noopener noreferrer">В календарь</a></div>` : ''}<label class="f">ID<input id="who" name="who" autocomplete="off" maxlength="80" value="${esc(o.who)}"></label><label class="f">Заметка<textarea id="text" name="text" rows="4" maxlength="2000">${esc(o.text)}</textarea></label>${o.done ? '' : `<div><p class="lab">Когда напомнить</p>${quick('later-q')}</div>` + pick(o.at) + '<p class="dim">Чтобы убрать напоминание, очистите день и время.</p>'}`, 'Удалить'];
    },
    async save(d, { id }) {
      const o = findNote(id), n = { ...o, who: d.who.trim(), text: d.text.trim() }; if (!n.who && !n.text) fail('Напишите ID.');
      // Прошедшее время можно оставить как было, новое должно быть впереди
      if (!o.done && !(o.at && d.date === F.ymd(new Date(o.at)) && d.time === hhmm(o.at))) { const x = readAt(d.date, d.time); if (x.say) fail(x.say); n.at = x.at; }
      await saveNote(n); return n.at && n.at !== o.at ? `Напомню ${whenIs(n.at)}` : 'Сохранено';
    },
    del: ({ id }) => { const o = findNote(id); return attempt(() => saveNote({ ...o, del: 1 }), 'Заметка удалена', 'Вернуть', () => attempt(() => saveNote(o), 'Заметка возвращена')); },
  },
  won: {
    html: ({ id }) => ['На сколько закрыл', `<fieldset class="sums"><legend class="lab">Цена заказа</legend>${L.tiers(st).map(([p, g]) => `<label><input type="radio" name="price" value="${p}"${p === L.tierDef(st) ? ' checked' : ''}><b>${p}</b><span>${M(g)}</span></label>`).join('')}<label><input type="radio" name="price" value="own"><b>Другая</b><span>своя сумма</span></label></fieldset><div class="two ownsum"><label class="f">За сколько продал<input id="won-sold" name="sold" inputmode="decimal" autocomplete="off" placeholder="Можно не писать"></label><label class="f">Сколько получу<input id="won-gain" name="gain" inputmode="decimal" autocomplete="off" placeholder="0"></label></div><label class="f">ID заказа<input id="oid" name="oid" autocomplete="off" maxlength="60" required value="${esc(findNote(id).who)}"></label>${dateF('date', today(), 'Дата')}`, null, 'Записать лид'],
    async save(d, { id }) {
      const oid = d.oid.trim(), x = d.price === 'own' ? ownLead(d.sold, d.gain) : { price: +d.price, gain: gainOf(+d.price) }, twin = leadTwin(oid); if (x.say) fail(x.say); if (twin) fail(twinSay(twin));
      await saveLead({ id: 'l' + uid(), oid, price: x.price, gain: x.gain, date: d.date, time: timeFor(d.date) }); await saveNote({ ...findNote(id), done: Date.now(), res: 'won' }); party([x.gain]); return `Заказ ${oid}: ${F.money(x.gain)}`;
    },
  },
  wage: {
    html({ id }) { const o = st.wages.find(x => x.id === id), left = wageLeft(); return [o ? 'Изменить запись' : 'Забрал зарплату', `<label class="f">Сумма, ₴<input id="sum" name="sum" inputmode="decimal" autocomplete="off" required value="${o ? o.sum : left > 0 ? left : ''}"></label>${dateF('date', o?.date || today(), 'Когда забрал')}<label class="f">Комментарий<input id="note-f" name="note" autocomplete="off" maxlength="200" value="${esc(o?.note)}"></label>${!o && left > 0 ? `<p class="dim">По лидам осталось забрать ${M(left)}. Если забрали другую сумму, исправьте её.</p>` : ''}`, o ? 'Удалить' : null]; },
    async save(d, { id }) { const sum = F.parseAmt(d.sum), o = st.wages.find(x => x.id === id); if (!(sum > 0)) fail('Введите сумму больше нуля.'); await saveWage({ id: id || 'w' + uid(), sum, date: d.date, time: timeFor(d.date, o), note: d.note.trim() }); return `Зарплата записана: ${F.money(sum)}, ${F.dmy(d.date)}`; },
    del: ({ id }) => { const o = st.wages.find(x => x.id === id); return attempt(() => saveWage({ ...o, del: 1 }), 'Запись удалена', 'Вернуть', () => attempt(() => saveWage(o), 'Запись возвращена')); },
  },
};
function show(kind, arg = {}) {
  const D = $('#dlg'), [name, body, del, ok = 'Сохранить'] = FORM[kind].html(arg); dlg = { kind, arg };
  D.innerHTML = `<form novalidate><div class="head" style="margin:0"><h2 id="dlg-title">${esc(name)}</h2><button type="button" class="ib" data-do="close" aria-label="Закрыть">${ico('x')}</button></div>${body}<p class="err" role="alert" hidden></p><div class="foot">${del ? `<button type="button" class="btn danger" data-do="dlg-del">${del}</button>` : ''}<button type="button" class="btn" data-do="close">Назад</button><button class="btn main" type="submit">${ok}</button></div></form>`;
  if (!D.open) D.showModal();
}
const shut = () => $('#dlg').close();
$('#dlg').addEventListener('close', () => { if ($('#dlg').open) return; dlg = null; $('#dlg').innerHTML = ''; later(); });
$('#dlg').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, err = $('.err', f), b = $('[type=submit]', f), me = dlg; if (!b || b.disabled) return;
  const d = Object.fromEntries(new FormData(f)), miss = $$('[required]', f).find(x => !x.value.trim()); err.hidden = true;
  if (miss) { err.textContent = 'Заполните поле: ' + miss.labels[0].firstChild.textContent.trim(); err.hidden = false; return miss.focus(); }
  b.disabled = true; const was = b.textContent; b.textContent = 'Сохраняю…';
  try { const m = await FORM[me.kind].save(d, me.arg); if (dlg === me) shut(); render(true); if (m) toast(m); }
  catch (x) { if (!x?.say) console.error(x); err.textContent = x?.say || why(x); err.hidden = false; b.disabled = false; b.textContent = was; err.scrollIntoView({ block: 'nearest' }); }
});

// ---------- кнопки ----------
const DO = {
  close: shut, 'dlg-del': async () => { const { kind, arg } = dlg; shut(); await FORM[kind].del(arg); },
  look: () => { LOOK.set(!LOOK.night); render(true); },
  snow: () => { const on = !snowOn(); return attempt(() => put('config', { snow: on ? 1 : 0 }), on ? 'Снег включён' : 'Снег выключен'); },
  mute: () => attempt(() => put('config', { mute: st.config.mute ? 0 : 1 }).then(() => { if (!st.config.mute) FX.ding(); }), st.config.mute ? 'Звук включён' : 'Звук выключен'),
  'lead-bulk': () => show('leadbulk', { text: ui.lead.id }), 'lead-edit': v => show('lead', { id: v }), tiers: () => show('tiers'),
  'lead-own': () => { ui.lead.own = !ui.lead.own; render(true); $(ui.lead.own ? '#own-sold' : '#lead-id').focus(); },
  'lead-p': v => { ui.lead.price = +v; ui.lead.own = false; render(true); if (matchMedia('(hover:hover)').matches) $('#lead-id').focus(); },
  'lead-off': id => { const o = findLead(id), off = !o.off; return attempt(() => saveLead({ ...o, off: off ? 1 : null }), off ? `Заказ ${o.oid} отменён, ${F.money(o.gain)} вычтено` : `Заказ ${o.oid} снова считается`, off ? 'Вернуть' : '', () => attempt(() => saveLead({ ...findLead(id), off: null }), 'Лид возвращён')); },
  'lead-more': () => { ui.lc.n += 30; leadList(); },
  'lc-m': v => { ui.lc.m = F.shift({ kind: 'month', at: lcMonth() + '-01' }, +v).at.slice(0, 7); ui.lc.n = 10; render(true); },
  'lc-d': d => { const { a, b } = ui.lc; ui.lc = { ...ui.lc, q: '', ...(!a || b ? { a: d, b: '' } : d < a ? { a: d, b: a } : { b: d }), m: d.slice(0, 7), n: 10 }; render(true); },
  'lc-all': () => { ui.lc = { ...ui.lc, a: '', b: '', q: '', n: 10 }; render(true); },
  'note-q': v => { const at = quickAt(v); ui.note.date = F.ymd(new Date(at)); ui.note.time = hhmm(at); $('#n-date').value = ui.note.date; $('#n-time').value = ui.note.time; $('#note-form [type=submit]').textContent = noteGo(); },
  'later-q': v => { const at = quickAt(v); $('#dlg #date').value = F.ymd(new Date(at)); $('#dlg #time').value = hhmm(at); $('#dlg form').requestSubmit(); },
  'note-won': v => show('won', { id: v }), 'note-edit': v => show('note', { id: v }), 'done-more': () => { ui.done += 30; noteList(); },
  // Не дозвонился: через час от сейчас, а если звонок ещё впереди, то на час позже его времени
  'note-hour': v => { const o = findNote(v), at = Math.max(quickAt('60'), (o.at || 0) + 36e5); return attempt(() => saveNote({ ...o, at }), `Напомню ${whenIs(at)}: ${title(o)}`, 'Вернуть', () => attempt(() => saveNote(o))); },
  'note-lost': v => { const o = findNote(v); return attempt(() => saveNote({ ...o, done: Date.now(), res: 'lost' }), `Отменён: ${title(o)}`, 'Вернуть', () => attempt(() => saveNote(o))); },
  'note-back': v => attempt(() => saveNote({ ...findNote(v), done: null, res: null }), 'Заявка возвращена'),
  'bell-on': async () => { const ok = await bell.on().catch(() => false); render(true); toast(ok ? 'Уведомления включены' : 'Уведомления не разрешены.'); },
  'bell-off': async () => { await bell.off(); render(true); toast('Уведомления выключены'); },
  'bell-test': async () => { if (!await bell.show('Уведомления работают', 'Так придёт напоминание о звонке.', 'test').catch(() => false)) toast('Не получилось показать. Проверьте настройки уведомлений браузера.'); },
  wage: v => show('wage', { id: v }), 'copy-save': copySave,
  'copy-load': () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { let t = ''; await attempt(async () => { t = await copyLoad(f.files[0]); }); render(true); if (t) toast(t); }; f.click(); },
};
document.addEventListener('click', e => { const b = e.target.closest?.('[data-do]'); if (!b || b.tagName === 'SELECT') return; const k = b.dataset.k; DO[b.dataset.do]?.(b.dataset.v, b.dataset, b); if (k && !b.isConnected) document.querySelector(`[data-k="${k}"]`)?.focus(); });
document.addEventListener('submit', e => { if (e.target.id === 'note-form') { e.preventDefault(); addNote(); } });
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'lead-q') { ui.lc.q = t.value; ui.lc.n = 10; leadList(); } if (t.id === 'note-q') { ui.nq = t.value; noteList(); }
  if (t.dataset.n) { ui.note[t.dataset.n] = t.value; $('#note-form [type=submit]').textContent = noteGo(); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.do === 'lead-re') { const o = findLead(t.dataset.id), p = +t.value; t.blur(); if (p) attempt(() => saveLead({ ...o, price: p, gain: gainOf(p) }), `Заказ ${o.oid}: ${F.money(gainOf(p))}`); } });
function route() { const v = location.hash.slice(1); ui.view = VIEWS.some(x => x[0] === v) ? v : 'leads'; scrollTo(0, 0); render(true); }
addEventListener('hashchange', route);

// ---------- связь ----------
// Старые лиды из FORMA: добавляем только те, которых здесь ещё не было, даже среди удалённых
async function bring(docs) {
  const x = L.fromForma(docs, st), w = Object.entries(x.docs).filter(([id]) => id.startsWith('wage-')).reduce((n, [, d]) => n + Object.keys(d.items).length, 0);
  await BASE.put(x.docs);
  return x.n || w ? `Перенёс из FORMA: ${leadN(x.n)}${w ? `, записей о зарплате: ${w}` : ''}` : 'Новых лидов в FORMA нет.';
}
const take = d => { docs = d; st = L.build(docs); st.first = Math.min(Date.now(), ...st.leads.concat(st.wages).map(o => new Date(o.date + 'T12:00').getTime()), ...st.notes.map(o => o.made)); };
BASE.watch(d => { take(d); later(); });
Promise.all([BASE.all(), BASE.get('saved')]).then(([d, s]) => { take(d); if (s) saved = s; ready = true; route(); tick(); }).catch(e => { console.error(e); $('#view').innerHTML = '<p class="empty">Записи в этом браузере не открылись. Закройте сайт и откройте снова.</p>'; });
let shown = today(); document.addEventListener('visibilitychange', () => { if (document.hidden) return; bell.look().catch(() => {}); tick(); if (shown !== today()) shown = today(); later(); });
self.LEADS = { busy: () => !!(ui.lead.id || ui.note.who || ui.note.text) };
}
