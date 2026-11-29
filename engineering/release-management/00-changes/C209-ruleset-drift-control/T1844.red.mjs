// Case release/T1844 tests: release/C209. Drift against the pin. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1844';
export const tests = ['release/C209'];
export const title = 'live equal to the pinned declaration is PASS; a live ruleset without the declared merge queue is FAIL, state drift';
export async function run() {
  const { judgeRulesets } = await load('judge.mjs');
  const q = { type: 'merge_queue', parameters: { merge_method: 'SQUASH', max_entries_to_build: 1 } };
  const rs = (rules) => ({ name: '30 - promoting', target: 'branch', enforcement: 'active', conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } }, bypass_actors: [], rules });
  const facts = (live) => ({ live: { '30 - promoting': live }, declared: { '30 - promoting': rs([q]) }, pinned: { '30 - promoting': rs([q]) }, pins: { '30 - promoting': 'aaaa' }, mainSha: 'aaaa', problems: [], legacy: [] });
  assert.equal(judgeRulesets(facts(rs([q]))).verdict, 'PASS', 'a live ruleset equal to its pin is not PASS');
  const out = judgeRulesets(facts(rs([])));
  assert.equal(out.verdict, 'FAIL', 'a missing merge queue is not FAIL');
  assert.ok(out.findings.some((f) => f.ruleset === '30 - promoting' && f.state === 'drift' && /merge_queue/.test(JSON.stringify(f))), 'the finding does not name the ruleset and the merge queue');
}
