import { autocompletion, pickedCompletion, type Completion } from '@codemirror/autocomplete';
import type { Text } from '@codemirror/state';
import type { CompletionQuery, CompletionSuggestion, Position } from '../src/types';
import { completionWord, keywordCompletion } from './keyword-completion';

const kinds: Record<number, string> = { 2: 'method', 3: 'function', 4: 'function', 5: 'property', 6: 'variable', 7: 'class', 8: 'interface', 9: 'namespace', 10: 'property', 13: 'enum', 14: 'keyword', 21: 'constant', 25: 'type' };

function offset(doc: Text, { line, character }: Position): number | undefined {
  if (!Number.isInteger(line) || line < 0 || line >= doc.lines || !Number.isInteger(character) || character < 0) return undefined;
  const row = doc.line(line + 1);
  return character <= row.length ? row.from + character : undefined;
}

export function symbolCompletion(lookup: (query: CompletionQuery, signal: AbortSignal) => Promise<CompletionSuggestion[]>) {
  // Keep local and semantic sources separate so a slow server cannot hold up the keyword list.
  return autocompletion({ override: [keywordCompletion, async (context) => {
    const { state, pos } = context;
    if (state.readOnly || state.selection.ranges.length !== 1 || !state.selection.main.empty) return null;
    const { doc } = state;
    const prefix = context.matchBefore(completionWord);
    const previous = doc.sliceString(Math.max(0, pos - 1), pos);
    const triggerCharacter = !context.explicit && /[.<:@]/.test(previous) ? previous : undefined;
    if (!prefix && !triggerCharacter && !context.explicit) return null;
    const line = doc.lineAt(pos);
    const controller = new AbortController();
    context.addEventListener('abort', () => controller.abort(), { onDocChange: true });
    let items: CompletionSuggestion[];
    try {
      items = await lookup({ position: { line: line.number - 1, character: pos - line.from }, triggerCharacter }, controller.signal);
    } catch {
      // Completion is optional when the language service is unavailable or cancelled.
      return null;
    }
    if (context.aborted || !items.length) return null;
    const from = prefix?.from ?? pos;
    const options: Completion[] = [];
    const local = keywordCompletion(context);
    for (const item of items) {
      if (item.kind === 14 && item.insertText === item.label && !item.additionalTextEdits?.length
        && (!item.filterText || item.filterText === item.label)
        && local?.options.some((keyword) => keyword.label === item.label)) continue;
      const start = item.range ? offset(doc, item.range.start) : from;
      const end = item.range ? offset(doc, item.range.end) : pos;
      if (start === undefined || end === undefined || start > pos || end < pos) continue;
      const edits = [{ from: start, to: end, insert: item.insertText }];
      for (const edit of item.additionalTextEdits ?? []) {
        const from = offset(doc, edit.range.start);
        const to = offset(doc, edit.range.end);
        if (from === undefined || to === undefined || from > to) break;
        edits.push({ from, to, insert: edit.newText });
      }
      if (edits.length !== 1 + (item.additionalTextEdits?.length ?? 0)) continue;
      edits.sort((a, b) => a.from - b.from || a.to - b.to);
      if (edits.some((edit, index) => index > 0 && edits[index - 1].to > edit.from)) continue;
      // Volar can include the existing dot or directive prefix in both the edit and filter text.
      const leading = start < from ? doc.sliceString(start, from) : '';
      const label = item.filterText?.startsWith(leading) ? item.filterText.slice(leading.length) : item.filterText ?? item.label;
      options.push({
        label,
        displayLabel: item.label,
        detail: item.detail,
        type: item.kind === undefined ? undefined : kinds[item.kind],
        apply(view, completion) {
          if (view.state.doc !== doc || view.state.readOnly || view.state.selection.main.head !== pos) return;
          const changes = view.state.changes(edits);
          view.dispatch({ changes, selection: { anchor: changes.mapPos(end, 1) }, annotations: pickedCompletion.of(completion), userEvent: 'input.complete' });
        }
      });
    }
    return options.length ? { from, options } : null;
  }] });
}
