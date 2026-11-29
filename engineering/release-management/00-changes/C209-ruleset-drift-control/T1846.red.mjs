// Case release/T1846 tests: release/C209. Unknown and the census. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1846';
export const tests = ['release/C209'];
export const title = 'a failed read, a missing pin and an unresolvable pin are UNKNOWN; the census keeps a legacy ruleset visible and reports an undeclared and a missing one';
export async function run() {
  const { judgeRulesets } = await load('judge.mjs');
  const r = (name) => ({ name, target: 'branch', enforcement: 'active', conditions: { ref_name: { include: [], exclude: [] } }, bypass_actors: [], rules: [] });
  const base = () => ({ live: { a: r('a') }, declared: { a: r('a') }, pinned: { a: r('a') }, pins: { a: 'x' }, mainSha: 'x', problems: [], legacy: [] });
  const withProblem = judgeRulesets({ ...base(), problems: ['detail of 7: 403'] });
  assert.equal(withProblem.verdict, 'UNKNOWN', 'a read problem is not UNKNOWN');
  assert.match(JSON.stringify(withProblem.findings), /403/, 'UNKNOWN does not carry its cause');
  assert.equal(judgeRulesets({ ...base(), pins: {} }).verdict, 'UNKNOWN', 'a missing pin is not UNKNOWN');
  assert.equal(judgeRulesets({ ...base(), pinned: {} }).verdict, 'UNKNOWN', 'an unresolvable pin is not UNKNOWN');
  const census = judgeRulesets({ ...base(), live: { a: r('a'), 'old promotion': r('old promotion'), 'old integration': r('old integration') }, legacy: ['old integration'], declared: { a: r('a'), b: r('b') }, pinned: { a: r('a'), b: r('b') }, pins: { a: 'x', b: 'x' } });
  const by = (name) => census.findings.find((f) => f.ruleset === name);
  assert.equal(by('old promotion')?.state, 'undeclared', 'a live ruleset that is neither declared nor legacy is not undeclared');
  assert.equal(by('old integration')?.state, 'legacy', 'a known legacy ruleset is excluded or not distinguished');
  assert.equal(by('b')?.state, 'missing', 'a declared ruleset that is not live is not missing');
  assert.equal(census.verdict, 'FAIL', 'an undeclared live ruleset does not fail the set');
  const onlyLegacy = judgeRulesets({ ...base(), live: { a: r('a'), 'old integration': r('old integration') }, legacy: ['old integration'] });
  assert.equal(onlyLegacy.verdict, 'REPORT', 'a legacy ruleset alone is not REPORT');
  assert.equal(onlyLegacy.findings.find((f) => f.ruleset === 'old integration')?.state, 'legacy', 'the legacy ruleset is not visible');
}
