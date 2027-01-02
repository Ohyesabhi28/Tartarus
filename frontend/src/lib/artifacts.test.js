import assert from 'node:assert/strict';
import { test } from 'node:test';

import { downloadArtifact } from './artifacts.js';

const tooMany = () => new Response('{}', { status: 429, headers: { 'Retry-After': '30' } });

test('saves a downloaded file under its own name', async () => {
  const saved = [];
  const requested = [];

  await downloadArtifact('abc', 'carving/hidden file#1.txt', {
    fetchFn: async (url) => {
      requested.push(url);
      return new Response('payload');
    },
    save: (blob, name) => saved.push([blob, name]),
  });

  assert.deepEqual(requested, ['/api/submissions/abc/files/carving/hidden%20file%231.txt']);
  assert.equal(saved[0][1], 'hidden file#1.txt');
  assert.equal(await saved[0][0].text(), 'payload');
});

test('reports a 429 with its cooldown and succeeds on retry', async () => {
  const responses = [tooMany(), new Response('payload')];
  const saved = [];
  const options = { fetchFn: async () => responses.shift(), save: (blob) => saved.push(blob) };
  const before = Date.now();

  await assert.rejects(downloadArtifact('abc', 'a.bin', options), (error) => {
    assert.equal(error.rateLimit.scope, 'reads');
    assert.ok(error.rateLimit.until >= before + 30_000);
    return true;
  });
  assert.equal(saved.length, 0);

  await downloadArtifact('abc', 'a.bin', options);
  assert.equal(saved.length, 1);
});

test('explains a missing or expired file and saves nothing', async () => {
  for (const [status, message] of [[404, /no longer available/], [410, /expired/], [500, /HTTP 500/]]) {
    await assert.rejects(
      downloadArtifact('abc', 'a.bin', {
        fetchFn: async () => new Response('', { status }),
        save: () => assert.fail('nothing should be saved'),
      }),
      message,
    );
  }
});
