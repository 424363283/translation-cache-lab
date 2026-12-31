import { createCache, createUnsafeView } from './cache.mjs';
import { before, after, manualTranslator } from './fixtures.mjs';

for (const unsafe of [true, false]) {
  const { translate, requests } = manualTranslator();
  const view = unsafe ? createUnsafeView(translate) : createCache(translate).view();

  console.log(unsafe ? 'Job ID + target' : 'Version + target + public text');
  const oldLoad = view.load(before);
  const newLoad = view.load(after);
  console.log('  After edit       ', view.text);

  requests[1].resolve('Must live in Singapore.');
  await newLoad;
  console.log('  New result ready ', view.text);

  requests[0].resolve('Work from anywhere.');
  await oldLoad;
  console.log('  Old result late  ', view.text);
}
