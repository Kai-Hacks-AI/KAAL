// Case release/T1846 tests: release/C209. Unknown and the census. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1846';
export const tests = ['release/C209'];
export const title = 'a failed read, a missing pin and an unresolvable pin are UNKNOWN; the census names undeclared and missing rulesets';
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
  const text = JSON.stringify(census.findings);
  assert.match(text, /old promotion/, 'a live ruleset with no declaration is not named');
  assert.doesNotMatch(text, /old integration/, 'a declared legacy ruleset is reported as a finding');
  assert.match(text, /"b"|\bb\b/, 'a declared ruleset that is not live is not named');
}
