// Case release/T1936 tests: release/C234. The stage declaration and the ruleset sources agree on the collector patterns, and verify Stages judges it. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { GOOD, judge } from '../C35-stages/helper.mjs';
export const id = 'release/T1936';
export const tests = ['release/C234'];
export const title = 'verify Stages passes the declared collector patterns and fails a source that holds only kaal/**';
export async function run() {
  const { judge: j } = await judge();
  const good = GOOD();
  assert.ok(good.stages.stages.find((s) => s.name === 'Integrating').targets.includes('kaal/**/*'), 'the declaration lacks the collector pattern');
  assert.equal(j(good).kind, 'pass', JSON.stringify(j(good).findings));
  const old = GOOD();
  old.rulesets.Collecting = { ...old.rulesets.Collecting, conditions: { ...old.rulesets.Collecting.conditions, ref_name: { include: ['refs/heads/kaal/**'], exclude: [] } } };
  const out = j(old);
  assert.equal(out.kind, 'fail');
  assert.ok(out.findings.some((f) => /Collecting: the refs are/.test(f.message)), 'the old pattern is not reported');
}
