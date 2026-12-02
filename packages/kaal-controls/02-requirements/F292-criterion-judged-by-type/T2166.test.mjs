// Case controls/T2166 tests: controls/F292
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const load = async () => { const f = join(skill, 'scripts/lib/criterion.mjs'); assert.ok(existsSync(f), 'scripts/lib/criterion.mjs is absent'); return import(pathToFileURL(f).href); };
const ctl = (o = {}) => ({ id: 'x/CTL1', type: 'preventive', evidence: [{ kind: 'provoked', runs: 1, fail: true }], stations: [{ station: 'Integrating', mode: 'preventive' }], tests: [{ id: 'x/T1' }], ...o });
const rec = (o = {}) => ({ case: 'x/T1', x: 'provoked', run: 'h1', outcome: 'GREEN', by: 'runner', base: { run: 'b1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' }, shows: { refused: 'Integrating' }, ...o });
export const id = 'controls/T2166';
export const tests = ['controls/F292'];
export const title = 'a provoked failure counts only when its base names a mechanism that is neither a Case nor a fixture, and a run without one is listed as incomplete and never counted';
export async function run() {
  const { judgeCriterion } = await load();
  const j = (base, c = ctl()) => judgeCriterion(c, [rec({ base: { run: 'b1', outcome: 'RED', ...base } })]);
  assert.equal(j({ without: 'packages/x/scripts/guard.mjs' }).verdict, 'PASS', 'a base without the mechanism did not count');
  for (const without of ['packages/x/02-requirements/F1/T9.test.mjs', 'packages/x/02-requirements/F1/T9.red.mjs', 'packages/x/test/fixtures/pr.json', 'T9.test.mjs']) {
    const v = j({ without });
    assert.equal(v.verdict, 'UNKNOWN', `a base without ${without} counted`);
    assert.deepEqual(v.incomplete.map((r) => r.lacks), [['without']], 'the run was not listed as incomplete with what it lacks');
  }
  const none = judgeCriterion(ctl(), [rec({ base: { run: 'b1', outcome: 'RED' } })]);
  assert.equal(none.verdict, 'UNKNOWN', 'a base that names no mechanism counted');
  assert.equal(none.reason, 'incomplete');
  assert.deepEqual(j({ without: 'packages/x/scripts/guard.mjs' }).incomplete, [], 'a complete run was listed as incomplete');
  assert.equal(judgeCriterion(ctl(), [rec({ base: { run: 'h1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' } })]).verdict, 'UNKNOWN', 'a run that is its own base counted');
  assert.equal(judgeCriterion(ctl(), [rec({ by: '' })]).verdict, 'UNKNOWN', 'an unrecorded run counted');
  for (const bad of [null, undefined, 'x', {}, { id: 'x/CTL1' }]) assert.equal(judgeCriterion(bad, [])?.reason, 'could-not-judge', 'a bad control was judged');
  assert.equal(judgeCriterion(ctl(), 'x').reason, 'could-not-judge', 'records that are not a list were judged');
}
