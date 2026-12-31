import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { OrcaWorkerApi, PanelRequestContext } from 'orca/worker';
import activate, { deactivate } from './worker';
import { run } from './runtime';
import type { ReviewCommit } from './git-review';

// Only the Orca host is substituted. Exercise actual panel handlers, disk matching and Git.
function worker(workspace: string) {
  const handlers = new Map<string, (input: unknown, caller: PanelRequestContext) => Promise<unknown>>();
  const logs: string[] = [];
  const state = { workspace, launches: 0 };
  activate({
    panels: { handle: handlers.set.bind(handlers), post() {} },
    log: (message: string) => logs.push(message),
    host: { has: () => true, call: async (method: string) => method === 'workspace.readContext'
      ? { workspaceId: 'active' } : { workspaces: [{ id: 'active', kind: 'worktree', path: state.workspace }] } },
    // Stop at the runtime boundary: these tests must not install or start a JDK.
    settings: { get: async () => { state.launches++; throw new Error('private diagnostic'); } }
  } as unknown as OrcaWorkerApi);
  const request = async <T>(name: string, input: unknown, panel = 'view') => {
    const caller = { panel: { id: panel }, signal: new AbortController().signal } as PanelRequestContext;
    return await handlers.get(name)!(input, caller) as T;
  };
  return { request, state, logs };
}

test('only a pending approval in the same active workspace can enable project tools', async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'orcaj-trust-')));
  t.after(async () => { deactivate(); await rm(root, { recursive: true, force: true }); });
  const other = path.join(root, 'other');
  await mkdir(other);
  const text = 'public class Demo {}';
  await writeFile(path.join(root, 'Demo.java'), text);
  const { request, state, logs } = worker(root);
  const attach = (panel = 'view') => request<{ trustRequired?: string }>('attach', { text }, panel);
  const approve = () => request('attach', { text, trustWorkspace: root });
  await assert.rejects(approve(), /workspace changed/);
  assert.equal((await attach()).trustRequired, root);
  await assert.rejects(request('semantic', { text }), /Lost the connection/);
  for (const method of ['endpoints', 'recent', 'structure', 'callers']) {
    await assert.rejects(request(method, { text, query: '', position: { line: 0, character: 0 } }), /Lost the connection/);
  }
  await assert.rejects(request('restart', {}), /Lost the connection/);
  assert.equal(await request('hover', {}), null);
  assert.deepEqual(await request('completion', {}), []);
  state.workspace = other;
  await assert.rejects(approve(), /workspace changed/);
  assert.equal(state.launches, 0);
  state.workspace = root;
  assert.equal((await attach()).trustRequired, root);
  await approve();
  assert.equal(state.launches, 1);
  const files = await request<{ targets: { symbol: string }[] }>('files', { query: 'Demo' });
  assert.equal(files.targets[0].symbol, 'Demo.java');
  assert.equal((await attach('another-tab')).trustRequired, undefined);
  const controller = 'class Orders { @GetMapping("/orders") public String list() { return ""; } }';
  await writeFile(path.join(root, 'Orders.java'), controller);
  await request('attach', { text: controller }, 'orders');
  const recent = await request<{ targets: { symbol: string }[] }>('recent', {}, 'orders');
  assert.deepEqual(recent.targets.map((target) => target.symbol), ['Demo.java']);
  const result = await request<{ targets: { symbol: string }[] }>('endpoints', { query: 'GET /orders' });
  assert.equal(result.targets[0].symbol, 'GET /orders');
  const preview = await request<{ text: string }>('preview', result.targets[0]);
  assert.equal(preview.text, controller);
  await writeFile(path.join(other, 'Demo.java'), text);
  state.workspace = other;
  assert.equal((await attach()).trustRequired, other, 'trust does not extend to another workspace');
  await assert.rejects(request('sync', { text }), /Lost the connection/);
  await request('attach', { text, trustWorkspace: other });
  assert.deepEqual(await request('recent', {}), { targets: [] });
  await assert.rejects(request('preview', result.targets[0]), /expired/);
  assert(!logs.some((line) => line.includes(root) || line.includes('private diagnostic') || line.includes('Demo.java')));
});

test('review ignores saved workspace selectors and binds approval to this exact diff and panel', async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'orcaj-review-trust-')));
  t.after(async () => { deactivate(); await rm(root, { recursive: true, force: true }); });
  const git = (...args: string[]) => run('git', ['-C', root, ...args]);
  await git('init', '-q');
  for (const field of ['oldValue', 'newValue']) {
    await writeFile(path.join(root, 'Demo.java'), `class Demo { int ${field}; }`);
    await git('add', 'Demo.java');
    await git('-c', 'user.name=Review Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgSign=false', 'commit', '-qm', field);
  }
  const { request, state } = worker(root);
  const init = await request<{ repositories: string[] }>('review-initialize', { workspace: 'path:outside' });
  assert.deepEqual(init.repositories, [root]);
  await assert.rejects(request('review-history', { repository: path.dirname(root) }), /current workspace/);
  const commit = await request<ReviewCommit>('review-load', { repository: root, revision: 'HEAD' });
  const file = await request<{ generation: number; before: { text: string }; after: { text: string } }>('review-file', { index: 0 });
  assert.match(file.before.text, /oldValue/);
  assert.match(file.after.text, /newValue/);
  const approval = { generation: file.generation, repository: root, revision: commit.revision, parent: commit.parent };
  await assert.rejects(request('review-semantic', { generation: file.generation, side: 'before' }), /Trust this diff/);
  await assert.rejects(request('review-definition', { generation: file.generation, side: 'after', position: { line: 0, character: 0 } }), /Trust this diff/);
  await assert.rejects(request('review-trust', { ...approval, parent: commit.revision }), /commit changed/);
  await assert.rejects(request('review-trust', approval, 'another-panel'), /Open the commit reader/);
  state.workspace = path.dirname(root);
  await assert.rejects(request('review-trust', approval), /workspace changed/);
  state.workspace = root;
  assert.deepEqual(await request('review-trust', approval), { ok: true });
  await request('review-load', { repository: root, revision: commit.parent });
  const parent = await request<{ generation: number }>('review-file', { index: 0 });
  await assert.rejects(request('review-trust', approval), /commit changed/);
  await assert.rejects(request('review-semantic', { generation: parent.generation, side: 'after' }), /Trust this diff/);
  assert.equal(state.launches, 0);
});
