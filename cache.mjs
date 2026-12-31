// One view displays one public text field. A load promise signals completion only.
export function createCache(translate) {
  const ready = new Map();
  const pending = new Map();

  async function fill(key, text, target) {
    const value = await translate(text, target);
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error('Missing translation');
    }
    ready.set(key, value);
  }

  function request(key, text, target) {
    if (ready.has(key)) return Promise.resolve();
    if (pending.has(key)) return pending.get(key);

    // Capture the request's key here. The view may change before this settles.
    const done = fill(key, text, target).finally(() => pending.delete(key));
    pending.set(key, done);
    return done;
  }

  return {
    view() {
      let currentKey;
      let original = '';
      return {
        load({ text, target, version = 'v1' }) {
          original = text;
          currentKey = JSON.stringify([version, target, text]);
          return request(currentKey, text, target);
        },
        get text() {
          return ready.get(currentKey) ?? original;
        },
      };
    },
  };
}

// Deliberately broken: both edits of a job write into the same slot.
export function createUnsafeView(translate) {
  const ready = new Map();
  let currentKey;
  let original = '';
  return {
    async load({ id, text, target }) {
      const key = JSON.stringify([id, target]);
      currentKey = key;
      original = text;
      ready.set(key, await translate(text, target));
    },
    get text() {
      return ready.get(currentKey) ?? original;
    },
  };
}
