import { existsSync } from 'node:fs';
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, withProfile } from './runtime';
import { isLibrarySource, LIBRARY_FOLDER } from './library-source';
import { inside, MAX_SOURCE_BYTES, readSourceDocument } from './source-access';
import type { DocumentContext, Workspace } from './types';
import { languageForPath, sourceExtensions } from './languages';

export { inside };

function bundled(...parts: string[]): string | undefined {
  const marker = '.app/Contents/';
  const at = process.execPath.indexOf(marker);
  if (at < 0) return;
  const file = path.join(process.execPath.slice(0, at + marker.length), 'Resources', ...parts);
  return existsSync(file) ? file : undefined;
}
/**
 * Orca's own `resources` folder: the CLI lives in `bin/` and ripgrep in `ripgrep/<platform>-<arch>/`.
 * The worker runs inside Orca's executable (cwd = its install folder), so a bare `orca` would resolve to the
 * app itself on Windows. Use absolute paths: first beside the running executable, then from the CLI on PATH.
 */
function orcaResources(): string | undefined {
  const cli = process.platform === 'win32' ? 'orca.exe' : 'orca';
  const beside = path.join(path.dirname(process.execPath), 'resources');
  if (existsSync(path.join(beside, 'bin', cli))) return beside;
  for (const directory of (process.env.PATH ?? '').split(path.delimiter).filter(Boolean)) {
    if (path.basename(directory).toLowerCase() === 'bin' && existsSync(path.join(directory, cli))) return path.resolve(directory, '..');
  }
}
/** Environment for the Orca CLI: the worker's own, completed with the profile folders the CLI requires. */
export const CLI_ENV = withProfile(process.env);
const RESOURCES = orcaResources();
const EXE = process.platform === 'win32' ? '.exe' : '';
export const CLI = bundled('bin', 'orca') ?? (RESOURCES ? path.join(RESOURCES, 'bin', `orca${EXE}`) : 'orca');
const RG = bundled('ripgrep', `${process.platform}-${process.arch}`, 'rg') ?? ((): string => {
  const file = RESOURCES && path.join(RESOURCES, 'ripgrep', `${process.platform}-${process.arch}`, `rg${EXE}`);
  return file && existsSync(file) ? file : 'rg';
})();

export async function activeWorkspace(): Promise<Workspace> {
  const { stdout } = await run(CLI, ['worktree', 'ps', '--limit', '10000', '--json'], { timeout: 12_000, maxBuffer: 16 * 1024 * 1024, env: CLI_ENV });
  const response = JSON.parse(stdout);
  if (!response.ok) throw new Error(response.error?.message ?? 'Could not read the Orca workspace');
  const active = response.result.worktrees.filter((row: { isActive: boolean }) => row.isActive);
  if (active.length !== 1) throw new Error('First select the workspace of the current project in Orca');
  const row = active[0];
  if ((row.hostId && row.hostId !== 'local') || row.address?.environment !== 'local') throw new Error('Code navigation only works with local workspaces');
  if (!row.address?.worktree) throw new Error('The current workspace address is unavailable');
  return { root: await realpath(row.path), selector: row.address.worktree };
}

export function sourceIdentity(text: string): { packageName: string; names: string[] } {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
  const packageName = clean.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1] ?? '';
  const names = [...clean.matchAll(/^\s*(?:(?:public|abstract|final|sealed|non-sealed|static|strictfp)\s+)*(?:class|interface|enum|record|@interface)\s+([\w$]+)/gm)].map((match) => match[1]);
  return { packageName, names };
}

export async function javaFiles(root: string): Promise<string[]> {
  return sourceFiles(root, ['java']);
}

const SOURCE_EXCLUSIONS = '!**/{.git,node_modules,.gradle,.idea,target,build,dist,.nuxt,.next,coverage}/**';

export async function sourceFiles(root: string, extensions = sourceExtensions): Promise<string[]> {
  return listSourcePaths(['--files', ...extensions.flatMap((extension) => ['-g', `*.${extension}`])], root);
}

/** List matching project sources without scanning oversized files or materialized library copies. */
export async function grepFiles(root: string, pattern: string, extension: string, signal?: AbortSignal): Promise<string[]> {
  return listSourcePaths(['--files-with-matches', '--max-filesize', String(MAX_SOURCE_BYTES), '-g', `*.${extension}`, '--iglob', `!**/${LIBRARY_FOLDER}/**`, '-e', pattern], root, signal);
}

async function listSourcePaths(args: string[], root: string, signal?: AbortSignal): Promise<string[]> {
  const { stdout } = await run(RG, ['--no-config', '--null', '--hidden', ...args, '-g', SOURCE_EXCLUSIONS, '--', root], { signal, timeout: 15_000, maxBuffer: 16 * 1024 * 1024 }).catch((error) => {
    if (error.code === 1) return { stdout: '' };
    throw error;
  });
  return stdout.split('\0').filter(Boolean);
}

export async function matchDocument(root: string, text: string, exactOnly = false): Promise<string[]> {
  const identity = sourceIdentity(text);
  const java = /^\s*(?:package\s+[\w.]+\s*;|import\s+(?:static\s+)?[\w.*]+\s*;|public\s+(?:(?:abstract|final|sealed)\s+)*(?:class|interface|enum|record)\s)/m.test(text);
  const canonicalRoot = await realpath(root);
  const roots = [canonicalRoot];
  const files = await sourceFiles(canonicalRoot);
  if (files.length > 50_000) throw new Error('The workspace has too many source files; open a specific project and try again');
  const named = java && identity.names.length ? files.filter((file) => file.endsWith('.java') && identity.names.includes(path.basename(file, '.java'))) : files;
  const candidates = named.length ? named : files;
  const exact: string[] = [];
  const semantic: string[] = [];
  const similar: { path: string; score: number }[] = [];
  const wanted = text.replace(/\r\n/g, '\n');
  const lines = !exactOnly && text.length > 80 ? new Set(wanted.split('\n').map((line) => line.trim()).filter(Boolean)) : undefined;
  // Sequential, bounded reads keep big monorepos from exhausting file descriptors.
  for (const file of candidates) {
    const candidate = await readSourceDocument(file, roots).catch(() => undefined);
    if (!candidate) continue;
    const { path: canonical, text: source } = candidate;
    if (source.replace(/\r\n/g, '\n') === wanted) exact.push(canonical);
    else if (exactOnly || isLibrarySource(canonical)) continue; // copies of library classes only match themselves
    else if (java && identity.names.length && canonical.endsWith('.java')) {
      const other = sourceIdentity(source);
      if (other.packageName === identity.packageName && other.names.some((name) => identity.names.includes(name))) semantic.push(canonical);
    } else if (lines) {
      const otherLines = new Set(source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
      const common = [...lines].filter((line) => otherLines.has(line)).length;
      const score = common / Math.max(lines.size, otherLines.size, 1);
      if (score >= .8 && Math.min(text.length, source.length) / Math.max(text.length, source.length) > .7) similar.push({ path: canonical, score });
    }
  }
  const best = Math.max(...similar.map((item) => item.score));
  return [...new Set(exactOnly ? exact : exact.length ? exact : semantic.length ? semantic : similar.filter((item) => item.score >= best - .02).map((item) => item.path))].sort();
}

export async function projectRoot(file: string, workspaceRoot: string): Promise<string> {
  let current = path.dirname(file);
  let result: string | undefined;
  while (inside(workspaceRoot, current)) {
    if (languageForPath(file) !== 'java' && ['tsconfig.json', 'jsconfig.json', 'package.json'].some((name) => existsSync(path.join(current, name)))) return current;
    const buildFile = ['pom.xml', 'build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts'].find((name) => existsSync(path.join(current, name)));
    if (buildFile) result = current;
    if (current === workspaceRoot) break;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return result ?? workspaceRoot;
}

export async function documentContext(file: string, workspace: Workspace): Promise<DocumentContext> {
  const canonical = await realpath(file);
  if (!inside(workspace.root, canonical) || !sourceExtensions.includes(path.extname(canonical).slice(1))) throw new Error('Choose a Java, Vue or JS/TS file inside the current workspace');
  return { uri: pathToFileURL(canonical).href, path: canonical, root: await projectRoot(canonical, workspace.root), workspace };
}
