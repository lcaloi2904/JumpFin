import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CompletionContext } from '@codemirror/autocomplete';
import { EditorState } from '@codemirror/state';
import type { CodeLanguage } from '../src/languages';
import { keywordCompletion } from './keyword-completion';
import { codeEditor } from './language';

function complete(language: CodeLanguage, source: string, { explicit = false, readOnly = false } = {}) {
  const pos = source.indexOf('|');
  const state = EditorState.create({
    doc: source.slice(0, pos) + source.slice(pos + 1), selection: { anchor: pos },
    extensions: [codeEditor(language), EditorState.readOnly.of(readOnly)]
  });
  return keywordCompletion(new CompletionContext(state, pos, explicit));
}

test('typing a keyword prefix in JS, TS, JSX, TSX or a Vue script offers a replacement starting at the prefix', () => {
  for (const language of ['javascript', 'typescript', 'jsx', 'tsx', 'vue'] as const) {
    const before = language === 'vue' ? '<script setup lang="ts">\n  ' : '\n  ';
    for (const prefix of ['con', 'cons']) {
      const completion = complete(language, `${before}${prefix}|${language === 'vue' ? '\n</script>' : '\nconst next = 1'}`);
      assert(completion, `${language}: ${prefix}`);
      assert.equal(completion.from, before.length, `${language}: ${prefix}`);
      assert(completion.options.some((item) => item.label === 'const' && item.type === 'keyword'), language);
      assert(!completion.options.some((item) => item.label === 'function'), language);
    }
  }
  assert(complete('vue', '<script>con|</script>')?.options.some((item) => item.label === 'const'));
});

test('TypeScript-only keywords stay out of JS and plain Vue scripts', () => {
  assert(complete('typescript', 'interf|')?.options.some((item) => item.label === 'interface'));
  assert(complete('vue', '<script setup lang="ts">interf|</script>')?.options.some((item) => item.label === 'interface'));
  assert(complete('vue', '<script type=text/typescript>interf|</script>')?.options.some((item) => item.label === 'interface'));
  assert.equal(complete('javascript', 'interf|'), null);
  assert.equal(complete('vue', '<script>interf|</script>'), null);
});

test('local keywords stay out of members, non-code tokens, Vue templates and read-only files', () => {
  for (const source of ['obj.con|', 'obj?.con|', 'obj.|', 'obj. |', 'const con|', '// con|', '/* con| */', '"con|', '`con|`']) {
    assert.equal(complete('typescript', source, { explicit: true }), null, source);
  }
  for (const source of ['<template>{{ con| }}</template>', '<template><a onclick="con|" /></template>', '<style>.con| {}</style>']) {
    assert.equal(complete('vue', source), null, source);
  }
  assert.equal(complete('tsx', '<div>con|</div>'), null);
  assert.equal(complete('tsx', '<div con|="x" />'), null);
  assert.equal(complete('typescript', 'cons|', { readOnly: true, explicit: true }), null);
  assert.equal(complete('typescript', '|'), null);
  assert(complete('typescript', '|', { explicit: true })?.options.some((item) => item.label === 'const'));
});
