// The page a one-use open lands on (session.rs's "Open svrngs from your
// computer", its script crates/svrngs-node/src/home/session.js): an open
// whose code was spent or expired says so and what to do, in the page's
// own line, never a blank page. Run in Node with the browser's parts that
// script touches given as plain objects, its module imported anew.
//
// Plant, watched failing in session.js, then put back: named in the
// commit that brought this law.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ledger, read } from './pages/owed.mjs';

test('an open whose code was spent says so and to open svrngs from the computer again', async () => {
  const said = { textContent: '' };
  const asked = [];
  const { owe, settle } = ledger();
  Object.assign(globalThis, {
    document: { getElementById: (id) => (id === 'svrngs-session-state' ? said : null) },
    location: {
      pathname: '/svrngs-open',
      search: '?code=spent',
      hash: '',
      href: 'http://svrngs.localhost:4000/svrngs-open?code=spent',
    },
    // The node refuses a spent code (session.rs `open`, a 403), owed the
    // page until answered.
    fetch: (to, init) =>
      read(owe, 'the answer to its open', () => {
        asked.push([String(to), init?.method]);
        return { ok: false, status: 403 };
      }),
  });
  try {
    await import('../../crates/svrngs-node/src/home/session.js?spent');
    await settle();
    assert.deepEqual(asked, [['http://svrngs.localhost:4000/svrngs-open?code=spent', 'POST']]);
    assert.equal(
      said.textContent,
      'This open was spent or expired. Open svrngs from your computer again.',
    );
  } finally {
    delete globalThis.document;
    delete globalThis.location;
  }
});

// Plant: session.js's `ready` loop taken out, the page opens itself again at once, refused or not.
test('a browser svrngs refuses for now waits and says so, and opens the page once it is let in', async () => {
  const said = { textContent: '' };
  const did = [];
  const keys = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const { setTimeout: timer, fetch: asked } = globalThis;
  let refusals = 2;
  const kept = () => {
    const tx = { objectStore: () => ({ get: () => ({ result: 'key' }) }) };
    queueMicrotask(() => tx.oncomplete());
    return tx;
  };
  const opened = () => {
    const request = { result: { transaction: kept, close() {} } };
    queueMicrotask(() => request.onsuccess());
    return request;
  };
  let left;
  const gone = new Promise((yes) => (left = yes));
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      serviceWorker: { register: async () => {}, ready: Promise.resolve(), controller: {} },
    },
  });
  Object.assign(globalThis, {
    document: { getElementById: (id) => (id === 'svrngs-session-state' ? said : null) },
    indexedDB: { open: opened },
    location: {
      pathname: '/',
      search: '?view=settings',
      hash: '',
      replace: (at) => left(did.push(at)),
    },
    fetch: async (to) => {
      did.push(String(to));
      return { ok: refusals-- <= 0 };
    },
    setTimeout: (run, ms) => {
      did.push(`${ms}: ${said.textContent}`);
      return timer(run, 0);
    },
  });
  try {
    await import('../../crates/svrngs-node/src/home/session.js?refused');
    await gone;
    const wait = '1000: svrngs is not letting this browser in right now. Trying again…';
    const ready = '/svrngs-session-ready';
    assert.deepEqual(did, [ready, wait, ready, wait, ready, '/?view=settings']);
  } finally {
    Object.assign(globalThis, { setTimeout: timer, fetch: asked });
    Object.defineProperty(globalThis, 'navigator', keys);
    for (const name of ['document', 'location', 'indexedDB']) delete globalThis[name];
  }
});
