// Даты и деньги
(function (root) {
  const CURS = { UAH: '₴', USD: '$', EUR: '€', PLN: 'zł', GBP: '£', USDT: 'USDT' };
  // ---------- даты (строки ГГГГ-ММ-ДД в местном времени) ----------
  const p2 = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); };
  const hm = d => p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
  const days = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5) + 1;
  const monday = s => addDays(s, -((toDate(s).getDay() + 6) % 7));
  const monthEnd = s => { const d = toDate(s); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
  const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MONTH = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const dm = s => +s.slice(8) + ' ' + MON[+s.slice(5, 7) - 1];
  const dmy = s => dm(s) + ' ' + s.slice(0, 4);
  const span = (a, b) => a === b ? dm(a) : a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) + '–' + dm(b) : dm(a) + ' – ' + dm(b);

  function range(p) {
    const a = p.at;
    if (p.kind === 'day') return [a, a];
    if (p.kind === 'week') return [monday(a), addDays(monday(a), 6)];
    if (p.kind === 'year') return [a.slice(0, 4) + '-01-01', a.slice(0, 4) + '-12-31'];
    if (p.kind === 'custom') return p.from <= p.to ? [p.from, p.to] : [p.to, p.from];
    return [a.slice(0, 7) + '-01', monthEnd(a)];
  }
  function periodName(p) {
    const [a, b] = range(p);
    if (p.kind === 'day') return dmy(a);
    if (p.kind === 'year') return a.slice(0, 4) + ' год';
    if (p.kind === 'month') return MONTH[+a.slice(5, 7) - 1] + ' ' + a.slice(0, 4);
    return a.slice(0, 4) === b.slice(0, 4) ? span(a, b) + ' ' + b.slice(0, 4) : dmy(a) + ' – ' + dmy(b);
  }
  function shift(p, n) {
    const d = toDate(p.at), q = { ...p };
    if (p.kind === 'day') q.at = addDays(p.at, n);
    else if (p.kind === 'week') q.at = addDays(p.at, 7 * n);
    else if (p.kind === 'year') q.at = (d.getFullYear() + n) + '-01-01';
    else if (p.kind === 'month') q.at = ymd(new Date(d.getFullYear(), d.getMonth() + n, 1));
    else { const [a, b] = range(p), k = days(a, b) * n; q.from = addDays(a, k); q.to = addDays(b, k); }
    return q;
  }

  // Прошлый такой же период. Если текущий ещё идёт, берём столько же дней, сколько прошло.
  function before(p, today) {
    const [a, b] = range(p); if (a > today) return null;
    const [c, d] = range(shift(p, -1)); if (b <= today) return [c, d];
    const e = addDays(c, days(a, today) - 1); return [c, e < d ? e : d];
  }
  // Сетка месяца с понедельника: null для пустых клеток
  function monthGrid(m) {
    const a = m + '-01', out = Array((toDate(a).getDay() + 6) % 7).fill(null);
    for (let d = a; d <= monthEnd(a); d = addDays(d, 1)) out.push(d);
    return out;
  }

  // ---------- деньги ----------
  const cents = n => Math.round((n + Number.EPSILON) * 100) / 100;
  function parseAmt(v) {
    if (typeof v === 'number') return isFinite(v) ? cents(v) : NaN;
    let s = String(v ?? '').replace(/[\s\u00a0\u202f'’]/g, '').replace(/[−–—]/g, '-').replace(/[^\d.,+-]/g, '');
    if (!/\d/.test(s)) return NaN;
    const c = s.lastIndexOf(','), d = s.lastIndexOf('.');
    if (c >= 0 && d >= 0) s = c > d ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (c >= 0) s = s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
    else if (s.split('.').length > 2) s = s.replace(/\./g, '');
    return /^[+-]?\d*\.?\d*$/.test(s) ? cents(Number(s)) : NaN;
  }
  const money = (n, cur = 'UAH') => {
    n = cents(n); if (Object.is(n, -0)) n = 0;
    const whole = Number.isInteger(n);
    return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })
      .format(n).replace('-', '−') + '\u00a0' + (CURS[cur] || cur);
  };
  const uah = o => cents(o.amt * (o.cur === 'UAH' ? 1 : o.rate || 0));
  const api = { MON, MONTH, ymd, toDate, addDays, hm, days, dm, dmy, range, periodName, shift, monthGrid, cents, parseAmt, money, uah };
  if (typeof module !== 'undefined') module.exports = api; else root.F = api;
})(typeof self !== 'undefined' ? self : this);
