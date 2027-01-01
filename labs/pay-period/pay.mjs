// A deliberately small display contract. No currency or time conversions.
const periods = new Map([
  ['hour',  { en: 'hour',  'zh-CN': '小时' }],
  ['month', { en: 'month', 'zh-CN': '月' }],
  ['year',  { en: 'year',  'zh-CN': '年' }],
]);
const currencies = new Set(['CNY', 'USD', 'CAD']);

export function formatPay(pay, locale) {
  if (locale !== 'en' && locale !== 'zh-CN') throw new RangeError('Unsupported locale');
  const { min, max, currency, period } = pay ?? {};
  const unit = periods.get(period)?.[locale];
  if (!unit || !currencies.has(currency) ||
      !Number.isSafeInteger(min) || !Number.isSafeInteger(max) ||
      min < 0 || min > max) {
    return null; // The caller must fall back to the employer's original text.
  }
  const fmt = new Intl.NumberFormat(locale);
  const range = min === max ? fmt.format(min) : fmt.format(min) + '–' + fmt.format(max);
  return currency + ' ' + range + ' / ' + unit;
}
