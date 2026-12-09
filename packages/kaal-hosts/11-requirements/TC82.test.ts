/*---
id: TC82
guid: 6c2bbfca-5bd9-46b7-ae1b-be07c489bee6
verifies: [d262c431-1be3-46c9-bd0c-42335c11dd64]
hosts:
  abstraction: os
target: [real]
---*/
// REQ16, programs, through the public library only: runArgv uses no shell, returns exact bytes, tells a missing program from a failing one and passes the environment; runNode and npmEntry run Node and npm without a shell.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostsError, npmEntry, runArgv, runNode } from '@kaihacksai/kaal-hosts';
import type { RunDetail } from '@kaihacksai/kaal-hosts';

const node = process.execPath;
const detail = (r: { detail?: unknown }) => r.detail as RunDetail;
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);

test('TC82 verifies REQ16: an argument with spaces and shell characters arrives unchanged, because no shell is involved', () => {
  const hostile = ['a b', '$HOME', '"quoted"', '&& echo no', '*', 'x;y|z', '%PATH%'];
  const r = runArgv(node, ['-e', 'process.stdout.write(JSON.stringify(process.argv.slice(1)))', ...hostile]);
  assert.equal(r.outcome, 'PASS');
  assert.equal(detail(r).started, true);
  assert.deepEqual(JSON.parse(detail(r).stdout.toString('utf8')), hostile);
});

test('TC82 verifies REQ16: stdout is the exact bytes, including bytes that are not UTF-8, and input arrives exactly', () => {
  const bytes = Buffer.from([0x00, 0xff, 0xfe, 0x80, 0x0d, 0x0a, 0xc3, 0x28, 0x1f, 0x8b]);
  const out = runArgv(node, ['-e', "process.stdout.write(Buffer.from(process.argv[1], 'hex'))", bytes.toString('hex')]);
  assert.ok(Buffer.isBuffer(detail(out).stdout));
  assert.deepEqual(detail(out).stdout, bytes);
  const echo = runArgv(node, ['-e', "process.stdin.pipe(process.stdout)"], { input: bytes });
  assert.deepEqual(detail(echo).stdout, bytes);
});

test('TC82 verifies REQ16: the exit status and stderr are returned, and a program that ran and failed is told apart from one that is not there', () => {
  const failed = runArgv(node, ['-e', "process.stderr.write('bad'); process.exit(7)"]);
  assert.equal(failed.outcome, 'PASS');
  assert.equal(detail(failed).started, true);
  assert.equal(detail(failed).status, 7);
  assert.equal(detail(failed).stderr.toString(), 'bad');
  const missing = runArgv('hosts-no-such-program-4f7a2c');
  assert.equal(missing.outcome, 'PASS');
  assert.equal(detail(missing).started, false);
  assert.deepEqual(codes(missing), ['program-not-found']);
});

test('TC82 verifies REQ16: the parent environment passes unchanged, and an env that is given is the whole environment; cwd is honoured', () => {
  process.env.HOSTS_TC82_PROBE = 'parent';
  const probe = "process.stdout.write(String(process.env.HOSTS_TC82_PROBE) + '|' + String(process.env.HOSTS_TC82_OWN))";
  assert.equal(detail(runArgv(node, ['-e', probe])).stdout.toString(), 'parent|undefined');
  const given = runArgv(node, ['-e', probe], { env: { HOSTS_TC82_OWN: 'own', ...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}) } });
  assert.equal(detail(given).stdout.toString(), 'undefined|own');
  const here = runArgv(node, ['-e', 'process.stdout.write(process.cwd())'], { cwd: process.cwd() });
  assert.equal(detail(here).stdout.toString(), process.cwd());
  delete process.env.HOSTS_TC82_PROBE;
});

test('TC82 verifies REQ16: an invalid invocation is a USAGE error, not a result', () => {
  assert.throws(() => runArgv('', []), (e) => e instanceof HostsError && e.code === 'USAGE');
  assert.throws(() => runArgv(node, [1 as unknown as string]), (e) => e instanceof HostsError && e.code === 'USAGE');
  assert.throws(() => runNode(''), (e) => e instanceof HostsError && e.code === 'USAGE');
});

test('TC82 verifies REQ16: runNode runs a script with the Node that is running, and npm runs through its entry with no shell', (t) => {
  const script = runNode('-e', ['process.stdout.write(process.version)']);
  assert.equal(detail(script).stdout.toString(), process.version);
  const entry = npmEntry();
  if (entry.outcome === 'UNKNOWN') { assert.deepEqual(codes(entry), ['npm-not-found']); t.skip('UNKNOWN: npm was not found next to this Node'); return; }
  assert.equal(entry.outcome, 'PASS');
  const npm = runNode((entry.detail as { entry: string }).entry, ['--version']);
  assert.equal(detail(npm).status, 0);
  assert.match(detail(npm).stdout.toString(), /^\d+\.\d+\.\d+/);
});
