import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, open, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CACHE, run, systemTar } from './runtime';
import type { Progress } from './types';

/**
 * The Vue/TypeScript server is about 1,430 files. Shipping them loose made Orca's integrity check (it re-hashes every
 * plugin file when it opens one of its editor tabs, cached 10 s) cost 2-3 s per tab, and Orca's directory refuses
 * archives. So the release carries `web-runtime.json`, written by the build from package-lock.json: each package's npm
 * tarball URL and SHA-512. On first use every tarball is downloaded, checked against that hash before it is unpacked,
 * and laid out in the cache exactly as node_modules was at build time.
 */
export type WebRuntimePackage = { path: string; name: string; version: string; url: string; integrity: string };
export type WebRuntimeManifest = { packages: WebRuntimePackage[]; bundled: string[] };

const MAX_TARBALL = 100 * 1024 * 1024;
const PARALLEL = 6;

function isPortablePath(relative: unknown): relative is string {
  // The build uses "/" on every OS. Reject Win32 aliases and special names even on POSIX.
  return typeof relative === 'string' && !/[\\:\x00-\x1f<>"|?*]/.test(relative) && relative.split('/').every((part) =>
    part.length > 0 && !/[. ]$/.test(part) && !/^(?:con|prn|aux|nul|conin\$|conout\$|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i.test(part));
}

/** Every path stays below node_modules and every URL is an npm registry tarball; anything else means a corrupted manifest. */
export function validateManifest(manifest: unknown): asserts manifest is WebRuntimeManifest {
  if (typeof manifest !== 'object' || manifest === null ||
      !('packages' in manifest) || !Array.isArray(manifest.packages) ||
      !('bundled' in manifest) || !Array.isArray(manifest.bundled)) {
    throw new Error('Invalid web runtime manifest');
  }
  const packages: readonly unknown[] = manifest.packages;
  for (const entry of packages) {
    if (typeof entry !== 'object' || entry === null || !('path' in entry)) throw new Error('Invalid web runtime entry');
    const relative = entry.path;
    if (!isPortablePath(relative) ||
        !('name' in entry) || typeof entry.name !== 'string' ||
        !('version' in entry) || typeof entry.version !== 'string' ||
        !('url' in entry) || typeof entry.url !== 'string' || !entry.url.startsWith('https://registry.npmjs.org/') ||
        !('integrity' in entry) || typeof entry.integrity !== 'string' || !/^sha512-[A-Za-z0-9+/=]+$/.test(entry.integrity)) {
      throw new Error(`Invalid web runtime entry: ${typeof relative === 'string' ? JSON.stringify(relative) : '(invalid path)'}`);
    }
  }
  const bundled: readonly unknown[] = manifest.bundled;
  for (const relative of bundled) {
    if (!isPortablePath(relative)) throw new Error('Invalid bundled web runtime path');
  }
}

let preparing: Promise<string> | undefined;

/** Folder holding `typescript`, `@vue/language-server`, … for this plugin build. */
export function webRuntimeModules(progress: Progress = () => {}): Promise<string> {
  return preparing ??= locate(progress).catch((error) => { preparing = undefined; throw error; });
}

/** Streams a package into a new scratch archive and leaves it on disk only after its lockfile SHA-512 matches. */
export async function writeVerifiedTarball(
  entry: WebRuntimePackage,
  response: Response,
  archive: string,
  { signal, maxBytes = MAX_TARBALL }: { signal?: AbortSignal; maxBytes?: number } = {},
): Promise<void> {
  const { body } = response;
  if (!response.ok || !body) {
    await body?.cancel().catch(() => {});
    throw new Error(`Download failed (HTTP ${response.status}): ${entry.url}`);
  }
  if (Number(response.headers.get('content-length')) > maxBytes) {
    await body.cancel().catch(() => {});
    throw new Error(`Package too large: ${entry.name}`);
  }

  const hash = createHash('sha512');
  let received = 0;
  const output = await open(archive, 'wx').catch(async (error: unknown) => {
    await body.cancel().catch(() => {});
    throw error;
  });
  try {
    await body.pipeTo(new WritableStream<Uint8Array>({
      async write(chunk) {
        received += chunk.byteLength;
        if (received > maxBytes) throw new Error(`Package too large: ${entry.name}`);
        hash.update(chunk);
        await output.writeFile(chunk);
      },
    }), { signal }).finally(() => output.close());

    if (`sha512-${hash.digest('base64')}` !== entry.integrity) {
      throw new Error(`Checksum mismatch for ${entry.name}@${entry.version}; download refused`);
    }
  } catch (error) {
    await rm(archive, { force: true });
    throw error;
  }
}

/** Downloads and unpacks one verified tarball into `<modules>/<entry.path>`; npm tarballs hold a single top folder. */
async function install(entry: WebRuntimePackage, modules: string, scratch: string): Promise<void> {
  const work = path.join(scratch, randomUUID());
  await mkdir(work);
  try {
    const archive = path.join(work, 'package.tgz');
    const signal = AbortSignal.timeout(180_000);
    const response = await fetch(entry.url, { signal });
    await writeVerifiedTarball(entry, response, archive, { signal });
    const unpacked = path.join(work, 'out');
    await mkdir(unpacked);
    await run(systemTar(), ['-xzf', archive, '-C', unpacked], { timeout: 120_000 });
    const tops = (await readdir(unpacked, { withFileTypes: true })).filter((item) => item.isDirectory());
    if (tops.length !== 1) throw new Error(`Unexpected layout in ${entry.name}`);
    const destination = path.join(modules, ...entry.path.split('/'));
    await mkdir(path.dirname(destination), { recursive: true });
    await rename(path.join(unpacked, tops[0].name), destination);
  } finally { await rm(work, { recursive: true, force: true }); }
}

async function locate(progress: Progress): Promise<string> {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const manifestFile = path.join(here, 'web-runtime.json');
  if (!existsSync(manifestFile)) {
    // Development and tests: the unpacked copy the build leaves in dist/.
    const dist = existsSync(path.join(here, 'web-runtime')) ? here : path.resolve(here, '../dist');
    return path.join(dist, 'web-runtime', 'node_modules');
  }
  const text = await readFile(manifestFile, 'utf8');
  const manifest: unknown = JSON.parse(text);
  validateManifest(manifest);
  const name = `web-runtime-${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;
  const target = path.join(CACHE, name);
  if (existsSync(path.join(target, '.ready'))) return path.join(target, 'node_modules');

  await mkdir(CACHE, { recursive: true });
  const staging = `${target}.partial-${randomUUID()}`;
  const modules = path.join(staging, 'node_modules');
  const scratch = path.join(staging, '.download');
  try {
    await mkdir(scratch, { recursive: true });
    // Parents before children: a nested package is unpacked inside its parent's node_modules.
    const ordered = [...manifest.packages].sort((a, b) => a.path.split('/node_modules/').length - b.path.split('/node_modules/').length);
    const depths = [...new Set(ordered.map((entry) => entry.path.split('/node_modules/').length))];
    let done = 0;
    for (const depth of depths) {
      const level = ordered.filter((entry) => entry.path.split('/node_modules/').length === depth);
      for (let i = 0; i < level.length; i += PARALLEL) {
        const installs = level.slice(i, i + PARALLEL).map((entry) => install(entry, modules, scratch));
        try { await Promise.all(installs); }
        catch (error) {
          // Let in-flight installers close their files before the staging folder is removed.
          await Promise.allSettled(installs);
          throw error;
        }
        done += installs.length;
        progress(`Downloading the Vue / TypeScript service (first use): ${done}/${ordered.length}`);
      }
    }
    for (const relative of manifest.bundled) {
      await cp(path.join(here, 'web-runtime-bundled', ...relative.split('/')), path.join(modules, ...relative.split('/')), { recursive: true });
    }
    await rm(scratch, { recursive: true, force: true });
    await writeFile(path.join(staging, '.ready'), name);
    try { await rename(staging, target); }
    catch (error) { if (!existsSync(path.join(target, '.ready'))) throw error; }
  } finally { await rm(staging, { recursive: true, force: true }); }
  // Copies from older builds are no longer needed (best effort: one may still be in use by a running server).
  for (const entry of await readdir(CACHE).catch(() => [] as string[])) {
    if (entry.startsWith('web-runtime-') && entry !== name && !entry.includes('.partial-')) await rm(path.join(CACHE, entry), { recursive: true, force: true }).catch(() => {});
  }
  return path.join(target, 'node_modules');
}
