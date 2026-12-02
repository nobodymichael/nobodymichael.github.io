/* LIQUID — wyświetlanie dwóch wskaźników na ekranie głównym. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fmt = (n, digits = 2) => n.toLocaleString('pl-PL', { maximumFractionDigits: digits });

  async function refresh() {
    try {
      const item = await NobodyMarket.fear();
      $('fear').textContent = fmt(item.value, 0);
      $('fear-label').textContent = NobodyMarket.label(item.label) || '—';
    } catch {
      $('fear-label').textContent = 'Brak odczytu';
    }
    try {
      const item = await NobodyMarket.ratio();
      $('ratio').textContent = fmt(item.value);
      $('ratio-label').textContent = 'XAU / XAG';
    } catch {
      $('ratio-label').textContent = 'Brak odczytu';
    }
  }
  refresh();
})();
