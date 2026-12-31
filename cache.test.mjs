import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache, createUnsafeView } from './cache.mjs';
import { before, after, manualTranslator } from './fixtures.mjs';

const oldText = 'Work from anywhere.';
const newText = 'Must live in Singapore.';

for (const unsafe of [true, false]) {
  test(unsafe ? 'ID-only source identity reproduces the stale result'
              : 'a late result cannot replace the current translation', async () => {
    const { translate, requests } = manualTranslator();
    const view = unsafe ? createUnsafeView(translate) : createCache(translate).view();
    const first = view.load(before);
    const second = view.load(after);
    assert.equal(view.text, after.text);
    requests[1].resolve(newText);
    await second;
    assert.equal(view.text, newText);
    requests[0].resolve(oldText);
    await first;
    assert.equal(view.text, unsafe ? oldText : newText);
  });
}

test('an old response during the new request leaves the new source visible', async () => {
  const { translate, requests } = manualTranslator();
  const view = createCache(translate).view();
  const first = view.load(before);
  const second = view.load(after);
  requests[0].resolve(oldText);
  await first;
  assert.equal(view.text, after.text);
  requests[1].reject(new Error('Offline'));
  await assert.rejects(second, /Offline/);
  assert.equal(view.text, after.text);
  const retry = view.load(after);
  requests[2].resolve(newText);
  await retry;
  assert.equal(view.text, newText);
});

test('two jobs share pending work and cached text, then one job changes', async () => {
  const { translate, requests } = manualTranslator();
  const cache = createCache(translate);
  const a = cache.view();
  const b = cache.view();
  const first = a.load(before);
  assert.equal(b.load({ ...before, id: 'job-2' }), first);
  assert.equal(requests.length, 1);
  requests[0].resolve(oldText);
  await first;
  await cache.view().load(before);
  assert.equal(requests.length, 1);
  const edit = a.load(after);
  assert.equal(a.text, after.text);
  assert.equal(b.text, oldText);
  requests[1].resolve(newText);
  await edit;
  assert.equal(a.text, newText);
  assert.equal(b.text, oldText);
});

test('a new locale or a new rule version requires its own key', async () => {
  const { translate, requests } = manualTranslator();
  const view = createCache(translate).view();
  const loads = [
    view.load(before),
    view.load({ ...before, target: 'fr' }),
    view.load({ ...before, version: 'v2' }),
  ];
  assert.deepEqual(requests.map(r => r.target), ['en', 'fr', 'en']);
  requests[2].resolve('Any location.');
  requests[1].resolve('Lieu de travail libre.');
  requests[0].resolve(oldText);
  await Promise.all(loads);
  assert.equal(view.text, 'Any location.');
  await view.load({ ...before, version: 'v1' });
  assert.equal(view.text, oldText);
});

test('a thrown error and an empty response do not poison retries', async () => {
  let call = 0;
  const view = createCache(() => {
    if (++call === 1) throw new Error('Unavailable');
    return call === 2 ? '  ' : newText;
  }).view();
  await assert.rejects(view.load(after), /Unavailable/);
  await assert.rejects(view.load(after), /Missing translation/);
  assert.equal(view.text, after.text);
  await view.load(after);
  assert.equal(view.text, newText);
});
