// Case release/T1825 tests: release/C209. Outdated pin. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1825';
export const tests = ['release/C209'];
export const title = 'a pin behind main with live equal to the pin is OUTDATED and passes; with live different it is DRIFT';
export async function run() {
  const { judgeRulesets } = await load('judge.mjs');
  const rs = (checks) => ({ name: '23 - collecting', target: 'branch', enforcement: 'active', conditions: { ref_name: { include: ['refs/heads/kaal/**'], exclude: [] } }, bypass_actors: [], rules: [{ type: 'required_status_checks', parameters: { required_status_checks: checks.map((context) => ({ context })), strict_required_status_checks_policy: false } }] });
  const facts = (live) => ({ live: { '23 - collecting': live }, declared: { '23 - collecting': rs(['verify Stages (Collecting)', 'Branching']) }, pinned: { '23 - collecting': rs(['verify Stages (Collecting)']) }, pins: { '23 - collecting': 'old' }, mainSha: 'new', problems: [], legacy: [] });
  const outdated = judgeRulesets(facts(rs(['verify Stages (Collecting)'])));
  assert.equal(outdated.verdict, 'OUTDATED', 'live equal to an older pin is not OUTDATED');
  assert.ok(outdated.findings.some((f) => /Branching/.test(JSON.stringify(f))), 'the outdated finding does not say what changed on main');
  assert.equal(judgeRulesets(facts(rs(['something else']))).verdict, 'DRIFT', 'live different from its older pin is not DRIFT');
}
