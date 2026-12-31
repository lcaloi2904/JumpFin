import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, symlink, truncate, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createEndpointSearch } from './endpoint-search';
import { MAX_SOURCE_BYTES } from './source-access';

const controller = (mapping: string) => `class Controller {\n  @GetMapping(${mapping})\n  void endpoint() {}\n}\n`;

test('endpoint search ranks every match but returns only the best 100, and refreshes changed files', async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'endpoint-search-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const module = path.join(root, 'orders', 'src');
  await mkdir(module, { recursive: true });
  const file = path.join(module, 'Controller.java');
  const paths = [...Array.from({ length: 110 }, (_, index) => `"/long/needle${index}"`), '"/needle"'];
  await writeFile(file, controller(`{${paths.join(',')}}`));

  const search = createEndpointSearch();
  const signal = new AbortController().signal;
  const result = await search(root, 'needle Controller#endpoint', signal);
  assert.equal(result.total, 111);
  assert.equal(result.targets.length, 100);
  assert.deepEqual(result.targets[0], {
    uri: pathToFileURL(file).href,
    range: { start: { line: 2, character: 7 }, end: { line: 2, character: 15 } },
    label: path.relative(root, file),
    symbol: 'GET /needle',
    signature: 'Controller#endpoint',
    module: 'orders',
    source: 'project'
  });
  assert.deepEqual(result.targets.slice(1, 3).map((target) => target.symbol), ['GET /long/needle0', 'GET /long/needle1']);
  assert.deepEqual(await search(root, 'needle Controller#endpoint', signal), result);

  await writeFile(file, controller('"/new"'));
  const refreshed = await search(root, '', signal);
  assert.equal(refreshed.total, 1);
  assert.equal(refreshed.targets[0].symbol, 'GET /new');
});

test('endpoint search ignores oversized files, materialized libraries, and links out of the workspace', async (t) => {
  const parent = await realpath(await mkdtemp(path.join(tmpdir(), 'endpoint-roots-')));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const root = path.join(parent, 'project');
  const library = path.join(root, 'nested', '.orcaj', 'sources');
  const outside = path.join(parent, 'outside');
  await mkdir(library, { recursive: true });
  await mkdir(outside);
  await writeFile(path.join(library, 'Controller.java'), controller('"/library"'));
  await writeFile(path.join(outside, 'Controller.java'), controller('"/outside"'));
  await symlink(outside, path.join(root, 'linked'), 'junction');
  const oversized = path.join(root, 'Oversized.java');
  await writeFile(oversized, controller('"/oversized"'));
  await truncate(oversized, MAX_SOURCE_BYTES + 1);
  await writeFile(path.join(root, 'Controller.java'), controller('"/workspace"'));

  const result = await createEndpointSearch()(root, '', new AbortController().signal);
  assert.equal(result.total, 1);
  assert.equal(result.targets[0].symbol, 'GET /workspace');
});

test('endpoint search preserves filenames with newlines', { skip: process.platform === 'win32' }, async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'endpoint-path-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = path.join(root, 'First\nSecond.java');
  await writeFile(file, controller('"/hello"'));
  const result = await createEndpointSearch()(root, '/hello', new AbortController().signal);
  assert.equal(result.total, 1);
  assert.equal(result.targets[0].uri, pathToFileURL(file).href);
});

test('an already-aborted endpoint search stops before inspecting the workspace', async () => {
  const reason = new Error('cancelled');
  await assert.rejects(createEndpointSearch()('', '', AbortSignal.abort(reason)), (error: unknown) => error === reason);
});
