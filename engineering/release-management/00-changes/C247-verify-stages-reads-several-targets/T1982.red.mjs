// Case release/T1982 tests: release/C247. The judge reads a part's `targets` when it declares them. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { GOOD, judge } from '../C35-stages/helper.mjs';
export const id = 'release/T1982';
export const tests = ['release/C247'];
export const title = 'verify Stages judges a part that declares several targets, and a part with only target as before';
const withPatterns = (r, include) => ({ ...r, conditions: { ...r.conditions, ref_name: { include, exclude: [] } } });
export async function run() {
  const { judge: j } = await judge();
  const plain = GOOD();
  assert.equal(j(plain).kind, 'pass', JSON.stringify(j(plain).findings));
  const two = GOOD();
  const part = two.stages.stages.find((s) => s.name === 'Integrating').parts.find((p) => p.name === 'Collecting');
  part.targets = [part.target, `${part.target}/*`];
  two.rulesets.Collecting = withPatterns(two.rulesets.Collecting, part.targets.map((t) => `refs/heads/${t}`));
  assert.equal(j(two).kind, 'pass', JSON.stringify(j(two).findings));
  const one = GOOD();
  const p1 = one.stages.stages.find((s) => s.name === 'Integrating').parts.find((p) => p.name === 'Collecting');
  p1.targets = [p1.target, `${p1.target}/*`];
  const out = j(one);
  assert.equal(out.kind, 'fail');
  assert.ok(out.findings.some((f) => /Collecting: the refs are/.test(f.message)), 'a source holding fewer patterns than declared is not reported');
}
