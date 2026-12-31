import { constants } from 'node:fs';
import { lstat, open, readdir, realpath, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CACHE, type Runtime } from './runtime';

export const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
const READ_FLAGS = process.platform === 'win32' ? constants.O_RDONLY : constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
const JAVA = process.platform === 'win32' ? 'java.exe' : 'java';

export function inside(root: string, file: string): boolean {
  const relative = path.relative(root, file);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

/** Reads a regular file under the given canonical roots and retains the canonical name for document matching. */
export async function readSourceDocument(file: string, roots: readonly string[], maxBytes = MAX_SOURCE_BYTES): Promise<{ path: string; text: string }> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) throw new RangeError('Invalid source byte limit');
  const limit = BigInt(maxBytes);
  const canonical = await realpath(file);
  if (!roots.some((root) => inside(root, canonical))) throw new Error('The source file is outside the allowed roots');
  const before = await lstat(canonical, { bigint: true });
  if (!before.isFile()) throw new Error('The source path is not a regular file');
  if (before.size > limit) throw new Error('The source file exceeds the byte limit');

  const handle = await open(canonical, READ_FLAGS);
  try {
    const info = await handle.stat({ bigint: true });
    if (!info.isFile() || info.dev !== before.dev || info.ino !== before.ino || await realpath(canonical) !== canonical) {
      throw new Error('The source path changed before it could be read');
    }
    if (info.size > limit) throw new Error('The source file exceeds the byte limit');

    // One extra byte detects growth without reading past the limit by more than one byte.
    const buffer = Buffer.allocUnsafe(Number(info.size) + 1);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (!bytesRead) return { path: canonical, text: buffer.toString('utf8', 0, length) };
      length += bytesRead;
    }
    if (length > maxBytes) throw new Error('The source file exceeds the byte limit');
    throw new Error('The source file grew while it was being read');
  } finally {
    await handle.close();
  }
}

/** Safe UTF-8 read. Use sourceRoots (or an already canonical workspace) to supply the allowed roots. */
export async function readSource(file: string, roots: readonly string[], maxBytes?: number): Promise<string> {
  return (await readSourceDocument(file, roots, maxBytes)).text;
}

async function directory(file: string): Promise<string | undefined> {
  try {
    const resolved = await realpath(file);
    if ((await stat(resolved)).isDirectory()) return resolved;
  } catch { /* An optional dependency directory is unavailable. */ }
}

/** Resolve a fixed directory below a canonical base, without trusting redirected cache directories. */
async function directoryAt(base: string, ...parts: string[]): Promise<string | undefined> {
  const expected = path.join(base, ...parts);
  const resolved = await directory(expected);
  if (resolved && path.relative(expected, resolved) === '') return resolved;
}

async function regularFile(file: string): Promise<boolean> {
  return lstat(file).then((info) => info.isFile(), () => false);
}

/** Workspace and installed source dependencies only; never grant the whole home or runtime cache. */
export async function sourceRoots(workspaceRoot: string, runtime?: Runtime): Promise<string[]> {
  const workspace = await realpath(workspaceRoot);
  if (!(await stat(workspace)).isDirectory()) throw new Error('The workspace is not a directory');
  const home = homedir();
  const cacheParent = path.dirname(CACHE);
  const [canonicalHome, canonicalCacheParent, cache] = await Promise.all([directory(home), directory(cacheParent), directory(CACHE)]);
  const broad = [home, canonicalHome, cacheParent, canonicalCacheParent, CACHE, cache].filter((root) => root !== undefined);
  const roots = new Set([workspace]);
  const safeRoot = (root: string) => path.dirname(root) !== root && !broad.some((base) => inside(root, base));
  const add = (root: string | undefined) => { if (root && safeRoot(root)) roots.add(root); };

  const dependencyRoot = async (configured: string | undefined, fallback: string, ...parts: string[]) => {
    const base = await directory(configured && path.isAbsolute(configured) ? configured : fallback);
    if (base) add(await directoryAt(base, ...parts));
  };
  await Promise.all([
    dependencyRoot(process.env.MAVEN_USER_HOME, path.join(home, '.m2'), 'repository'),
    dependencyRoot(process.env.GRADLE_USER_HOME, path.join(home, '.gradle'), 'caches', 'modules-2', 'files-2.1')
  ]);

  // Include hoisted modules from enclosing JS projects, but not arbitrary ancestor folders or redirected packages.
  add(await directoryAt(workspace, 'node_modules'));
  for (let parent = path.dirname(workspace); safeRoot(parent); parent = path.dirname(parent)) {
    if (await regularFile(path.join(parent, 'package.json')) || await regularFile(path.join(parent, 'pnpm-workspace.yaml'))) {
      add(await directoryAt(parent, 'node_modules'));
    }
  }

  const addJdk = async (candidate: string | undefined) => {
    if (!candidate || !path.isAbsolute(candidate)) return;
    const jdk = await directory(candidate);
    if (!jdk || !safeRoot(jdk) || roots.has(jdk)) return;
    if (!await stat(path.join(jdk, 'bin', JAVA)).then((info) => info.isFile(), () => false)) return;
    if (await regularFile(path.join(jdk, 'release')) || await regularFile(path.join(jdk, 'lib', 'modules')) ||
        await regularFile(path.join(jdk, 'jre', 'lib', 'rt.jar'))) add(jdk);
  };
  await Promise.all([addJdk(runtime?.projectJavaHome), addJdk(process.env.JAVA_HOME)]);
  if (runtime?.java) {
    const launchers = path.isAbsolute(runtime.java) ? [runtime.java] : runtime.java === 'java'
      ? (process.env.PATH ?? '').split(path.delimiter).filter((entry) => path.isAbsolute(entry)).map((entry) => path.join(entry, JAVA)) : [];
    for (const launcher of launchers) {
      const resolved = await realpath(launcher).catch(() => undefined);
      if (!resolved) continue;
      // `java` on PATH can be a forwarding binary (e.g. /usr/bin/java on macOS), not an installation root.
      await addJdk(path.dirname(path.dirname(resolved)));
      break;
    }
  }

  if (cache && ![canonicalHome ?? home, canonicalCacheParent ?? cacheParent].some((base) => inside(cache, base))) {
    const managedJdk = await directoryAt(cache, 'jdk-25');
    if (managedJdk) {
      const layouts = [''];
      for (const entry of await readdir(managedJdk, { withFileTypes: true }).catch(() => [])) {
        if (entry.isDirectory()) layouts.push(entry.name);
      }
      for (const layout of layouts) {
        await addJdk(await directoryAt(managedJdk, layout));
        await addJdk(await directoryAt(managedJdk, layout, 'Contents', 'Home'));
      }
    }
    for (const entry of await readdir(cache, { withFileTypes: true }).catch(() => [])) {
      if (entry.isDirectory() && /^web-runtime-[a-f0-9]{16}$/.test(entry.name) && await regularFile(path.join(cache, entry.name, '.ready'))) {
        add(await directoryAt(cache, entry.name, 'node_modules', 'typescript', 'lib'));
      }
    }
  }

  // Development can use the unpacked runtime next to the worker instead of the managed cache.
  const here = path.dirname(fileURLToPath(import.meta.url));
  if (!await regularFile(path.join(here, 'web-runtime.json'))) {
    const dist = await directory(path.basename(here) === 'dist' ? here : path.resolve(here, '../dist'));
    if (dist) add(await directoryAt(dist, 'web-runtime', 'node_modules', 'typescript', 'lib'));
  }
  return [...roots];
}
