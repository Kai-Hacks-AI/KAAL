/*---
id: TC607
guid: 3e25746e-2add-48bb-b687-9ee977cdf2da
verifies: [cd8febbe-488d-48e8-949b-22a648e18d9b]
---*/
// Change Case of CHG33: it dies with the Change. It runs the impact resolver on small repositories.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = new URL('../../../../13-source/github/scripts/impact.sh', import.meta.url).pathname;
// A main checkout with the given confs (path relative to the checkout), and a delivery head that may carry its own conf.
const resolve = (confs: Record<string, string>, changed: string[], cap = 'hosts', head: Record<string, string> = {}) => {
  const main = mkdtempSync(join(tmpdir(), 'chg33-main-')); const headDir = mkdtempSync(join(tmpdir(), 'chg33-head-'));
  for (const [p, body] of Object.entries(confs)) { mkdirSync(dirname(join(main, p)), { recursive: true }); writeFileSync(join(main, p), body); }
  for (const [p, body] of Object.entries(head)) { mkdirSync(dirname(join(headDir, p)), { recursive: true }); writeFileSync(join(headDir, p), body); }
  const r = spawnSync('bash', [script, '--main', main, '--capability', cap, ...changed], { cwd: headDir, encoding: 'utf8' });
  let decision: any; try { decision = JSON.parse(r.stdout.trim().split('\n').pop() ?? ''); } catch { /* none */ }
  return { status: r.status, decision, out: r.stderr + r.stdout };
};

test('GAP1: a capability without a conf has no impact, and says why', () => {
  const r = resolve({}, ['packages/kaal-hosts/x.ts']);
  assert.equal(r.status, 0, r.out); assert.equal(r.decision.impact, false); assert.match(r.decision.reason, /no conf/);
});

test('GAP1: a conf at the root means always on; a conf in a subfolder means the changed paths decide', () => {
  const root = resolve({ '.kaal/config/hosts.conf': 'os = linux windows macos\ngithub = fake\n' }, ['docs/readme.md']);
  assert.equal(root.decision.impact, true, 'root: always on');
  assert.deepEqual(root.decision.targets, { os: ['linux', 'windows', 'macos'], github: ['fake'] });
  const sub = { 'packages/kaal-hosts/.kaal/config/hosts.conf': 'os = linux\n' };
  assert.equal(resolve(sub, ['packages/kaal-hosts/13-source/a.ts']).decision.impact, true, 'a path under the folder has impact');
  assert.equal(resolve(sub, ['packages/kaal-shares/a.ts', 'docs/x.md']).decision.impact, false, 'paths elsewhere have none');
});

test('GAP1: the nearest conf above a path wins', () => {
  const confs = { '.kaal/config/hosts.conf': 'os = linux windows macos\n', 'packages/kaal-hosts/.kaal/config/hosts.conf': 'os = linux\n' };
  assert.deepEqual(resolve(confs, ['packages/kaal-hosts/a.ts']).decision.targets, { os: ['linux'] });
});

test('GAP1: a conf is read from main and never from the delivery being judged', () => {
  const r = resolve({}, ['packages/kaal-hosts/a.ts'], 'hosts', { '.kaal/config/hosts.conf': 'os = linux\n' });
  assert.equal(r.decision.impact, false, 'a conf added by the delivery itself does not switch anything on');
});

test('GAP1: a conf that cannot be read as key = value lines is UNKNOWN, never a silent no', () => {
  const r = resolve({ '.kaal/config/hosts.conf': 'this is not a conf\n' }, ['a.ts']);
  assert.equal(r.status, 2, 'UNKNOWN exits 2'); assert.equal(r.decision.impact, null);
});

test('GAP1: another capability\'s conf has no bearing', () => {
  assert.equal(resolve({ '.kaal/config/shares.conf': 'os = linux\n' }, ['a.ts'], 'hosts').decision.impact, false);
});

test('GAP1 (amendment 1): every changed path takes its own nearest conf, and all applicable configurations and targets are accounted for', () => {
  const confs = { '.kaal/config/hosts.conf': 'os = linux windows\n', 'packages/a/.kaal/config/hosts.conf': 'os = linux\ngithub = fake\n', 'packages/b/.kaal/config/hosts.conf': 'os = macos\n' };
  const d = resolve(confs, ['packages/a/x.ts', 'packages/b/y.ts', 'docs/z.md']).decision;
  assert.equal(d.impact, true);
  assert.deepEqual(d.configs.map((c: any) => c.folder).sort(), ['.', 'packages/a', 'packages/b'], 'every applicable conf is listed, not the first');
  assert.deepEqual(d.configs.find((c: any) => c.folder === 'packages/a').paths, ['packages/a/x.ts']);
  assert.deepEqual([...d.targets.os].sort(), ['linux', 'macos', 'windows'], 'the targets are the union per key');
  assert.deepEqual(d.targets.github, ['fake']);
});

test('GAP1 (amendment 1): a path without a conf contributes nothing, so a delivery that no conf covers has no impact', () => {
  const sub = { 'packages/a/.kaal/config/hosts.conf': 'os = linux\n' };
  assert.equal(resolve(sub, ['packages/b/y.ts']).decision.impact, false);
  const d = resolve(sub, ['packages/a/x.ts', 'packages/b/y.ts']).decision;
  assert.deepEqual(d.configs.map((c: any) => c.folder), ['packages/a'], 'only the covering conf is listed');
});
