/*---
id: TC608
guid: 9d972848-2bf6-48c6-9cb8-86417e33c4ad
verifies: [c5f5267f-b414-42e3-bd50-3a26e453d1f7]
---*/
// Change Case of CHG33: it dies with the Change. It runs the impact resolver and reads the rows it states.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = new URL('../../../../13-source/github/scripts/impact.sh', import.meta.url).pathname;
const decide = (conf: string | null, changed: string[]) => {
  const main = mkdtempSync(join(tmpdir(), 'chg33-m-')); if (conf !== null) { mkdirSync(join(main, '.kaal/config'), { recursive: true }); writeFileSync(join(main, '.kaal/config/hosts.conf'), conf); }
  const r = spawnSync('bash', [script, '--main', main, '--capability', 'hosts', ...changed], { encoding: 'utf8' });
  return JSON.parse(r.stdout.trim().split('\n').pop() ?? '{}');
};
const NAMES = ['identify hosts impact', 'open hosts releases', 'open hosts changes', 'prepare hosts', 'active hosts change', 'verify hosts change', 'verify hosts standard'];

test('GAP2: with impact, the decision lists every row of the shape by its fixed name, with runs and a reason', () => {
  const d = decide('os = linux windows macos\ngithub = fake\n', ['a.ts']);
  assert.deepEqual(d.rows.map((r: any) => r.name), NAMES);
  for (const r of d.rows) { assert.equal(typeof r.runs, 'boolean', r.name); assert.ok(r.reason, r.name + ' states why'); }
});

test('GAP2: with no impact, every row after identify is skipped and says the workflow stopped', () => {
  const d = decide(null, ['a.ts']);
  assert.deepEqual(d.rows.map((r: any) => r.name), NAMES);
  assert.equal(d.rows[0].runs, true, 'identify itself runs');
  for (const r of d.rows.slice(1)) { assert.equal(r.runs, false, r.name); assert.match(r.reason, /no impact/); }
});

test('GAP2: the open rows are information, so they are marked never required', () => {
  const d = decide('os = linux\n', ['a.ts']);
  for (const n of ['open hosts releases', 'open hosts changes']) assert.equal(d.rows.find((r: any) => r.name === n).required, false, n);
});

const decideAt = (confs: Record<string, string>, changed: string[]) => {
  const main = mkdtempSync(join(tmpdir(), 'chg33-c-'));
  for (const [p, body] of Object.entries(confs)) { mkdirSync(dirname(join(main, p)), { recursive: true }); writeFileSync(join(main, p), body); }
  const r = spawnSync('bash', [script, '--main', main, '--capability', 'hosts', ...changed], { encoding: 'utf8' });
  return JSON.parse(r.stdout.trim().split('\n').pop() ?? '{}');
};
const row = (d: any, n: string) => d.rows.find((r: any) => r.name === n);
const HOSTS = { 'packages/kaal-hosts/.kaal/config/hosts.conf': 'os = linux\n' };

test('GAP2 (amendment 1): the active Changes are the current Change contexts of the delivery: zero, one or several', () => {
  const none = decideAt(HOSTS, ['packages/kaal-hosts/a.ts']);
  assert.deepEqual(none.changes, []); assert.equal(row(none, 'active hosts change').runs, false);
  const many = decideAt(HOSTS, ['packages/kaal-hosts/02-changes/CHG7/plan.md', 'packages/kaal-hosts/02-changes/CHG8/gaps/g.md', 'packages/kaal-hosts/a.ts']);
  assert.deepEqual(many.changes.map((c: any) => c.id).sort(), ['CHG7', 'CHG8']);
  for (const c of many.changes) { assert.equal(c.relevant, true); assert.equal(c.scope, 'packages/kaal-hosts'); assert.match(c.folder, /02-changes\/CHG[78]$/); }
  for (const n of ['active hosts change', 'verify hosts change']) { const r = row(many, n); assert.equal(r.runs, true); assert.match(r.reason, /CHG7/); assert.match(r.reason, /CHG8/); }
});

test('GAP2 (amendment 1): a Change that no conf of the capability covers is carried but not relevant, and does not start the change rows', () => {
  const d = decideAt(HOSTS, ['packages/kaal-shares/02-changes/CHG1/plan.md', 'packages/kaal-hosts/a.ts']);
  assert.equal(d.impact, true);
  assert.deepEqual(d.changes.map((c: any) => [c.id, c.relevant]), [['CHG1', false]]);
  assert.equal(row(d, 'active hosts change').runs, false);
  assert.equal(row(d, 'verify hosts change').runs, false);
});
