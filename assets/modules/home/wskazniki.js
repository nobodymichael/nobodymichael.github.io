/* CLASSIC — wyświetlanie i lokalna pamięć wskaźników rynkowych. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const market = window.NobodyMarket;
  const KEY = 'nobody-home-indicators-v1'; // Nie zmieniać bez migracji zapisów.
  const TTL = 300000;
  const DAY = 86400000;
  const cache = {};
  let busy = false;
  let last = 0;

  // Ostatnie prawidłowe wartości są dostępne także podczas awarii API.
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (market.validFear(saved.fear)) cache.fear = saved.fear;
    if (market.validRatio(saved.ratio)) cache.ratio = saved.ratio;
  } catch {}

  function draw() {
    const now = Date.now();
    const f = cache.fear;
    const r = cache.ratio;
    if (market.validFear(f)) {
      const n = f.value;
      const element = $('nb-mm-fear');
      const accent = market.color(f.label);
      element.textContent = n;
      element.style.color = accent;
      element.closest('.nb-mm-part').style.setProperty('--pill-accent', accent);
      $('nb-mm-fear-label').textContent = market.label(f.label) || '/ 100';
      $('nb-mm-fear-marker').hidden = false;
      $('nb-mm-fear-marker').style.left = n + '%';
      $('nb-mm-fear-state').textContent = f.stale || now - f.time > market.FEAR_TTL * 2 ? 'Zapisane' : '';
      $('nb-mm-fear-state').title = 'CoinMarketCap · ' + new Date(f.time).toLocaleString('pl-PL');
    } else {
      $('nb-mm-fear').textContent = '—';
      $('nb-mm-fear-label').textContent = '/ 100';
      $('nb-mm-fear-marker').hidden = true;
      $('nb-mm-fear-state').textContent = busy ? 'Ładowanie' : 'Brak danych';
    }
    if (market.validRatio(r)) {
      $('nb-mm-ratio').textContent = r.value.toLocaleString('pl-PL', {
        minimumFractionDigits: 2, maximumFractionDigits: 2
      });
      $('nb-mm-ratio-marker').hidden = false;
      $('nb-mm-ratio-marker').style.left = Math.min(100, r.value / 120 * 100) + '%';
      $('nb-mm-ratio-state').textContent = r.stale || now - r.fetched > TTL * 2 ||
        now - r.time > DAY * 3 ? 'Zapisane' : '';
      $('nb-mm-ratio-state').title = 'Gold API · ' + new Date(r.time).toLocaleString('pl-PL');
    } else {
      $('nb-mm-ratio-state').textContent = busy ? 'Ładowanie' : 'Brak danych';
    }
  }

  async function load(key) {
    try {
      cache[key] = await market[key]();
    } catch {
      if (cache[key]) cache[key].stale = true;
    }
  }

  // Nie pobieramy danych częściej niż co pięć minut.
  async function refresh() {
    if (busy || Date.now() - last < TTL) return;
    busy = true;
    last = Date.now();
    draw();
    await Promise.all([load('fear'), load('ratio')]);
    busy = false;
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
    draw();
  }
  draw();
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, TTL);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
