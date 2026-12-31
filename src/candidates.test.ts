import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { searchTargets, sourcePreview, targetKey, uniqueTargets } from './candidates';
import { describeTargets } from './target-source';
import type { Target } from './types';

const range = { start: { line: 2, character: 9 }, end: { line: 2, character: 13 } };
// Absolute on every platform: file URLs need a drive letter on Windows.
const root = path.resolve('/project');
const fileUri = (...parts: string[]) => pathToFileURL(path.join(root, ...parts)).href;
const candidate = (module: string, pkg: string): Target => ({ uri: fileUri(module, 'src', 'main', 'java', ...pkg.split('.'), 'UserService.java'), label: `${module}/src/main/java/${pkg.replaceAll('.', '/')}/UserService.java`, range });

test('Vue target metadata remains a valid Orca JSON response without Java package fields', async () => {
  const targets: Target[] = [{ uri: fileUri('web', 'Card.vue'), label: 'Card.vue', range }];
  await describeTargets(targets, root, async () => '<script>\nexport default {\nmethods: { load() {} }\n}\n</script>', new AbortController().signal);
  const [target] = targets;
  assert.equal(target.signature, 'methods: { load() {} }');
  assert.deepEqual(target, JSON.parse(JSON.stringify(target)), 'optional fields must be omitted instead of undefined');
  assert(!Object.hasOwn(target, 'packageName'));
});

test('same-name files in distinct packages and modules remain distinct and can be filtered independently', () => {
  const first = candidate('admin', 'com.admin');
  const second = candidate('student', 'com.student');
  const all = uniqueTargets([first, second, first]);
  assert.equal(all.length, 2);
  assert.notEqual(targetKey(first), targetKey(second));
  assert.deepEqual(searchTargets(all, 'student UserService'), [second]);
  assert.deepEqual(searchTargets(all, 'UserService'), all);
  assert.deepEqual(searchTargets(all, 'notfound'), []);
  assert.equal(searchTargets(all, 'UsrSvc').length, 2, 'abbreviated names match both files');
});

test('candidate metadata gives package, module, method signature and precise source range', async () => {
  const items = [candidate('admin', 'com.admin')];
  await describeTargets(items, root, async () => 'package com.admin;\nclass UserService {\n  String load(int id) { return "ok"; }\n}', new AbortController().signal);
  const [result] = items;
  assert.equal(result.module, 'admin');
  assert.equal(result.packageName, 'com.admin');
  assert.equal(result.symbol, 'load');
  assert(result.signature?.includes('load(int id)'));
});

test('Spring ranking uses bounded metadata and retains targets without readable source', async () => {
  const items = [candidate('unreadable', 'app'), candidate('plain', 'app'), candidate('preferred', 'app')];
  await describeTargets(items, root, async (uri) => {
    if (uri.includes('unreadable')) throw new Error('not allowed');
    return `${uri.includes('preferred') ? '@Primary' : ''}\n@Service\n   class Card {}`;
  }, new AbortController().signal, {});
  assert.deepEqual(items.map((item) => item.module), ['preferred', 'plain', 'unreadable']);
  assert.match(items[0].signature!, /@Primary/);
});

test('large reference lists keep all locations without reading every source eagerly', async () => {
  const items = Array.from({ length: 300 }, (_, id) => candidate(`module${id}`, 'com.admin'));
  const last = items.at(-1)!.uri;
  let reads = 0;
  await describeTargets(items, root, async () => { reads++; return '\n\n  String load() {}'; }, new AbortController().signal);
  assert.equal(items.length, 300);
  assert.equal(items.at(-1)!.uri, last);
  assert.equal(items[0].symbol, 'load');
  assert.equal(items.at(-1)!.signature, '');
  assert(reads < items.length);
  await assert.rejects(describeTargets(items, root, async () => '', AbortSignal.abort()), /cancelled/);
});

test('preview crops code without losing original line numbers or target coordinates', () => {
  const text = Array.from({ length: 100 }, (_, index) => `line ${index}`).join('\n');
  const point = { start: { line: 50, character: 2 }, end: { line: 50, character: 5 } };
  const preview = sourcePreview(text, point, 'UserService.java');
  assert.equal(preview.firstLine + preview.range.start.line, 50);
  assert.equal(preview.text.split('\n')[preview.range.start.line], 'line 50');
  assert.equal(preview.range.start.character, 2);
});
