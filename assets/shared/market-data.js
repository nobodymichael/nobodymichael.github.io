/* Wspólne źródła wskaźników dla strony głównej i PULSE.
 * Bez danych zastępczych: błędy API trafiają do modułu widoku.
 * Ceny metali muszą być dodatnie, w tej samej walucie i z podobnego czasu.
 */
(() => {
  'use strict';
  const labels = Object.freeze({
    'Extreme Fear': 'Skrajny strach', Fear: 'Strach', Neutral: 'Neutralnie',
    Greed: 'Chciwość', 'Extreme Greed': 'Skrajna chciwość'
  });
  const FEAR_SOURCE = 'CoinMarketCap';
  const FEAR_TTL = 15 * 60 * 1000;
  const FEAR_KEY = 'nobody-cmc-fear-v1';
  const FEAR_URL = 'https://pro-api.coinmarketcap.com/public-api/v3/fear-and-greed/latest';
  const FEAR_SNAPSHOT = 'https://raw.githubusercontent.com/nobodymichael/nobodymichael.github.io/cmc-fear-cache/fear.json';
  const colors = Object.freeze({
    'Extreme Fear': '#ff3658', Fear: '#ff8b38', Neutral: '#ffd43b',
    Greed: '#a1f84b', 'Extreme Greed': '#20e39a'
  });
  const positive = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
  const validFear = f => !!f && Number.isInteger(f.value) &&
    f.value >= 0 && f.value <= 100 && positive(f.time) &&
    f.source === FEAR_SOURCE && Object.hasOwn(labels, f.label);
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

  function parseFear(payload) {
    const data = payload?.data;
    const raw = data?.value;
    const label = Object.keys(labels).find(key => key.toLowerCase() === String(data?.value_classification || '').trim().toLowerCase());
    const item = { value: Number(raw), time: Date.parse(data?.update_time), label,
      source: FEAR_SOURCE, fetched: Date.now(), stale: false };
    if ((typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim())) ||
        !validFear(item) || item.time > Date.now() + 5 * 60 * 1000 ||
        Number(payload?.status?.error_code || 0) !== 0) {
      throw Error('Nieprawidłowy wskaźnik Fear & Greed');
    }
    item.stale = Date.now() - item.time > FEAR_TTL * 2;
    return item;
  }

  // Wspólna pamięć obu widoków; nie przyjmujemy starych danych Alternative.me.
  let pendingFear;
  async function loadFear() {
    let saved;
    try {
      const item = JSON.parse(localStorage.getItem(FEAR_KEY) || 'null');
      if (validFear(item) && positive(item.fetched)) saved = item;
    } catch {}
    if (saved && !saved.stale && Date.now() - saved.fetched < FEAR_TTL &&
        Date.now() - saved.time <= FEAR_TTL * 2) return saved;
    let error, best = saved;
    for (const url of [FEAR_SNAPSHOT, FEAR_URL]) {
      try {
        const item = parseFear(await json(url));
        if (!best || item.time >= best.time) best = item;
        if (!item.stale && best === item) {
          try { localStorage.setItem(FEAR_KEY, JSON.stringify(item)); } catch {}
          return item;
        }
      } catch (e) { error = e; }
    }
    if (best) {
      const item = { ...best, stale: true };
      try { localStorage.setItem(FEAR_KEY, JSON.stringify(item)); } catch {}
      return item;
    }
    throw error || Error('Indeks niedostępny');
  }
  function fear() {
    if (!pendingFear) pendingFear = loadFear().finally(() => { pendingFear = undefined; });
    return pendingFear;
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
    fear, ratio, validFear, validRatio, FEAR_TTL,
    color: value => Object.hasOwn(colors, value) ? colors[value] : '#a3a3a3',
    label: value => Object.hasOwn(labels, value) ? labels[value] : undefined
  });
})();
