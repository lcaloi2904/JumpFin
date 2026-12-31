import type { Completion, CompletionContext, CompletionResult } from '@codemirror/autocomplete';
import { language, syntaxTree } from '@codemirror/language';
import type { EditorState } from '@codemirror/state';
import type { SyntaxNode } from '@lezer/common';

export const completionWord = /[$\p{ID_Continue}]+$/u;

const keywords = ('async await break case catch class const continue debugger default delete do else export extends false finally for '
  + 'from function if import in instanceof let new null of return static super switch this throw true try typeof var void while with yield')
  .split(' ').map((label): Completion => ({ label, type: 'keyword' }));
const typescriptKeywords = keywords.concat(
  'abstract any as asserts boolean declare enum implements infer interface is keyof module namespace never number override private protected public readonly satisfies string symbol type undefined unique unknown'.split(' ')
    .map((label): Completion => ({ label, type: 'keyword' }))
);
const nonCodeTokens: Record<string, true> = {
  '.': true, '?.': true, LineComment: true, BlockComment: true, String: true, TemplateString: true, RegExp: true,
  JSXText: true, JSXIdentifier: true, JSXAttributeValue: true, VariableDefinition: true, TypeDefinition: true,
  PropertyName: true, PropertyDefinition: true, PrivatePropertyName: true
};

function isTypescript(state: EditorState, script: SyntaxNode): boolean {
  if (!script.parent) return state.facet(language)?.name === 'typescript';
  // CodeMirror's JS and TS parsers share a language-data facet, including when mounted in HTML.
  const tag = script.parent.getChild('OpenTag');
  for (let attr = tag?.getChild('Attribute'); attr?.name === 'Attribute'; attr = attr.nextSibling) {
    const name = attr.getChild('AttributeName');
    const value = attr.getChild('AttributeValue') ?? attr.getChild('UnquotedAttributeValue');
    if (!name || !value) continue;
    const key = state.doc.sliceString(name.from, name.to).toLowerCase();
    const text = state.doc.sliceString(value.from, value.to).replace(/^['"]|['"]$/g, '');
    if ((key === 'lang' && text === 'ts') || (key === 'type' && (text === 'text/typescript' || text === 'text/typescript-jsx'))) return true;
  }
  return false;
}

export function keywordCompletion(context: CompletionContext): CompletionResult | null {
  const { state, pos, explicit } = context;
  if (state.readOnly || state.selection.ranges.length !== 1 || !state.selection.main.empty) return null;
  const prefix = context.matchBefore(completionWord);
  if (!prefix && (!explicit || context.matchBefore(/\.\s*$/))) return null;

  let node = syntaxTree(state).resolveInner(pos, -1);
  if (Object.hasOwn(nonCodeTokens, node.name)) return null;
  while (!node.type.isTop && node.parent) node = node.parent;
  // A Vue script mounts a Script under its HTML Element. Template expressions and inline handlers are not scripts.
  if (node.name !== 'Script' || (node.parent && node.parent.name !== 'Element')) return null;
  const all = isTypescript(state, node) ? typescriptKeywords : keywords;
  const options = prefix ? all.filter((keyword) => keyword.label.startsWith(prefix.text)) : all;
  return options.length ? { from: prefix?.from ?? pos, options } : null;
}
