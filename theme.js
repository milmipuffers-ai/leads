// День и ночь. Выбор свой на каждом устройстве, пока его нет, показываем день.
{
  const root = document.documentElement, KEY = 'forma-look'; let look = 'day';
  const read = () => { try { return localStorage.getItem(KEY) === 'night' ? 'night' : 'day'; } catch { return look; } };
  const paint = v => { look = v; root.dataset.look = v; document.querySelector('meta[name=theme-color]')?.setAttribute('content', v === 'night' ? '#0f0f11' : '#0d0d0f'); self.FX?.tint(); };
  self.LOOK = { get night() { return look === 'night'; }, set(night) { try { localStorage.setItem(KEY, night ? 'night' : 'day'); } catch { /* до закрытия */ } paint(night ? 'night' : 'day'); } };
  paint(read()); addEventListener('storage', e => { if (e.key === KEY) paint(read()); });
}
