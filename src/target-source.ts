import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Target } from './types';
import { MAX_SOURCE_BYTES } from './source-access';
import { rankBean } from './beans';

export function moduleOf(workspaceRoot: string, relative: string): string {
  const segments = relative.split(path.sep);
  const sourceIndex = segments.indexOf('src');
  return sourceIndex > 0 ? segments.slice(0, sourceIndex).join('/') : path.basename(workspaceRoot);
}

// Enrich matches one file at a time. Beyond the budget the picker still offers every location and lazy preview.
export async function describeTargets(targets: Target[], workspaceRoot: string, load: (uri: string, limit: number) => Promise<string>, signal: AbortSignal, injection?: { name?: string }): Promise<void> {
  const ranks = injection && new Map<Target, number>();
  const files = new Map<string, number[]>();
  for (const [index, target] of targets.entries()) {
    if (target.uri.startsWith('file:')) {
      const matches = files.get(target.uri);
      if (matches) matches.push(index);
      else files.set(target.uri, [index]);
    } else targets[index] = describeVirtualTarget(target);
  }
  let remaining = 32 * 1024 * 1024;
  let reads = 0;
  for (const [uri, matches] of files) {
    if (signal.aborted) throw new Error('Request cancelled');
    const text = remaining > 0 && reads++ < 256 ? await load(uri, Math.min(remaining, MAX_SOURCE_BYTES)).catch(() => '') : '';
    remaining -= Buffer.byteLength(text);
    const lines = text.split(/\r?\n/);
    const packageName = text.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
    for (const index of matches) {
      const target = describeTarget(targets[index], lines, packageName, workspaceRoot);
      targets[index] = target;
      if (ranks && text) {
        const { rank, badges } = rankBean(lines, target.range, target.symbol, fileURLToPath(uri), injection?.name);
        ranks.set(target, rank);
        if (badges.length) target.signature = `${badges.join(' · ')} — ${target.signature}`;
      }
    }
  }
  if (ranks) targets.sort((a, b) => (ranks.get(a) ?? 20) - (ranks.get(b) ?? 20));
}

function describeTarget(target: Target, lines: string[], packageName: string | undefined, workspaceRoot: string): Target {
  const line = lines[target.range.start.line] ?? '';
  const symbol = target.range.start.line === target.range.end.line ? line.slice(target.range.start.character, target.range.end.character) : undefined;
  const file = target.uri.startsWith('file:') ? fileURLToPath(target.uri) : undefined;
  const relative = file ? path.relative(workspaceRoot, file) : target.label;
  const projectSource = !!file && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
  const module = projectSource ? moduleOf(workspaceRoot, relative) : 'Dependencias';
  // A call site contains the callee, but its label must name the caller returned by the server.
  const symbolName = target.symbol || symbol?.trim();
  const signature = line.trim().slice(0, 1000);
  return { ...target, label: projectSource ? relative : target.label, ...(symbolName ? { symbol: symbolName } : {}), ...(packageName ? { packageName } : {}), module, source: projectSource ? 'project' : 'library', signature, preview: signature };
}

export function describeVirtualTarget(target: Target): Target {
  try {
    const segments = new URL(target.uri).pathname.split('/').filter(Boolean).map(decodeURIComponent);
    const name = segments.at(-1) ?? target.label;
    return { ...target, symbol: name.replace(/\.class$/, ''), packageName: segments.slice(1, -1).join('.'), module: segments[0] ?? 'Dependencias', source: 'library' };
  } catch { return { ...target, source: 'library', module: 'Dependencias' }; }
}
