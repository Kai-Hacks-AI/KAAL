// Case engineering/T2342 tests: engineering/F282
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2342';
export const tests = ['engineering/F282'];
export const title = 'the consumer setup names main and the collector pattern as targets, Guard declares Verify Auto-Merge Armed as a CI check, and the Control record is detective';
export async function run() {
  const setup = join(repo, 'engineering/14-operations/controls/auto-merge-armed.json');
  assert.ok(existsSync(setup), 'engineering/14-operations/controls/auto-merge-armed.json does not exist');
  const j = JSON.parse(readFileSync(setup, 'utf8'));
  assert.equal(j.schema, 'kaal-engineering/auto-merge-armed@1');
  assert.deepEqual([...j.targets].sort(), ['kaal/**', 'main']);
  const decl = join(repo, '.kaal/config/guard/Auto-Merge-Armed.md');
  assert.ok(existsSync(decl), '.kaal/config/guard/Auto-Merge-Armed.md does not exist');
  const t = readFileSync(decl, 'utf8');
  assert.match(t, /^type: Guard\/Check$/m);
  assert.match(t, /^command: .*engineering\/14-operations\/controls\/auto-merge-armed\.mjs/m);
  assert.match(t, /^runs: \[[^\]]*\bci\b[^\]]*\]$/m);
  const rec = join(repo, 'engineering/14-operations/controls/CTL3-verify-auto-merge-armed/CTL3.md');
  assert.ok(existsSync(rec), 'the CTL3 record does not exist');
  const r = readFileSync(rec, 'utf8');
  assert.match(r, /^type: detective$/m);
  assert.match(r, /^stations: \[.*\]$/m);
}
