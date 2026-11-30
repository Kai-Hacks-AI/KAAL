// Case release/T2007 tests: release/C254. The judge reads a Publishing declaration with several rules. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { GOOD, judge } from '../C35-stages/helper.mjs';
export const id = 'release/T2007';
export const tests = ['release/C254'];
export const title = 'verify Stages judges a Publishing declaration with several rules, in any order, and fails a missing or an added rule';
const withRules = (g, types) => { g.rulesets.Publishing = { ...g.rulesets.Publishing, rules: types.map((type) => ({ type })) }; return g; };
export async function run() {
  const { judge: j } = await judge();
  const four = ['creation', 'update', 'deletion', 'non_fast_forward'];
  const decl = (g) => { g.stages.stages.find((s) => s.name === 'Publishing').rules = four; return g; };
  const good = withRules(decl(GOOD()), ['non_fast_forward', 'deletion', 'creation', 'update']);
  assert.equal(j(good).kind, 'pass', JSON.stringify(j(good).findings));
  for (const types of [four.slice(1), [...four, 'required_signatures']]) {
    const out = j(withRules(decl(GOOD()), types));
    assert.equal(out.kind, 'fail');
    assert.ok(out.findings.some((f) => /Publishing: the rules must be/.test(f.message)), `rules ${types} are not reported`);
  }
}
