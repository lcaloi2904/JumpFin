import type { OrcaWorkerApi, PanelRequestContext } from 'orca/worker';
import { realpath } from 'node:fs/promises';
import { MAX_SOURCE_BYTES, readSource, sourceRoots } from './source-access';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { activeWorkspace, CLI, CLI_ENV, documentContext, inside, sourceFiles, matchDocument } from './project';
import { ensureRuntime, run, type Runtime } from './runtime';
import { LanguageServer } from './language-server';
import { WebLanguageServer } from './web-language-server';
import type { NavigationServer } from './navigation-server';
import { languageForPath } from './languages';
import { NavigationHistory } from './history';
import { searchTargets, sourcePreview, uniqueTargets } from './candidates';
import { describeTargets, moduleOf } from './target-source';
import { createEndpointSearch } from './endpoint-search';
import { detectProjectJdk, runtimeName } from './project-jdk';
import { injectionName } from './beans';
import { errorMessage, SESSION_LOST, type DocumentContext, type LocationSnapshot, type NavigationKind, type Range, type Settings, type Target, type Workspace } from './types';
import { registerReview } from './review-worker';
import { excludeFromGit, isLibrarySource, librarySourcePath, writeLibrarySource } from './library-source';
import { hostActiveWorkspace } from './host-workspace';

type Session = { context: DocumentContext; text: string; lastUsed: number; roots?: string[] };
type ServerEntry = { server: NavigationServer; lastUsed: number; runtime?: Runtime };
let cleanup: (() => void) | undefined;

function object(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid request parameters');
  return input as Record<string, unknown>;
}
function source(input: unknown): string {
  if (typeof input !== 'string' || input.length > 2 * 1024 * 1024) throw new Error('The file is too large or its content is invalid');
  return input;
}

/** Same API, but a handler that throws leaves a line in the plugin log (the editor only shows the message briefly). */
function withLoggedHandlers(host: OrcaWorkerApi): OrcaWorkerApi {
  const handle = (name: string, handler: (input: unknown, caller: PanelRequestContext) => unknown) => host.panels.handle(name as never, (async (input: unknown, caller: PanelRequestContext) => {
    try { return await handler(input, caller); }
    catch (error) {
      host.log(`${name} failed`);
      if (error instanceof Error && ('cmd' in error || 'stdout' in error || 'stderr' in error)) throw new Error(errorMessage(error));
      throw error;
    }
  }) as never);
  return { ...host, panels: { handle: handle as unknown as OrcaWorkerApi['panels']['handle'], post: host.panels.post.bind(host.panels) as OrcaWorkerApi['panels']['post'] } };
}

export default function activate(host: OrcaWorkerApi): void {
  const orca = withLoggedHandlers(host);
  const trustedWorkspaces = new Set<string>();
  const awaitingTrust = new Map<string, DocumentContext>();
  async function currentWorkspace(): Promise<Workspace> {
    return await hostActiveWorkspace(orca.host).catch(() => undefined) ?? activeWorkspace();
  }
  const sessions = new Map<string, Session>();
  const servers = new Map<string, ServerEntry>();
  const pending = new Map<string, LocationSnapshot & { navigationId: number; at: number }>();
  let navigationId = 0;
  const permitted = new Map<string, Set<string>>();
  const histories = new Map<string, NavigationHistory>();
  const attachVersions = new Map<string, number>();
  const sourceChoices = new Map<string, { workspace: Workspace; candidates: string[] }>();
  const recents = new Map<string, string[]>();
  const searchEndpoints = createEndpointSearch();
  let runtime: Promise<{ base: Runtime; detect: boolean }> | undefined;
  const progressUpdates = new Map<string, string>();
  let progressTimer: ReturnType<typeof setTimeout> | undefined;
  function flushProgress(): void {
    progressTimer = undefined;
    for (const [panel, message] of [...progressUpdates].slice(0, 3)) {
      progressUpdates.delete(panel);
      orca.panels.post('progress', { message }, { panel });
    }
    if (progressUpdates.size) { progressTimer = setTimeout(flushProgress, 250); progressTimer.unref(); }
  }
  function postProgress(panel: string, message: string): void {
    progressUpdates.set(panel, message);
    if (!progressTimer) { progressTimer = setTimeout(flushProgress, 250); progressTimer.unref(); }
  }

  const serverKey = (context: DocumentContext) => `${languageForPath(context.path) === 'java' ? 'java' : 'web'}:${context.root}`;
  async function serverFor(session: Session): Promise<NavigationServer> {
    const root = session.context.root;
    const key = serverKey(session.context);
    const serverProgress = (message: string) => {
      for (const [panel, current] of sessions) if (serverKey(current.context) === key) postProgress(panel, message);
    };
    const old = servers.get(key);
    if (old?.server.healthy) { old.lastUsed = Date.now(); return old.server; }
    const java = languageForPath(session.context.path) === 'java';
    let resolved: Runtime | undefined;
    if (java) {
      if (!runtime) runtime = orca.settings.get().then(async (value) => {
        const settings = value as Settings;
        return { base: await ensureRuntime(settings, serverProgress), detect: !settings.projectJavaHome?.trim() };
      }).catch((error) => { runtime = undefined; throw error; });
      const { base, detect } = await runtime;
      // Project JDKs belong to a single server, never to the shared launch configuration.
      const jdk = detect ? await detectProjectJdk(root) : undefined;
      resolved = jdk ? { ...base, projectJavaHome: jdk.home, projectJavaName: runtimeName(jdk.major) } : base;
    }
    // Another editor can finish preparing the same server while this one awaits the runtime.
    const current = servers.get(key);
    if (current?.server.healthy) { current.lastUsed = Date.now(); return current.server; }
    if (servers.size >= 3) {
      const oldest = [...servers].sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
      if (oldest) { oldest[1].server.dispose(); servers.delete(oldest[0]); }
    }
    // Language-server diagnostics may include source, repository URLs and build output.
    const server = java ? new LanguageServer(root, resolved!, serverProgress) : new WebLanguageServer(root, serverProgress);
    servers.set(key, { server, lastUsed: Date.now(), runtime: resolved });
    return server;
  }

  function sessionFor(context: PanelRequestContext): Session {
    const session = sessions.get(context.panel.id);
    if (!session) throw new Error(SESSION_LOST);
    session.lastUsed = Date.now();
    return session;
  }

  function historyFor(session: Session): NavigationHistory {
    const key = session.context.workspace.selector;
    if (!histories.has(key)) histories.set(key, new NavigationHistory());
    return histories.get(key)!;
  }

  function originOf(session: Session, range: unknown, viewport?: unknown): LocationSnapshot {
    const value = object(range);
    for (const side of ['start', 'end']) {
      const point = object(value[side]);
      if (!Number.isInteger(point.line) || !Number.isInteger(point.character) || Number(point.line) < 0 || Number(point.character) < 0) throw new Error('Invalid navigation position');
    }
    let scroll: { top: number; left: number } | undefined;
    if (viewport && typeof viewport === 'object') {
      const point = viewport as Record<string, unknown>;
      if (typeof point.top === 'number' && typeof point.left === 'number' && Number.isFinite(point.top) && Number.isFinite(point.left)) scroll = { top: Math.max(0, point.top), left: Math.max(0, point.left) };
    }
    return { uri: session.context.uri, range: value as unknown as Range, label: path.basename(session.context.path), ...(scroll ? { viewport: scroll } : {}) };
  }

  /** The file of a jump opened within the last 15 s whose content equals `text` (a new tab binding to it), if any. */
  async function expectedDestination(workspace: Workspace, text: string): Promise<string | undefined> {
    const wanted = text.replace(/\r\n/g, '\n');
    for (const [uri, jump] of [...pending].reverse().slice(0, 5)) {
      if (Date.now() - jump.at > 15_000) break;
      try {
        const file = await realpath(fileURLToPath(uri));
        if ((await readSource(file, [workspace.root])).replace(/\r\n/g, '\n') === wanted) return file;
      } catch { /* gone or unreadable: fall back to the scan */ }
    }
    return undefined;
  }

  /** Remembers where the jump started (for Back/Forward) and tells every editor of this workspace. */
  function recordJump(session: Session, origin: LocationSnapshot): void {
    historyFor(session).record(origin);
    for (const [panel, other] of sessions) {
      if (other.context.workspace.selector === session.context.workspace.selector) orca.panels.post('history', historyFor(session).state, { panel });
    }
  }

  async function openFile(session: Session, target: LocationSnapshot): Promise<void> {
    const file = await realpath(fileURLToPath(target.uri));
    if (!inside(session.context.workspace.root, file)) throw new Error('The target file is not in the current workspace');
    const destination = { ...target, navigationId: ++navigationId, at: Date.now() };
    pending.set(target.uri, destination);
    while (pending.size > 100) pending.delete(pending.keys().next().value!);
    const hostId = session.context.workspace.hostWorkspaceId;
    let opened = false;
    if (hostId) {
      // The tab is positioned by the 'reveal' below (editor.open takes no line), so the API is enough.
      // The API wants a path relative to the workspace, with forward slashes.
      const relative = path.relative(session.context.workspace.root, file).split(path.sep).join('/');
      opened = await orca.host.call('editor.open', { workspaceId: hostId, path: relative }).then(() => true, () => { orca.log('editor.open failed, falling back to the CLI'); return false; });
    }
    if (!opened) await run(CLI, ['file', 'open', file, '--line', String(target.range.start.line + 1), '--column', String(target.range.start.character + 1), '--worktree', session.context.workspace.selector, '--focus', '--json'], { timeout: 12_000, env: CLI_ENV });
    for (const [panel, other] of sessions) {
      if (other.context.uri === target.uri) orca.panels.post('reveal', { uri: target.uri, range: target.range, navigationId: destination.navigationId, ...(target.viewport ? { viewport: target.viewport } : {}) }, { panel });
    }
  }

  orca.panels.handle('attach', async (input, caller) => {
    const data = object(input);
    const text = source(data.text);
    const attachVersion = (attachVersions.get(caller.panel.id) ?? 0) + 1;
    attachVersions.set(caller.panel.id, attachVersion);
    orca.panels.post('progress', { message: 'Identifying the current file…' }, { panel: caller.panel.id });
    const started = Date.now();
    const lap = (stage: string) => orca.log(`attach ${stage}: ${Date.now() - started} ms`);
    const prompt = awaitingTrust.get(caller.panel.id);
    awaitingTrust.delete(caller.panel.id);
    const workspace = await currentWorkspace();
    lap('workspace');
    const approving = data.trustWorkspace !== undefined;
    if (approving && (!prompt || data.trustWorkspace !== prompt.workspace.root || workspace.root !== prompt.workspace.root)) {
      throw new Error('The workspace changed; reconnect before granting trust');
    }
    // Approval resumes the identified document, including any edits made while the prompt was visible.
    const expected = approving ? prompt!.path : typeof data.path === 'string' ? undefined : await expectedDestination(workspace, text);
    const candidates = expected ? [expected] : await matchDocument(workspace.root, text, data.readOnly === true);
    lap(`candidates=${candidates.length}${expected ? ' (expected target)' : ''}`);
    if (attachVersions.get(caller.panel.id) !== attachVersion) throw new Error('File changed; the previous identification was cancelled');
    sourceChoices.set(caller.panel.id, { workspace, candidates });
    const chosen = typeof data.path === 'string' ? data.path : candidates.length === 1 ? candidates[0] : undefined;
    if (!chosen) {
      if (!candidates.length) throw new Error(data.readOnly === true ? 'This read-only source differs from the workspace version; open the historical version from the JumpFin commit reader' : 'The matching file was not found in the current workspace; save the file and reconnect');
      return { candidates: candidates.map((file) => ({ path: file, label: path.relative(workspace.root, file) })) };
    }
    if (!candidates.includes(chosen)) throw new Error('The file match changed; choose again');
    const context = await documentContext(chosen, workspace);
    if (attachVersions.get(caller.panel.id) !== attachVersion) throw new Error('File changed; the previous identification was cancelled');
    const previous = sessions.get(caller.panel.id);
    sessions.delete(caller.panel.id);
    permitted.delete(caller.panel.id);
    if (previous && previous.context.uri !== context.uri && ![...sessions.values()].some((other) => other.context.uri === previous.context.uri)) {
      void servers.get(serverKey(previous.context))?.server.close(previous.context.uri).catch(() => orca.log('Document close failed'));
    }
    if (caller.signal.aborted) throw new Error('Request cancelled');
    if (approving) trustedWorkspaces.add(workspace.root);
    // Only approved documents acquire a session. Every language-service handler requires one.
    if (!trustedWorkspaces.has(workspace.root)) {
      awaitingTrust.set(caller.panel.id, context);
      return { uri: context.uri, path: context.path, trustRequired: workspace.root };
    }
    const session = { context, text, lastUsed: Date.now() };
    sessions.set(caller.panel.id, session);
    permitted.set(caller.panel.id, new Set([context.uri]));
    if (!isLibrarySource(context.path)) {
      const recent = recents.get(workspace.root) ?? [];
      recents.set(workspace.root, [context.path, ...recent.filter((file) => file !== context.path)].slice(0, 40));
    }
    const location = pending.get(context.uri);
    const selection = location?.range ?? null;
    void serverFor(session).then(async (server) => { await server.sync(context.uri, text); await server.whenReady(); })
      .then(() => { if (sessions.get(caller.panel.id) === session) orca.panels.post('server-state', { ready: true }, { panel: caller.panel.id }); })
      .catch((error) => {
        orca.log('Language server startup failed');
        if (sessions.get(caller.panel.id) !== session) return;
        orca.panels.post('server-state', { ready: false, failed: true }, { panel: caller.panel.id });
        orca.panels.post('progress', { message: errorMessage(error) }, { panel: caller.panel.id });
      });
    return { uri: context.uri, path: context.path, root: context.root, selection, viewport: location?.viewport ?? null, navigationId: location?.navigationId ?? null };
  });

  orca.panels.handle('reveal-done', (input, caller) => {
    const data = object(input);
    const session = sessionFor(caller);
    const destination = pending.get(session.context.uri);
    if (data.uri === session.context.uri && destination && destination.navigationId === data.navigationId) {
      pending.delete(session.context.uri);
    }
    return { ok: true };
  });

  async function rootsFor(session: Session): Promise<string[]> {
    if (session.roots) return session.roots;
    const workspace = session.context.workspace.root;
    const roots = await sourceRoots(workspace, servers.get(serverKey(session.context))?.runtime);
    if (roots[0] !== workspace) throw new Error('The workspace changed; reconnect before navigating');
    return session.roots = roots;
  }

  async function fileText(session: Session, uri: string, roots: readonly string[], maxBytes = MAX_SOURCE_BYTES): Promise<string> {
    for (const other of sessions.values()) {
      if (other.context.workspace.root === session.context.workspace.root && other.context.uri === uri) {
        if (Buffer.byteLength(other.text) > maxBytes) throw new Error('Source exceeds preview limit');
        return other.text;
      }
    }
    return readSource(fileURLToPath(uri), roots, maxBytes);
  }

  orca.panels.handle('preview-source', async (input, caller) => {
    const selected = object(input).path;
    const choices = sourceChoices.get(caller.panel.id);
    if (typeof selected !== 'string' || !choices?.candidates.includes(selected)) throw new Error('The candidates for the current file changed; choose again');
    return sourcePreview(await readSource(selected, [choices.workspace.root]), { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } }, path.relative(choices.workspace.root, selected));
  });

  orca.panels.handle('preview', async (input, caller) => {
    const target = object(input) as unknown as Target;
    const session = sessionFor(caller);
    if (!permitted.get(caller.panel.id)?.has(target.uri)) throw new Error('The preview target expired; query again');
    const text = target.uri.startsWith('jdt:') ? await (await serverFor(session)).virtualText(target.uri, caller.signal)
      : await fileText(session, target.uri, await rootsFor(session));
    return sourcePreview(text, target.range, target.label);
  });

  function authorizeResults(session: Session, caller: PanelRequestContext, targets: Target[]): void {
    if (caller.signal.aborted || sessions.get(caller.panel.id) !== session) throw new Error('Navigation query cancelled');
    const allowed = permitted.get(caller.panel.id)!;
    for (const target of targets) allowed.add(target.uri);
  }

  function fileTarget(root: string, file: string): Target {
    const label = path.relative(root, file);
    const point = { line: 0, character: 0 };
    return { uri: pathToFileURL(file).href, label, symbol: path.basename(file), module: moduleOf(root, label), range: { start: point, end: point } };
  }

  orca.panels.handle('files', async (input, caller) => {
    const session = sessionFor(caller);
    const query = object(input).query;
    if (typeof query !== 'string' || query.length > 300) throw new Error('Invalid file search query');
    const files = (await sourceFiles(session.context.workspace.root)).filter((file) => !isLibrarySource(file));
    const targets = searchTargets(files.map((file) => fileTarget(session.context.workspace.root, file)), query);
    const shown = targets.slice(0, 100);
    authorizeResults(session, caller, shown);
    return { targets: shown, total: targets.length };
  });

  orca.panels.handle('endpoints', async (input, caller) => {
    const session = sessionFor(caller);
    const query = object(input).query;
    if (typeof query !== 'string' || query.length > 300) throw new Error('Invalid endpoint search query');
    const result = await searchEndpoints(session.context.workspace.root, query, caller.signal);
    authorizeResults(session, caller, result.targets);
    return result;
  });

  orca.panels.handle('recent', async (_input, caller) => {
    const session = sessionFor(caller);
    const root = session.context.workspace.root;
    const targets: Target[] = [];
    for (const file of recents.get(root) ?? []) {
      if (file === session.context.path) continue;
      const resolved = await realpath(file).catch(() => undefined);
      if (resolved === file && inside(root, file)) targets.push(fileTarget(root, file));
    }
    authorizeResults(session, caller, targets);
    return { targets };
  });

  orca.panels.handle('structure', async (input, caller) => {
    const session = sessionFor(caller);
    const text = source(object(input).text);
    session.text = text;
    const server = await serverFor(session);
    const targets = await server.symbols?.(session.context.uri, text, caller.signal) ?? [];
    if (session.text !== text) return { targets: [] };
    authorizeResults(session, caller, targets);
    return { targets };
  });

  orca.panels.handle('callers', async (input, caller) => {
    const session = sessionFor(caller);
    const data = object(input);
    const text = source(data.text);
    const { line, character } = object(data.position);
    if (typeof line !== 'number' || typeof character !== 'number' || !Number.isInteger(line) || !Number.isInteger(character) || line < 0 || character < 0) throw new Error('Invalid position');
    session.text = text;
    const server = await serverFor(session);
    const targets = uniqueTargets(await server.incomingCalls?.(session.context.uri, text, { line, character }, caller.signal) ?? []).slice(0, 200);
    const roots = await rootsFor(session);
    await describeTargets(targets, session.context.workspace.root, (uri, limit) => fileText(session, uri, roots, limit), caller.signal);
    if (session.text !== text) return { targets: [] };
    authorizeResults(session, caller, targets);
    return { targets };
  });

  orca.panels.handle('sync', async (input, caller) => {
    const session = sessionFor(caller);
    session.text = source(object(input).text);
    await (await serverFor(session)).sync(session.context.uri, session.text);
    return { ok: true };
  });

  orca.panels.handle('semantic', async (input, caller) => {
    const session = sessionFor(caller);
    const text = source(object(input).text);
    session.text = text;
    const server = await serverFor(session);
    const tokens = await server.semanticTokens?.(session.context.uri, text, caller.signal) ?? [];
    if (sessions.get(caller.panel.id) !== session || session.text !== text) return [];
    return tokens;
  });

  const disposeReview = registerReview(orca, currentWorkspace, (context, text) => serverFor({ context, text, lastUsed: Date.now() }));

  orca.panels.handle('navigate', async (input, caller) => {
    const navigationStarted = Date.now();
    const data = object(input);
    const session = sessionFor(caller);
    const text = source(data.text);
    const position = object(data.position);
    const kind = data.kind as NavigationKind;
    if (!['definition', 'implementation', 'references', 'typeDefinition'].includes(kind) || !Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error('Invalid jump position');
    session.text = text;
    const server = await serverFor(session);
    const point = { line: Number(position.line), character: Number(position.character) };
    let effectiveKind = kind;
    let targets = uniqueTargets(await server.navigate(session.context.uri, text, point, kind, caller.signal));
    const only = targets.length === 1 ? targets[0] : undefined;
    if (kind === 'definition' && only?.uri === session.context.uri &&
        (point.line > only.range.start.line || point.line === only.range.start.line && point.character >= only.range.start.character) &&
        (point.line < only.range.end.line || point.line === only.range.end.line && point.character < only.range.end.character)) {
      effectiveKind = 'references';
      targets = uniqueTargets(await server.navigate(session.context.uri, text, point, 'references', caller.signal));
    }
    if (sessions.get(caller.panel.id) !== session) throw new Error('File changed; the previous navigation query was cancelled');
    orca.log(`${kind}: ${targets.length} results (${Date.now() - navigationStarted} ms)`);
    const roots = await rootsFor(session);
    const injection = effectiveKind === 'implementation' && targets.length > 1 && languageForPath(session.context.path) === 'java'
      ? { name: injectionName(text.split(/\r?\n/)[point.line] ?? '', point.character) } : undefined;
    await describeTargets(targets, session.context.workspace.root, (uri, limit) => fileText(session, uri, roots, limit), caller.signal, injection);
    authorizeResults(session, caller, targets);
    return { targets, kind: effectiveKind };
  });

  orca.panels.handle('open', async (input, caller) => {
    const openStarted = Date.now();
    const data = object(input);
    const session = sessionFor(caller);
    const target = data as unknown as Target;
    if (typeof target.uri !== 'string' || !permitted.get(caller.panel.id)?.has(target.uri)) throw new Error('The target does not belong to the results of this navigation query');
    const range = object(target.range);
    const start = object(range.start);
    if (!Number.isInteger(start.line) || !Number.isInteger(start.character) || Number(start.line) < 0 || Number(start.character) < 0) throw new Error('Invalid target position');
    // Library and JDK classes: write their source inside the workspace and open it as a real read-only tab; the overlay is the fallback.
    const asLibraryTab = async (text: string): Promise<{ virtual?: boolean; opened?: boolean; text?: string; uri?: string; range?: Range; label?: string }> => {
      try {
        const origin = originOf(session, data.origin, data.originViewport);
        const copy = librarySourcePath(session.context.workspace.root, target.uri);
        await writeLibrarySource(session.context.workspace.root, copy, text);
        await excludeFromGit(session.context.workspace.root);
        await openFile(session, { ...target, uri: pathToFileURL(copy).href });
        orca.log(`Library source opened (${Date.now() - openStarted} ms)`);
        recordJump(session, origin);
        return { opened: true };
      } catch {
        orca.log('Could not open the source as a tab, showing it in the panel');
        return { virtual: true, text, uri: target.uri, range: target.range, label: target.label };
      }
    };
    if (target.uri.startsWith('jdt:')) return asLibraryTab(await (await serverFor(session)).virtualText(target.uri, caller.signal));
    if (!target.uri.startsWith('file:')) throw new Error('The current target document type is not supported');
    const file = await realpath(fileURLToPath(target.uri));
    if (!inside(session.context.workspace.root, file)) return asLibraryTab(await readSource(file, await rootsFor(session)));
    const origin = originOf(session, data.origin, data.originViewport);
    await openFile(session, target);
    orca.log(`Source opened (${Date.now() - openStarted} ms)`);
    recordJump(session, origin);
    return { opened: true };
  });

  // Orca stops a worker that gets no requests for a few minutes, and the Java server dies with it. Open editors ping while they live.
  orca.panels.handle('keepalive', () => ({ ok: true }));
  orca.panels.handle('hover', async (input, caller) => {
    const session = sessions.get(caller.panel.id);
    if (!session || caller.signal.aborted) return null;
    const entry = servers.get(serverKey(session.context));
    if (!entry?.server.analysisReady || !entry.server.hover) return null;
    const position = object(object(input).position);
    if (!Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error('Invalid position');
    session.lastUsed = entry.lastUsed = Date.now();
    const text = session.text;
    try {
      const result = await entry.server.hover(session.context.uri, text, { line: Number(position.line), character: Number(position.character) }, caller.signal);
      return sessions.get(caller.panel.id) === session && session.text === text ? result : null;
    } catch (error) {
      if (caller.signal.aborted) return null;
      throw error;
    }
  });

  orca.panels.handle('completion', async (input, caller) => {
    const session = sessions.get(caller.panel.id);
    if (!session || caller.signal.aborted || isLibrarySource(session.context.path)) return [];
    const entry = servers.get(serverKey(session.context));
    if (!entry?.server.complete || !entry.server.analysisReady) return [];
    const data = object(input);
    const { line, character } = object(data.position);
    if (typeof line !== 'number' || typeof character !== 'number' || !Number.isInteger(line) || !Number.isInteger(character) || line < 0 || character < 0) throw new Error('Invalid completion position');
    const triggerCharacter = typeof data.triggerCharacter === 'string' && data.triggerCharacter.length === 1 ? data.triggerCharacter : undefined;
    const text = session.text;
    session.lastUsed = entry.lastUsed = Date.now();
    try {
      const result = await entry.server.complete(session.context.uri, text, { position: { line, character }, triggerCharacter }, caller.signal);
      return !caller.signal.aborted && sessions.get(caller.panel.id) === session && session.text === text ? result : [];
    } catch (error) {
      if (caller.signal.aborted) return [];
      throw error;
    }
  });

  // Ctrl+hover underline: does this position resolve to something? Never starts a server and never waits for the import.
  orca.panels.handle('probe', async (input, caller) => {
    const session = sessionFor(caller);
    const position = object(object(input).position);
    if (!Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error('Invalid position');
    const server = servers.get(serverKey(session.context))?.server;
    if (!server?.analysisReady) return { ok: false };
    const targets = await server.navigate(session.context.uri, session.text, { line: Number(position.line), character: Number(position.character) }, 'definition', caller.signal);
    return { ok: targets.length > 0 };
  });
  orca.panels.handle('history-state', (_input, caller) => historyFor(sessionFor(caller)).state);
  orca.panels.handle('history', async (input, caller) => {
    const data = object(input);
    if (data.direction !== 'back' && data.direction !== 'forward') throw new Error('Invalid navigation direction');
    const session = sessionFor(caller);
    const history = historyFor(session);
    const destination = history.peek(data.direction);
    if (destination) await openFile(session, destination);
    const target = destination ? history.move(data.direction, originOf(session, data.origin, data.viewport)) : undefined;
    for (const [panel, other] of sessions) {
      if (other.context.workspace.selector === session.context.workspace.selector) orca.panels.post('history', history.state, { panel });
    }
    return { target: target ?? null };
  });

  orca.panels.handle('restart', async (_input, caller) => {
    const session = sessionFor(caller);
    // Reconnect really restarts Java: a shared server is stopped, not just left.
    const current = servers.get(serverKey(session.context))?.server;
    servers.delete(serverKey(session.context));
    if (current) await (current.terminate?.() ?? Promise.resolve(current.dispose()));
    runtime = undefined;
    for (const current of sessions.values()) current.roots = undefined;
    await (await serverFor(session)).sync(session.context.uri, session.text);
    return { ok: true };
  });

  orca.panels.handle('detach', async (_input, caller) => {
    const session = sessions.get(caller.panel.id);
    sessions.delete(caller.panel.id);
    progressUpdates.delete(caller.panel.id);
    permitted.delete(caller.panel.id);
    attachVersions.delete(caller.panel.id);
    awaitingTrust.delete(caller.panel.id);
    sourceChoices.delete(caller.panel.id);
    if (session && ![...sessions.values()].some((other) => other.context.uri === session.context.uri)) await servers.get(serverKey(session.context))?.server.close(session.context.uri);
    return { ok: true };
  });

  const timer = setInterval(() => {
    // The worker already stops when no editor is open (nobody pings it), so an idle Java server only needs to go after hours.
    // Killing it earlier made the next start recompile the whole project ("refreshing workspace to recover changes").
    const cutoff = Date.now() - 8 * 60 * 60_000;
    for (const [root, entry] of servers) if (entry.lastUsed < cutoff) { entry.server.dispose(); servers.delete(root); }
  }, 60_000);
  timer.unref();
  cleanup = () => { clearInterval(timer); clearTimeout(progressTimer); progressUpdates.clear(); disposeReview(); for (const { server } of servers.values()) server.dispose(); servers.clear(); sessions.clear(); };
}

export function deactivate(): void { cleanup?.(); cleanup = undefined; }
