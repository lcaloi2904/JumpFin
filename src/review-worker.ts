import type { OrcaWorkerApi, PanelRequestContext } from 'orca/worker';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { documentContext } from './project';
import { readSource } from './source-access';
import { commitHistory, gitRepositories, reviewCommit, revisionDocument, revisionWorkspace, type ReviewCommit, type RevisionDocument } from './git-review';
import type { DocumentContext, Position, Workspace } from './types';
import type { NavigationServer } from './navigation-server';
import { sourcePreview } from './candidates';

type ReviewState = { workspace: Workspace; repositories: string[]; repository?: string; commit?: ReviewCommit; documents?: { before?: RevisionDocument; after?: RevisionDocument }; generation: number; trusted: boolean };
export function registerReview(orca: OrcaWorkerApi, currentWorkspace: () => Promise<Workspace>, serverFor: (context: DocumentContext, text: string) => Promise<NavigationServer>): () => void {
  const sessions = new Map<string, ReviewState>();
  const stateFor = (caller: PanelRequestContext) => {
    const state = sessions.get(caller.panel.id);
    if (!state) throw new Error('Open the commit reader first');
    return state;
  };
  const assertCurrent = (state: ReviewState, generation: number, signal?: AbortSignal) => {
    if (state.generation !== generation || signal?.aborted) throw new Error('File changed; the analysis in progress was cancelled');
  };
  const repositoryFor = (state: ReviewState, input: unknown) => {
    if (typeof input !== 'string' || !state.repositories.includes(input)) throw new Error('Choose a Git repository from the current workspace');
    return input;
  };
  orca.panels.handle('review-initialize', async (_input, caller) => {
    let state = sessions.get(caller.panel.id);
    if (!state) {
      // A review descriptor is project content, never an authority to select another workspace.
      const workspace = await currentWorkspace();
      state = { workspace, repositories: await gitRepositories(workspace.root), generation: 0, trusted: false };
      sessions.set(caller.panel.id, state);
    }
    return { repositories: state.repositories, workspace: state.workspace.root };
  });
  orca.panels.handle('review-history', async (input, caller) => {
    const state = stateFor(caller);
    return commitHistory(repositoryFor(state, (input as { repository?: unknown }).repository));
  });
  orca.panels.handle('review-load', async (input, caller) => {
    const data = input as { repository: unknown; revision: unknown };
    const state = stateFor(caller);
    const repository = repositoryFor(state, data.repository);
    if (typeof data.revision !== 'string') throw new Error('Choose a commit');
    const generation = ++state.generation;
    state.commit = undefined;
    state.trusted = false;
    state.documents = undefined;
    const commit = await reviewCommit(repository, data.revision);
    assertCurrent(state, generation, caller.signal);
    state.repository = repository;
    state.commit = commit;
    return commit;
  });
  orca.panels.handle('review-file', async (input, caller) => {
    const state = stateFor(caller);
    const index = (input as { index?: unknown }).index;
    const commit = state.commit;
    if (!commit || !state.repository || !Number.isInteger(index) || !commit.files[Number(index)]) throw new Error('The commit files changed; choose again');
    const generation = ++state.generation;
    state.documents = undefined;
    const file = commit.files[Number(index)];
    const [before, after] = await Promise.all(['before', 'after'].map((side) => revisionDocument(state.repository!, commit, file, side as 'before' | 'after')));
    assertCurrent(state, generation, caller.signal);
    state.documents = { before, after };
    return { before: before ?? null, after: after ?? null, generation };
  });
  orca.panels.handle('review-trust', async (input, caller) => {
    const state = stateFor(caller);
    const data = input as { generation?: unknown; repository?: unknown; revision?: unknown; parent?: unknown };
    const generation = state.generation;
    if (!state.documents || !state.commit || data.generation !== generation || data.repository !== state.repository ||
        data.revision !== state.commit.revision || data.parent !== state.commit.parent) throw new Error('The commit changed; choose again');
    if ((await currentWorkspace()).root !== state.workspace.root) throw new Error('The active workspace changed; reopen Commit Review');
    assertCurrent(state, generation, caller.signal);
    state.trusted = true;
    return { ok: true };
  });
  async function analysis(input: unknown, caller: PanelRequestContext) {
    const data = input as { side?: unknown; generation?: unknown };
    const state = stateFor(caller);
    if (data.side !== 'before' && data.side !== 'after' || data.generation !== state.generation) throw new Error('The commit side changed; please try again');
    const document = state.documents?.[data.side];
    if (!document) throw new Error('This side of the commit has no source code');
    if (!state.trusted) throw new Error('Trust this diff before running project tools');
    const generation = state.generation;
    orca.panels.post('review-progress', { generation, message: `Analyzing the source of ${document.revision.slice(0, 8)}…` }, { panel: caller.panel.id });
    const root = await revisionWorkspace(document.repository, document.revision);
    assertCurrent(state, generation, caller.signal);
    const context = await documentContext(path.join(root, document.path), { root, selector: state.workspace.selector });
    const server = await serverFor(context, document.text);
    assertCurrent(state, generation, caller.signal);
    return { state, document, context, server, generation, root };
  }
  orca.panels.handle('review-semantic', async (input, caller) => {
    const current = await analysis(input, caller);
    const tokens = await current.server.semanticTokens?.(current.context.uri, current.document.text, caller.signal) ?? [];
    assertCurrent(current.state, current.generation, caller.signal);
    return tokens;
  });
  orca.panels.handle('review-definition', async (input, caller) => {
    const position = (input as { position?: Position }).position;
    if (!position || ![position.line, position.character].every((n) => Number.isInteger(n) && n >= 0)) throw new Error('Invalid source position');
    const current = await analysis(input, caller);
    const targets = await current.server.navigate(current.context.uri, current.document.text, position, 'definition', caller.signal);
    const results = [];
    for (const target of targets.slice(0, 5)) {
      let text: string;
      if (target.uri.startsWith('jdt:')) text = await current.server.virtualText(target.uri, caller.signal);
      else if (target.uri.startsWith('file:')) {
        try { text = await readSource(fileURLToPath(target.uri), [current.root], 1_600_000); }
        catch { continue; } // No external or oversized files in a historical preview.
      }
      else continue;
      if (text.length > 400_000) continue;
      results.push({ ...sourcePreview(text, target.range, target.uri.startsWith('file:') ? path.relative(current.root, fileURLToPath(target.uri)) : target.label), revision: current.document.revision });
    }
    assertCurrent(current.state, current.generation, caller.signal);
    return results;
  });
  orca.panels.handle('review-detach', (_input, caller) => { const state = sessions.get(caller.panel.id); if (state) state.generation++; sessions.delete(caller.panel.id); return { ok: true }; });
  return () => { for (const state of sessions.values()) state.generation++; sessions.clear(); };
}
