import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateManifest, writeVerifiedTarball } from './web-runtime';

const sri = (data: Uint8Array) => `sha512-${createHash('sha512').update(data).digest('base64')}`;
const entry = (path: string, url = 'https://registry.npmjs.org/x/-/x-1.0.0.tgz', integrity = 'sha512-abc=') => ({ path, name: 'x', version: '1.0.0', url, integrity });

async function scratchArchive(t: TestContext): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), 'orcaj-web-runtime-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return path.join(directory, 'package.tgz');
}

test('a package exactly at the size limit is written only with its lockfile SHA-512', async (t) => {
  const archive = await scratchArchive(t);
  const data = new TextEncoder().encode('tarball bytes');
  const pkg = entry('x', undefined, sri(data));
  const options = { maxBytes: data.byteLength };
  const invalid = [[pkg, new TextEncoder().encode('tampered')], [{ ...pkg, integrity: 'sha1-abc' }, data]] as const;
  for (const [metadata, bytes] of invalid) {
    await assert.rejects(writeVerifiedTarball(metadata, new Response(bytes), archive, options), /Checksum mismatch/);
    await assert.rejects(stat(archive), { code: 'ENOENT' });
  }
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(data.subarray(0, 4));
      controller.enqueue(data.subarray(4));
      controller.close();
    },
  });
  await writeVerifiedTarball(pkg, new Response(body), archive, options);
  assert.deepEqual(new Uint8Array(await readFile(archive)), data);
});

test('an oversized declared length is rejected before consuming the response body', async (t) => {
  const archive = await scratchArchive(t);
  let pulls = 0;
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) { pulls++; controller.close(); },
    cancel() { cancelled = true; },
  }, { highWaterMark: 0 });
  const response = new Response(body, { headers: { 'content-length': '6' } });

  await assert.rejects(writeVerifiedTarball(entry('x'), response, archive, { maxBytes: 5 }), /Package too large/);
  assert.equal(pulls, 0);
  assert.equal(cancelled, true);
  await assert.rejects(stat(archive), { code: 'ENOENT' });
});

test('chunked responses are capped even with missing or understated lengths', async (t) => {
  const archive = await scratchArchive(t);
  const chunk = new Uint8Array([1, 2, 3]);
  for (const headers of [undefined, { 'content-length': '3' }]) {
    let pulls = 0;
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (++pulls <= 2) controller.enqueue(chunk);
        else controller.close();
      },
      cancel() { cancelled = true; },
    }, { highWaterMark: 0 });
    const response = new Response(body, { headers });

    await assert.rejects(writeVerifiedTarball(entry('x'), response, archive, { maxBytes: 5 }), /Package too large/);
    assert.equal(pulls, 2, 'the stream must stop at the chunk that crosses the limit');
    assert.equal(cancelled, true);
    await assert.rejects(stat(archive), { code: 'ENOENT' });
  }
});

test('an aborted download cancels the body and removes the scratch archive', async (t) => {
  const archive = await scratchArchive(t);
  const abort = new AbortController();
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    pull() { abort.abort(); },
    cancel() { cancelled = true; },
  }, { highWaterMark: 0 });

  await assert.rejects(writeVerifiedTarball(entry('x'), new Response(body), archive, { signal: abort.signal }), { name: 'AbortError' });
  assert.equal(cancelled, true);
  await assert.rejects(stat(archive), { code: 'ENOENT' });
});

test('the manifest can only place packages below node_modules and only from the npm registry', () => {
  validateManifest({ packages: [entry('typescript'), entry('@vue/language-core'), entry('a/node_modules/b')], bundled: ['@emmetio/css-parser'] });
  for (const bad of [
    '../evil', 'a/../../evil', '/abs', 'C:/x', 'C:x', 'a/C:x', 'a//b', './a', 'a/', '',
    'a\\b', 'a/..\\b', '\\foo', '\\\\server\\share', 'a/file:stream', 'a/\0b',
    'a/.. /b', 'a/x.', 'a/x ', 'a/CON', 'a/nul .txt', 'a/lpt².js', 'a/file?name',
  ]) {
    assert.throws(() => validateManifest({ packages: [entry(bad)], bundled: [] }), /Invalid/, bad);
    assert.throws(() => validateManifest({ packages: [], bundled: [bad] }), /Invalid/, bad);
  }
  assert.throws(() => validateManifest({ packages: [entry('x', 'https://evil.example/x.tgz')], bundled: [] }), /Invalid/);
  assert.throws(() => validateManifest({ packages: [entry('x', 'http://registry.npmjs.org/x.tgz')], bundled: [] }), /Invalid/);
  assert.throws(() => validateManifest({ packages: [entry('x', undefined, 'sha1-abc')], bundled: [] }), /Invalid/);
  assert.throws(() => validateManifest({ packages: [{ ...entry('x'), path: null }], bundled: [] }), /Invalid/);
  assert.throws(() => validateManifest({ packages: [], bundled: [42] }), /Invalid/);
});
