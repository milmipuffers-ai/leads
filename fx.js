// Снег, дождь из сумм и звук монет. Ничего не хранит, только рисует поверх страницы.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let cv, g, W = 0, H = 0, snow = false, flakes = [], money = [], last = 0, run = 0, ac, tone = '#fff', bills = ['#0a8a4b'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function setup() {
    if (cv) return; cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); tint(); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40'; document.body.append(cv); g = cv.getContext('2d'); size(); addEventListener('resize', size);
  }
  function size() { const k = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); fill(); }
  const flake = y => ({ x: rnd(0, W), y, r: rnd(1, 3.2), v: rnd(18, 52), w: rnd(0, 6.3), a: rnd(.25, .75) });
  function fill() { const n = snow ? Math.min(90, Math.round(W * H / 14000)) : 0; while (flakes.length < n) flakes.push(flake(rnd(-H, H))); flakes.length = Math.min(flakes.length, n); }
  function frame(t) {
    run = 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, W, H);
    g.fillStyle = tone;
    for (const f of flakes) { f.y += f.v * dt; f.w += dt; f.x += Math.sin(f.w) * 12 * dt; if (f.y > H + 5) Object.assign(f, flake(-5)); g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); }
    money = money.filter(m => m.y < H + 40); g.textAlign = 'center';
    for (const m of money) {
      m.v += 60 * dt; m.y += m.v * dt; m.w += dt * 2; if (m.y < -30) continue;
      g.save(); g.globalAlpha = Math.min(1, Math.max(0, (H - m.y) / 120 + .15)); g.translate(m.x + Math.sin(m.w) * 14, m.y); g.rotate(Math.sin(m.w) * .22); g.font = `800 ${m.s}px Onest, sans-serif`; g.fillStyle = m.c; g.fillText(m.t, 0, 0); g.restore();
    }
    g.globalAlpha = 1; go();
  }
  function go() { if (!run && !document.hidden && (flakes.length || money.length)) run = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', () => { last = 0; if (cv) go(); });
  // Цвета берутся из вида: снег на белом фоне должен быть темнее фона
  function tint() { const v = getComputedStyle(document.documentElement), one = n => v.getPropertyValue(n).trim(); tone = one('--flake') || tone; bills = one('--bills').split(/\s+/).filter(Boolean); if (!bills.length) bills = ['#0a8a4b']; }
  self.FX = {
    tint,
    get calm() { return calm.matches; },
    snow(on) { if (on === snow) return; snow = on; setup(); fill(); if (!on && !money.length) g.clearRect(0, 0, W, H); go(); },
    burst(sums) {
      if (calm.matches || !sums.length) return; setup(); const n = Math.min(60, Math.max(14, Math.round(W / 24))), c = bills;
      for (let i = 0; i < n; i++) money.push({ t: `${sums[i % sums.length].toLocaleString("ru-RU")} ₴`, x: rnd(30, W - 30), y: rnd(-H * .9, -20), v: rnd(140, 260), w: rnd(0, 6.3), s: Math.round(rnd(14, W < 600 ? 22 : 30)), c: c[i % c.length] });
      money = money.slice(-150); go();
    },
    ding() {
      try {
        ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + .02;
        for (const [f, at, d, v] of [[988, 0, .12, .16], [1319, .09, .5, .18], [2637, .09, .35, .05], [1976, .2, .4, .05]]) { const o = ac.createOscillator(), e = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; e.gain.setValueAtTime(0, t + at); e.gain.linearRampToValueAtTime(v, t + at + .008); e.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(e).connect(ac.destination); o.start(t + at); o.stop(t + at + d + .05); }
      } catch { /* без звука */ }
    },
  };
})();
