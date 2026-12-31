import { test } from 'node:test';
import assert from 'node:assert/strict';
import { errorMessage, normalizeLocations, SESSION_LOST } from './types';

test('process failures omit command, path and both output streams without breaking reconnect', () => {
  const failure = Object.assign(new Error('Command failed: private-path\nprivate-output'), { code: 7, stdout: 'private-output', stderr: 'private-error' });
  assert.equal(errorMessage(failure), 'External command failed (7)');
  assert.equal(errorMessage(new Error(SESSION_LOST)), SESSION_LOST);
});
test('Volar drive encoding resolves to the same document without decoding the rest of the path', () => {
  const range = { start: { line: 1, character: 0 }, end: { line: 1, character: 3 } };
  const uri = 'file:///C:/project/a%23b.ts';
  const targets = normalizeLocations([{ uri: 'file:///c%3A/project/a%23b.ts', range }, { targetUri: uri, targetRange: range }]);
  assert.deepEqual(targets.map((target) => target.uri), [uri]);
});

test('both LSP location response shapes preserve symbol range and eliminate duplicate destinations', () => {
  const range = { start: { line: 3, character: 8 }, end: { line: 3, character: 12 } };
  const uri = 'file:///project/Thing.java';
  const locations = normalizeLocations([{ uri, range }, { targetUri: uri, targetRange: { start: { line: 1, character: 0 }, end: { line: 5, character: 0 } }, targetSelectionRange: range }]);
  assert.equal(locations.length, 1);
  assert.deepEqual(locations[0].range, range);
  assert.deepEqual(normalizeLocations(null), []);
});
