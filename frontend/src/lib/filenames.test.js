import assert from 'node:assert/strict';
import { test } from 'node:test';

import { recallFilename, rememberFilename } from './filenames.js';

test('keeps a filename per submission', () => {
  const store = new Map();
  globalThis.sessionStorage = {
    setItem: (name, value) => store.set(name, value),
    getItem: (name) => store.get(name) ?? null,
  };

  rememberFilename('one', 'mine.png');

  assert.equal(recallFilename('one'), 'mine.png');
  assert.equal(recallFilename('two'), null);
});

test('falls back quietly when storage is unavailable', () => {
  delete globalThis.sessionStorage;

  assert.doesNotThrow(() => rememberFilename('one', 'mine.png'));
  assert.equal(recallFilename('one'), null);
});
