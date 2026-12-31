export type Position = { line: number; character: number };
export type Range = { start: Position; end: Position };
export type Target = { uri: string; range: Range; label: string; preview?: string; symbol?: string; packageName?: string; module?: string; signature?: string; source?: 'project' | 'library' };
export type NavigationKind = 'definition' | 'implementation' | 'references' | 'typeDefinition';
type MarkedString = string | { language: string; value: string };
export type HoverResult = { contents: MarkedString | MarkedString[] | { kind: 'markdown' | 'plaintext'; value: string } };
export type CompletionQuery = { position: Position; triggerCharacter?: string };
export type CompletionSuggestion = {
  label: string;
  insertText: string;
  detail?: string;
  filterText?: string;
  kind?: number;
  range?: Range;
  additionalTextEdits?: { range: Range; newText: string }[];
};
export type SourcePreview = { text: string; firstLine: number; range: Range; path: string };
export type Viewport = { top: number; left: number };
export type LocationSnapshot = Target & { viewport?: Viewport };
/** `hostWorkspaceId` is Orca's own id (`workspace.list`), present when the workspace was found through the in-process API. */
export type Workspace = { root: string; selector: string; hostWorkspaceId?: string };
export type Progress = (message: string) => void;
export type Settings = { javaHome?: string; projectJavaHome?: string; languageServerHome?: string; extraEnv?: string };
export type DocumentContext = { uri: string; path: string; root: string; workspace: Workspace };

/** Orca stops idle workers; after a restart the worker knows no editor, and the editor reconnects when it sees this message. */
export const SESSION_LOST = 'Lost the connection to the service (it restarted); reconnecting…';

export function errorMessage(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  // execFile embeds the full command and stderr in message, even if stdout is omitted.
  if ('cmd' in error || 'stdout' in error || 'stderr' in error) {
    if ('killed' in error && error.killed) return 'The external command timed out';
    const code = 'code' in error ? error.code : undefined;
    return typeof code === 'number' || code === 'ENOENT' ? `External command failed (${code})` : 'External command failed';
  }
  return error.message;
}

// Volar encodes the drive colon and lowercases the letter. Use the host's document URI
// for navigation, outlines and calls so preview can find the current unsaved buffer.
export function documentUri(raw: string): string {
  return raw.replace(/^file:\/\/\/([a-z])(?:%3a|:)\//i, (_, drive: string) => `file:///${drive.toUpperCase()}:/`);
}

export function normalizeLocations(value: unknown): Target[] {
  if (!value) return [];
  const items = Array.isArray(value) ? value : [value];
  const unique = new Map<string, Target>();
  for (const item of items) {
    const raw = item.targetUri ?? item.uri;
    const range = item.targetSelectionRange ?? item.range ?? item.targetRange;
    if (typeof raw !== 'string' || !range?.start || !range?.end) continue;
    const uri = documentUri(raw);
    const key = `${uri}:${range.start.line}:${range.start.character}:${range.end.line}:${range.end.character}`;
    unique.set(key, { uri, range, label: decodeURIComponent(uri.split('/').pop()?.split('?')[0] ?? uri) });
  }
  return [...unique.values()];
}
