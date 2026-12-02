/* Wspólne źródła wskaźników dla CLASSIC i LIQUID.
 * Bez danych zastępczych: błędy API trafiają do modułu widoku.
 * Ceny metali muszą być dodatnie, w tej samej walucie i z podobnego czasu.
 */
(() => {
  'use strict';
  const labels = Object.freeze({
    'Extreme Fear': 'Skrajny strach', Fear: 'Strach', Neutral: 'Neutralnie',
    Greed: 'Chciwość', 'Extreme Greed': 'Skrajna chciwość'
  });
  const positive = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
  const validFear = f => !!f && Number.isInteger(f.value) &&
    f.value >= 0 && f.value <= 100 && positive(f.time);
  const validRatio = r => !!r && positive(r.value) && positive(r.time) && positive(r.fetched);

  // Limit czasu zapobiega zawieszeniu widoku przy niedostępnym API.
  async function json(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(url, {
        signal: controller.signal, cache: 'no-store', credentials: 'omit'
      });
      if (!response.ok) throw Error('HTTP ' + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function fear() {
    const data = (await json('https://api.alternative.me/fng/?limit=1')).data?.[0];
    const value = Number(data?.value);
    const item = { value, time: Number(data?.timestamp) * 1000, label: data?.value_classification, stale: false };
    if (!data || data.value === null || data.value === '' || !validFear(item)) {
      throw Error('Nieprawidłowy wskaźnik Fear & Greed');
    }
    return item;
  }

  async function ratio() {
    const [gold, silver] = await Promise.all(['XAU', 'XAG'].map(
      symbol => json('https://api.gold-api.com/price/' + symbol)
    ));
    const g = Number(gold.price);
    const s = Number(silver.price);
    const ta = Date.parse(gold.updatedAt);
    const tb = Date.parse(silver.updatedAt);
    const item = { value: g / s, time: Math.min(ta, tb), fetched: Date.now(), stale: false };
    if (!positive(g) || !positive(s) || !validRatio(item) || Math.abs(ta - tb) > 15 * 60 * 1000) {
      throw Error('Nieprawidłowe lub niespójne ceny metali');
    }
    return item;
  }

  window.NobodyMarket = Object.freeze({
    fear, ratio, validFear, validRatio,
    label: value => Object.hasOwn(labels, value) ? labels[value] : undefined
  });
})();
