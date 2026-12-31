import { lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { matchScore } from './candidates';
import { parseEndpoints, type Endpoint } from './endpoints';
import { LIBRARY_FOLDER } from './library-source';
import { grepFiles } from './project';
import { inside, MAX_SOURCE_BYTES, readSourceDocument } from './source-access';
import { moduleOf } from './target-source';
import { errorMessage, type Target } from './types';

const RESULT_LIMIT = 100;
const CACHE_FILES = 512;
const CACHE_BYTES = 16 * 1024 * 1024;

type CacheEntry = { stamp: string; endpoints: Endpoint[]; bytes: number };

async function sourceStamp(file: string): Promise<string | undefined> {
  const info = await lstat(file, { bigint: true }).catch(() => undefined);
  if (!info?.isFile() || info.size > BigInt(MAX_SOURCE_BYTES)) return undefined;
  return `${info.dev}:${info.ino}:${info.size}:${info.mtimeNs}:${info.ctimeNs}`;
}

/** Search Spring mappings under the session's canonical workspace root. The caller authorizes the returned targets. */
export function createEndpointSearch(): (root: string, query: string, signal: AbortSignal) => Promise<{ targets: Target[]; total: number }> {
  const cache = new Map<string, CacheEntry>();
  let cachedBytes = 0;

  async function endpointsFor(file: string, root: string, signal: AbortSignal): Promise<Endpoint[] | undefined> {
    const stamp = await sourceStamp(file);
    signal.throwIfAborted();
    if (!stamp) return undefined;
    const cached = cache.get(file);
    if (cached) {
      cache.delete(file);
      if (cached.stamp === stamp) {
        cache.set(file, cached);
        return cached.endpoints;
      }
      cachedBytes -= cached.bytes;
    }

    const source = await readSourceDocument(file, [root]).catch(() => undefined);
    signal.throwIfAborted();
    if (!source || source.path !== file || await sourceStamp(file) !== stamp) return undefined;
    signal.throwIfAborted();
    const endpoints = parseEndpoints(source.text);
    // Budget for each endpoint object as well as its string payloads (conservatively counted as UTF-16).
    const bytes = file.length * 2 + stamp.length * 2 + endpoints.reduce((sum, endpoint) => sum + 128 + 2 * (endpoint.path.length + endpoint.method.length + endpoint.className.length + endpoint.methodName.length), 0);
    cachedBytes -= cache.get(file)?.bytes ?? 0;
    cache.delete(file);
    cache.set(file, { stamp, endpoints, bytes });
    cachedBytes += bytes;
    for (const [key, entry] of cache) {
      if (cache.size <= CACHE_FILES && cachedBytes <= CACHE_BYTES) break;
      cache.delete(key);
      cachedBytes -= entry.bytes;
    }
    return endpoints;
  }

  return async (root, query, signal) => {
    signal.throwIfAborted();
    const canonicalRoot = await realpath(root).catch(() => undefined);
    signal.throwIfAborted();
    if (canonicalRoot !== root) throw new Error('The workspace path is unavailable or changed');
    const files = await grepFiles(root, '@(Get|Post|Put|Delete|Patch|Request)Mapping', 'java', signal).catch((error: unknown) => {
      signal.throwIfAborted();
      throw new Error(errorMessage(error));
    });
    const ranked: { score: number; target: Target }[] = [];
    const hasQuery = query.normalize('NFKC').trim().length > 0;
    let total = 0;
    for (const file of files) {
      signal.throwIfAborted();
      const real = await realpath(file).catch(() => undefined);
      if (!real || !inside(root, real)) continue;
      const relative = path.relative(root, real);
      if (relative.toLowerCase().split(path.sep).includes(LIBRARY_FOLDER)) continue;
      const endpoints = await endpointsFor(real, root, signal);
      if (!endpoints?.length) continue;
      const count = hasQuery ? endpoints.length : Math.min(endpoints.length, RESULT_LIMIT - ranked.length);
      total += endpoints.length - count;
      if (!count) continue;
      const module = moduleOf(root, relative);
      const prefix = `${relative} `;
      const moduleLabel = module ? ` ${module} ` : ' ';
      let uri: string | undefined;
      for (let i = 0; i < count; i++) {
        const endpoint = endpoints[i];
        const symbol = `${endpoint.method} ${endpoint.path}`;
        const signature = `${endpoint.className}#${endpoint.methodName}`;
        const score = hasQuery ? matchScore(`${prefix}${symbol}${moduleLabel}${signature}`, query) : 0;
        if (!Number.isFinite(score)) continue;
        total++;
        const worst = ranked[RESULT_LIMIT - 1];
        if (worst && score >= worst.score) continue;

        const { line, character } = endpoint;
        const target: Target = {
          uri: uri ??= pathToFileURL(real).href,
          range: { start: { line, character }, end: { line, character: character + endpoint.methodName.length } },
          label: relative,
          symbol,
          signature,
          module,
          source: 'project'
        };
        let at = ranked.length;
        while (at > 0 && ranked[at - 1].score > score) at--;
        ranked.splice(at, 0, { score, target });
        if (ranked.length > RESULT_LIMIT) ranked.pop();
      }
    }
    signal.throwIfAborted();
    return { targets: ranked.map(({ target }) => target), total };
  };
}
