// Case release/T1937 tests: release/C234. Only the collector patterns change; no other rule or ruleset moves. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RS = join(repo, 'engineering/release-management/05-src/wiring/rulesets');
const read = (f) => JSON.parse(readFileSync(join(RS, f), 'utf8'));
export const id = 'release/T1937';
export const tests = ['release/C234'];
export const title = 'the rules of 20 and 23 and the other ruleset sources are as before; only the collector pattern is added, and controls.md names it';
export async function run() {
  const integrating = read('integrating.json'), collecting = read('collecting.json');
  assert.deepEqual(integrating.conditions.ref_name.include, ['refs/heads/kaal/**', 'refs/heads/kaal/**/*', 'refs/heads/hotfix/**', 'refs/heads/wire/**']);
  assert.deepEqual(collecting.conditions.ref_name.include, ['refs/heads/kaal/**', 'refs/heads/kaal/**/*']);
  assert.deepEqual(integrating.rules.map((r) => r.type), ['required_status_checks', 'pull_request']);
  assert.deepEqual(collecting.rules.map((r) => r.type), ['required_status_checks']);
  assert.deepEqual(read('hotfixing.json').conditions.ref_name.include, ['refs/heads/hotfix/**']);
  assert.deepEqual(read('wiring.json').conditions.ref_name.include, ['refs/heads/wire/**']);
  assert.deepEqual(read('promoting.json').conditions.ref_name.include, ['~DEFAULT_BRANCH']);
  assert.deepEqual(read('publishing.json').conditions.ref_name.include, ['refs/tags/trial-*@*']);
  const controls = readFileSync(join(RS, 'controls.md'), 'utf8');
  for (const n of ['20 - integrating', '23 - collecting']) assert.match(controls.split('\n').find((l) => l.startsWith(`| ${n} `)) ?? '', /kaal\/\*\*\/\*/, `${n}: the table does not name the collector pattern`);
}
