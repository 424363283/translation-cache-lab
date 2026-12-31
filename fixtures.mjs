export const before = { id: 'job-1', text: '不限工作地点', target: 'en' };
export const after = { ...before, text: '需在新加坡居住' };

// Tests and the demo choose the exact response order without clocks or I/O.
export function manualTranslator() {
  const requests = [];
  function translate(text, target) {
    const { promise, resolve, reject } = Promise.withResolvers();
    requests.push({ text, target, resolve, reject });
    return promise;
  }
  return { requests, translate };
}
