import assert from 'node:assert/strict';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { WebLanguageServer } from '../src/web-language-server';
import type { CompletionQuery } from '../src/types';

const root = await mkdtemp(path.join(tmpdir(), 'orcaj-completion-'));
const server = new WebLanguageServer(root, console.log, console.error);
const at = (text: string, before: string, triggerCharacter?: string): CompletionQuery => {
  const lines = text.slice(0, text.indexOf(before) + before.length).split('\n');
  return { position: { line: lines.length - 1, character: lines.at(-1)!.length }, triggerCharacter };
};

try {
  const ts = 'const profile = { displayName: "Ada", refetch() {} };\nprofile;\n';
  const js = 'const message = { subjectLine: "Hello" };\nmessage;\n';
  const vue = '<script setup lang="ts">\nconst account = { accountLabel: "Primary" };\n</script>\n<template>{{ account }}</template>\n';
  await symlink(path.resolve('node_modules'), path.join(root, 'node_modules'), 'junction');
  await writeFile(path.join(root, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2020', module: 'ESNext', moduleResolution: 'Bundler', strict: true, allowJs: true, checkJs: true }, include: ['*.ts', '*.js', '*.vue'] }));
  for (const [name, text, expression, label] of [
    ['profile.ts', ts, 'profile', 'displayName'],
    ['message.js', js, 'message', 'subjectLine'],
    ['Account.vue', vue, 'account', 'accountLabel']
  ]) {
    const file = path.join(root, name);
    const uri = pathToFileURL(file).href;
    const last = text.lastIndexOf(expression);
    const member = `${expression}.`;
    const unsaved = text.slice(0, last) + member + text.slice(last + expression.length);
    await writeFile(file, text);
    if (name === 'profile.ts') assert.deepEqual(await server.complete(uri, unsaved, at(unsaved, member, '.')), [], 'completion does not launch a cold server');
    await server.sync(uri, text);
    const query = at(unsaved, member, '.');
    const items = await server.complete(uri, unsaved, query, AbortSignal.timeout(7000));
    const suggestion = items.find((item) => item.label === label);
    assert(suggestion, `${name} suggests ${label} from its unsaved member access`);
    const line = unsaved.split('\n')[query.position.line];
    const start = suggestion.range?.start.character ?? query.position.character;
    const end = suggestion.range?.end.character ?? query.position.character;
    assert.equal(line.slice(0, start) + suggestion.insertText + line.slice(end), line.replace(member, member + label), `${name} inserts the member without duplicating the dot`);
  }
  const uri = pathToFileURL(path.join(root, 'profile.ts')).href;
  const prefixText = `${ts}\ncons\n`;
  const prefixItems = await server.complete(uri, prefixText, at(prefixText, '\ncons'), AbortSignal.timeout(7000));
  assert(prefixItems.some((item) => item.label === 'console'), 'TypeScript suggests console after a typed cons prefix');
  const typed = ts.replace('displayName', 'displayTitle').replace('profile;', 'profile.displayT;');
  const query = at(typed, 'profile.displayT');
  const items = await server.complete(uri, typed, query, AbortSignal.timeout(7000));
  assert(items.some((item) => item.label === 'displayTitle'), 'explicit completion sees renamed member in the latest unsaved buffer');
  assert(!items.some((item) => item.label === 'displayName'), 'explicit completion never suggests the previous buffer member');
  assert.deepEqual(await server.complete(uri, typed, query, AbortSignal.abort()), [], 'cancelled completion returns no candidates');
  console.log('PASS: real TypeScript, JavaScript and Vue template completion, typed prefixes, unsaved edits, explicit invocation and cancellation');
} finally {
  server.dispose();
  await rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
}
