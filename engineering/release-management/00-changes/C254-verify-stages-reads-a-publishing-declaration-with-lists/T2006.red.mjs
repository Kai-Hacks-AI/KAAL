// Case release/T2006 tests: release/C254. The judge reads a Publishing declaration with several targets. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { GOOD, judge } from '../C35-stages/helper.mjs';
export const id = 'release/T2006';
export const tests = ['release/C254'];
export const title = 'verify Stages judges a Publishing declaration with several tag patterns, in order';
export async function run() {
  const { judge: j } = await judge();
  const good = GOOD();
  const pub = good.stages.stages.find((s) => s.name === 'Publishing');
  pub.targets = [pub.target, '@kaihacksai/*@*'];
  good.rulesets.Publishing = { ...good.rulesets.Publishing, conditions: { ...good.rulesets.Publishing.conditions, ref_name: { exclude: [], include: pub.targets.map((t) => `refs/tags/${t}`) } } };
  assert.equal(j(good).kind, 'pass', JSON.stringify(j(good).findings));
  const one = GOOD();
  const p1 = one.stages.stages.find((s) => s.name === 'Publishing');
  p1.targets = [p1.target, '@kaihacksai/*@*'];
  const out = j(one);
  assert.equal(out.kind, 'fail');
  assert.ok(out.findings.some((f) => /Publishing: the tag pattern is not the agreed one/.test(f.message)), 'a source with fewer patterns than declared is not reported');
}
