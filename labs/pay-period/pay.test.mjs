import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../../cache.mjs';
import { formatPay } from './pay.mjs';

const pay = { min: 3200, max: 4800, currency: 'USD', period: 'month' };

test('the amount and currency survive a language switch', () => {
  assert.equal(formatPay(pay, 'zh-CN'), 'USD 3,200–4,800 / 月');
  assert.equal(formatPay(pay, 'en'), 'USD 3,200–4,800 / month');
  assert.equal(formatPay({ ...pay, currency: 'CAD' }, 'en'), 'CAD 3,200–4,800 / month');
});

test('a single hourly rate is printed once', () => {
  const rate = { currency: 'CNY', period: 'hour', min: 85, max: 85 };
  assert.equal(formatPay(rate, 'zh-CN'), 'CNY 85 / 小时');
  assert.equal(formatPay(rate, 'en'), 'CNY 85 / hour');
});

test('invalid or ambiguous data triggers the original-text fallback', () => {
  const original = '$3,200–4,800';
  for (const edit of [
    { currency: '$' }, { period: undefined }, { period: 'toString' },
    { max: 3000 }, { min: '3200' }, { min: -1 }, { max: Infinity },
    { min: 3200.25 }, { max: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    assert.equal(formatPay({ ...pay, ...edit }, 'en') ?? original, original);
  }
  assert.equal(formatPay(null, 'en'), null);
  assert.throws(() => formatPay(pay, 'fr'), RangeError);
});

test('a title cache hit still renders the latest pay period', async () => {
  let calls = 0;
  const titles = createCache(async () => { calls++; return 'Video editor'; });
  const title = titles.view();
  const render = async currentPay => {
    await title.load({ text: '视频剪辑师', target: 'en' });
    return [title.text, formatPay(currentPay, 'en')];
  };
  assert.deepEqual(await render(pay), ['Video editor', 'USD 3,200–4,800 / month']);
  const corrected = { ...pay, period: 'year', min: 38400, max: 57600 };
  assert.deepEqual(await render(corrected), ['Video editor', 'USD 38,400–57,600 / year']);
  assert.equal(calls, 1);
});
