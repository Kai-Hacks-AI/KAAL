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

const script = new URL('../../../wiring/workflows/impact.sh', import.meta.url).pathname;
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
