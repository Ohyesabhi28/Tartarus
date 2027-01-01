import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { splitByFlags } from './highlight.js';

const hits = (parts) => parts.filter((p) => p.hit).map((p) => p.text);

describe('splitByFlags', () => {
  it('highlights in text order, whatever order the flags arrive in', () => {
    const parts = splitByFlags('a CTF{first} b CTF{second}', ['CTF{second}', 'CTF{first}']);
    assert.deepEqual(hits(parts), ['CTF{first}', 'CTF{second}']);
    assert.equal(parts.map((p) => p.text).join(''), 'a CTF{first} b CTF{second}');
  });

  it('handles very many matches on one line', () => {
    assert.equal(hits(splitByFlags('x{1}'.repeat(50000), ['x{1}'])).length, 50000);
  });

  it('leaves a line without flags untouched', () => {
    assert.deepEqual(splitByFlags('plain', ['', 'CTF{no}']), [{ text: 'plain', hit: false }]);
  });
});
