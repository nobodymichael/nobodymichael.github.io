/* Testy źródeł wskaźników — symulowane odpowiedzi API, bez internetu. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/shared/market-data.js', import.meta.url), 'utf8');
const date = '2026-12-02T12:00:00Z';

function market(responses) {
  const window = {};
  runInNewContext(source, {
    window, AbortController, setTimeout, clearTimeout,
    fetch: async url => {
      const key = url.includes('/fear-and-greed/latest') ? 'fear' : url.endsWith('/fear.json') ? 'snapshot' : url.split('/').at(-1);
      const value = responses[key];
      if (!value) return { ok: false, status: 503 };
      return { ok: true, json: async () => value };
    }
  });
  return window.NobodyMarket;
}

test('Fear & Greed: wartość 0 jest poprawna, etykieta po polsku', async () => {
  const api = market({ fear: { data: { value: '0', update_time: date, value_classification: 'Extreme Fear' } } });
  assert.equal((await api.fear()).value, 0);
  assert.equal(api.label('Extreme Fear'), 'Skrajny strach');
});

test('Fear & Greed: odrzuca brak wartości, zakres i ułamki', async () => {
  for (const value of [null, '', -1, 101, 2.5]) {
    const api = market({ fear: { data: { value, update_time: date, value_classification: 'Fear' } } });
    await assert.rejects(api.fear());
  }
});

test('Gold/Silver: stosunek rzeczywistych cen wejściowych', async () => {
  const api = market({ XAU: { price: 2500, updatedAt: date }, XAG: { price: 25, updatedAt: date } });
  assert.equal((await api.ratio()).value, 100);
});

test('Gold/Silver: odrzuca zero, ujemne ceny i niespójny czas', async () => {
  for (const silver of [{ price: 0, updatedAt: date }, { price: -25, updatedAt: date }, { price: 25, updatedAt: '2026-12-02T13:00:00Z' }]) {
    const api = market({ XAU: { price: 2500, updatedAt: date }, XAG: silver });
    await assert.rejects(api.ratio());
  }
});

test('Awaria HTTP nie generuje fikcyjnych danych', async () => {
  const api = market({});
  await assert.rejects(api.fear(), /HTTP 503/);
  await assert.rejects(api.ratio(), /HTTP 503/);
});

test('Walidacja pamięci lokalnej', () => {
  const api = market({});
  assert.equal(api.validFear({ value: 100, time: 1, source: 'CoinMarketCap', label: 'Extreme Greed' }), true);
  assert.equal(api.validFear({ value: 101, time: 1, source: 'CoinMarketCap', label: 'Extreme Greed' }), false);
  assert.equal(api.validFear({ value: 20, time: 1, source: 'Alternative.me', label: 'Fear' }), false);
  assert.equal(api.validRatio({ value: 80, time: 1, fetched: 2 }), true);
  assert.equal(api.validRatio({ value: Infinity, time: 1, fetched: 2 }), false);
});

test('Fear & Greed: awaria bezpośrednia — zapasowa odpowiedź CMC', async () => {
  const api = market({ snapshot: { data: { value: 20, update_time: date, value_classification: 'Extreme Fear' } } });
  const item = await api.fear();
  assert.equal(item.value, 20);
  assert.equal(item.source, 'CoinMarketCap');
  assert.equal(item.time, Date.parse(date));
});
