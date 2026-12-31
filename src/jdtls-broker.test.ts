import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { connect, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMessageConnection, StreamMessageReader, StreamMessageWriter, type MessageConnection } from 'vscode-jsonrpc/node.js';

const brokerSource = path.join(path.dirname(fileURLToPath(import.meta.url)), 'jdtls-broker.ts');
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A tiny stand-in for JDT LS: answers like it and records every message it receives.
const FAKE_SERVER = String.raw`
import { appendFileSync } from 'node:fs';
const logFile = process.argv[2];
process.stderr.write('private Java stderr: ' + process.cwd());
let buffer = Buffer.alloc(0);
let inits = 0;
const record = (message) => appendFileSync(logFile, JSON.stringify(message) + '\n');
const send = (message) => { const text = JSON.stringify({ jsonrpc: '2.0', ...message }); process.stdout.write('Content-Length: ' + Buffer.byteLength(text) + '\r\n\r\n' + text); };
process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  for (;;) {
    const end = buffer.indexOf('\r\n\r\n'); if (end < 0) return;
    const length = Number(/Content-Length: (\d+)/i.exec(buffer.subarray(0, end).toString())[1]);
    if (buffer.length < end + 4 + length) return;
    const message = JSON.parse(buffer.subarray(end + 4, end + 4 + length).toString());
    buffer = buffer.subarray(end + 4 + length);
    handle(message);
  }
});
function handle(m) {
  record({ method: m.method, id: m.id, params: m.params, result: m.result });
  if (m.method === 'initialize') {
    if (m.params.fail) { send({ id: m.id, error: { code: -32603, message: 'private initialization details', data: process.cwd() } }); return; }
    inits++;
    send({ id: m.id, result: { capabilities: { fake: true }, inits, processId: m.params.processId } });
    send({ method: 'language/status', params: { type: 'ServiceReady', message: 'ok' } });
  }
  else if (m.method === 'textDocument/definition') setTimeout(() => send({ id: m.id, result: [{ uri: m.params.textDocument.uri, range: { start: { line: m.params.position.line, character: 0 }, end: { line: m.params.position.line, character: 1 } } }] }), m.params.delay ?? 0);
  else if (m.method === 'test/askClient') send({ id: 'srv-now', method: 'workspace/configuration', params: { items: [{ section: 'java' }] } });
  else if (m.method === 'test/askLater') setTimeout(() => send({ id: 'srv-later', method: 'workspace/configuration', params: { items: [{ section: 'java' }] } }), 300);
  else if (m.method === 'shutdown') send({ id: m.id, result: null });
  else if (m.method === 'test/quit') process.exit(7);
  else if (m.method === 'exit') process.exit(0);
}
`;

async function connectTo(socket: Socket, hello: unknown) {
  const connection = createMessageConnection(new StreamMessageReader(socket), new StreamMessageWriter(socket));
  const statuses: { type: string }[] = [];
  const state = { mismatch: false };
  connection.onNotification('language/status', (params: { type: string }) => statuses.push(params));
  connection.onNotification('orcaj/mismatch', () => { state.mismatch = true; });
  connection.onNotification('orcaj/state', () => {});
  connection.onRequest('workspace/configuration', () => [{ fromClient: true }]);
  connection.onError(() => {});
  connection.listen();
  await connection.sendNotification('orcaj/hello', hello);
  return { socket, connection, statuses, state };
}

const definition = (connection: MessageConnection, line: number, delay = 0) =>
  connection.sendRequest<{ range: { start: { line: number } } }[]>('textDocument/definition', { textDocument: { uri: 'file:///a.java' }, position: { line, character: 0 }, delay });
const waitForClose = async (socket: Socket, timeoutMs: number) => {
  if (!socket.closed) await once(socket, 'close', { signal: AbortSignal.timeout(timeoutMs) });
};

async function startBroker(t: TestContext) {
  const folder = await mkdtemp(path.join(tmpdir(), 'orcaj-broker-'));
  const sockets = new Set<Socket>();
  let stopBroker: (() => Promise<void>) | undefined;
  t.after(async () => {
    for (const socket of sockets) socket.destroy();
    try { await stopBroker?.(); }
    finally {
      // Windows keeps the folder locked for a moment after the processes that used it exit.
      await rm(folder, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
    }
  });
  const pipe = process.platform === 'win32' ? `\\\\.\\pipe\\orcaj-test-${randomBytes(6).toString('hex')}` : path.join(folder, 'b.sock');
  const fake = path.join(folder, 'fake-server.mjs');
  const received = path.join(folder, 'received.log');
  const logFile = path.join(folder, 'broker.log');
  const tokenFile = path.join(folder, 'token');
  const hello = { token: randomBytes(32).toString('hex'), fingerprint: 'fp-1' };
  await writeFile(fake, FAKE_SERVER);
  await writeFile(tokenFile, hello.token);
  const specFile = path.join(folder, 'spec.json');
  await writeFile(specFile, JSON.stringify({ java: process.execPath, args: [fake, received], cwd: folder, pipe, tokenFile, fingerprint: hello.fingerprint, idleMs: 60_000, logFile }));
  const broker = spawn(process.execPath, ['--import', 'tsx', brokerSource, specFile], { stdio: 'ignore' });
  const brokerExit = once(broker, 'exit');
  stopBroker = async () => { broker.kill(); await brokerExit; };

  const open = async () => {
    const socket = connect(pipe);
    await once(socket, 'connect');
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
    return socket;
  };
  const messages = async () => (await readFile(received, 'utf8')).trim().split('\n').filter(Boolean).map((line) => JSON.parse(line) as { method?: string; id?: unknown; params?: unknown; result?: unknown });
  for (let attempt = 0; ; attempt++) {
    try { return { socket: await open(), open, hello, broker, brokerExit, messages, logFile, pipe }; }
    catch (error) { if (attempt === 79) throw error; await sleep(150); }
  }
}

test('the broker keeps one server alive across reconnecting workers', { timeout: 20_000 }, async (t) => {
  const { socket, open, hello, broker, brokerExit, messages } = await startBroker(t);

  // First worker: real initialize, opens a document, answers one of the server's requests.
  const a = await connectTo(socket, hello);
  const first = await a.connection.sendRequest<{ inits: number; processId: number }>('initialize', { processId: 4242 });
  assert.equal(first.inits, 1);
  assert.equal(first.processId, broker.pid, 'the server watches the broker, not the short-lived worker');
  await a.connection.sendNotification('initialized', {});
  await a.connection.sendNotification('textDocument/didOpen', { textDocument: { uri: 'file:///a.java', languageId: 'java', version: 1, text: 'class A {}' } });
  assert.equal((await definition(a.connection, 2))[0].range.start.line, 2);
  await a.connection.sendNotification('test/askClient', {});
  await sleep(300);
  // It leaves while a slow request is still running.
  void definition(a.connection, 3, 600).catch(() => {});
  await sleep(100);
  a.socket.destroy();
  await sleep(200);

  // Second worker: same server, cached initialize, readiness replayed, its ids never confused with the first's.
  const b = await connectTo(await open(), hello);
  await sleep(200);
  assert(b.statuses.some((status) => status.type === 'ServiceReady'), 'readiness is replayed to a reconnecting worker');
  const second = await b.connection.sendRequest<{ inits: number }>('initialize', { processId: 4343 });
  assert.equal(second.inits, 1, 'initialize is answered from the cache');
  await b.connection.sendNotification('initialized', {});
  await b.connection.sendNotification('textDocument/didOpen', { textDocument: { uri: 'file:///a.java', languageId: 'java', version: 1, text: 'class A {}' } });
  assert.equal((await definition(b.connection, 7, 900))[0].range.start.line, 7, 'the first worker\'s late answer does not reach the second');

  // The server asks something while nobody is connected: the broker answers from what the last worker said.
  await b.connection.sendNotification('test/askLater', {});
  b.socket.destroy();
  await sleep(800);

  const log = await messages();
  assert.equal(log.filter((m) => m.method === 'initialize').length, 1);
  assert.equal(log.filter((m) => m.method === 'initialized').length, 1);
  const opens = log.map((m, i) => ({ m, i })).filter(({ m }) => m.method === 'textDocument/didOpen').map(({ i }) => i);
  const closes = log.map((m, i) => ({ m, i })).filter(({ m }) => m.method === 'textDocument/didClose').map(({ i }) => i);
  assert(closes.length >= 1 && closes[0] > opens[0] && closes[0] < opens[1], 'the departed worker\'s document is closed before the next one opens it');
  assert.deepEqual(log.find((m) => m.id === 'srv-now' && !m.method)?.result, [{ fromClient: true }]);
  assert.deepEqual(log.find((m) => m.id === 'srv-later' && !m.method)?.result, [{ fromClient: true }], 'answered from the cache while no worker was connected');

  // A connection without the token is refused.
  const intruder = await connectTo(await open(), { ...hello, token: 'wrong' });
  await waitForClose(intruder.socket, 2000);

  // Different settings: the broker says so and stops, together with its server.
  const pending = await open();
  const changed = await connectTo(await open(), { ...hello, fingerprint: 'fp-2' });
  await waitForClose(pending, 1500);
  await brokerExit;
  assert.equal(changed.state.mismatch, true);
  const final = await messages();
  assert(final.some((m) => m.method === 'shutdown') && final.some((m) => m.method === 'exit'), 'the server gets an orderly shutdown');
});

test('the broker bounds pending hellos without dropping its worker or blocking a reconnect', { timeout: 15_000 }, async (t) => {
  const { socket, open, hello } = await startBroker(t);
  const a = await connectTo(socket, hello);
  await a.connection.sendRequest('initialize', { processId: 4242 });

  const waiting: Socket[] = [];
  for (let i = 0; i < 8; i++) waiting.push(await open());
  await open();
  await waitForClose(waiting[0], 1500);
  assert.equal(waiting[1].closed, false, 'only the oldest pending connection is evicted');
  assert.equal((await definition(a.connection, 2))[0].range.start.line, 2);

  const b = await connectTo(await open(), hello);
  assert.equal((await b.connection.sendRequest<{ inits: number }>('initialize', {})).inits, 1);
  await waitForClose(a.socket, 1500);

  const partial = await open();
  partial.write('Content-Length: 128\r\n\r\n{');
  // The broker runs in another process, so use real time to verify that a later fragment cannot reset its deadline.
  const fragment = setTimeout(() => partial.write(' '), 3000);
  try { await waitForClose(partial, 7500); }
  finally { clearTimeout(fragment); }
  assert.equal((await definition(b.connection, 7))[0].range.start.line, 7, 'the hello deadline no longer applies after authentication');
});

test('the broker keeps diagnostics without recording raw Java stderr or errors', { timeout: 15_000 }, async (t) => {
  const { socket, hello, brokerExit, logFile, pipe } = await startBroker(t);
  const worker = await connectTo(socket, hello);
  await assert.rejects(worker.connection.sendRequest('initialize', { fail: true }), { code: -32603, message: 'private initialization details' });
  await worker.connection.sendNotification('test/quit', {});
  await brokerExit;
  const log = await readFile(logFile, 'utf8');
  assert.match(log, /initialize failed/);
  assert.match(log, /JDT LS exited \(7\)/);
  assert.doesNotMatch(log, /private Java stderr|private initialization details/);
  assert.equal(log.includes(pipe), false);
});
