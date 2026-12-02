// Case controls/T2170 tests: controls/F294, controls/F292
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const load = async () => { const f = join(skill, 'scripts/lib/criterion.mjs'); assert.ok(existsSync(f), 'scripts/lib/criterion.mjs is absent'); return import(pathToFileURL(f).href); };
const ctl = (o = {}) => ({ id: 'x/CTL1', type: 'preventive', evidence: [{ kind: 'provoked', runs: 1, fail: true }], stations: [{ station: 'Integrating', mode: 'preventive' }], tests: [{ id: 'x/T1' }], ...o });
const rec = (o = {}) => ({ case: 'x/T1', x: 'provoked', run: 'h1', outcome: 'GREEN', by: 'runner', base: { run: 'b1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' }, shows: { refused: 'Integrating' }, ...o });
export const id = 'controls/T2170';
export const tests = ['controls/F294', 'controls/F292'];
export const title = 'judging-criterion.md says what a review of a control looks at per type and where the records live, SKILL.md is unchanged, and criterion.mjs imports nothing, reads nothing and leaves the evidence judge as it is';
export async function run() {
  assert.ok(existsSync(join(skill, 'references/judging-criterion.md')), 'references/judging-criterion.md is absent');
  const ref = readFileSync(join(skill, 'references/judging-criterion.md'), 'utf8');
  for (const [what, re] of [
    ['that a Case verifies and a review validates', /Test Case verifies a control[\s\S]*review validates it/i],
    ['that the records are Review\'s and the runs are Testing\'s', /records of reviews are Review's and the runs are Testing's/i],
    ['the Cases covering the criterion and not a nearby one', /Cases cover the criterion and not a nearby one/i],
    ['the criterion serving the Intent', /criterion serves the Intent/i],
    ['the preventive refusal', /preventive control, that the refusal covers the action and not a nearby one/i],
    ['the detective report', /detective control, that the report is the one the criterion needs/i],
    ['the corrective restoration', /corrective control, that the restoration is the wanted state/i],
    ['the directive guidance', /directive, that the guidance exists and is followed/i],
    ['that the reviewer is not the author of the Cases', /reviewer is not the author of the Cases/i],
    ['that a pointer is not coverage', /pointer is not coverage/i],
    ['that coverage is not the finding', /coverage is not the finding either/i],
    ['that no facts is never an empty list', /no facts is never an empty list/i],
    ['positive evidence for a directive', /directive[\s\S]*positive evidence/i],
  ]) assert.match(ref, re, `judging-criterion.md does not state ${what}`);
  assert.doesNotMatch(ref, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+|\bKAAL\b|GitHub|workflow|ruleset|pull request|hotfix|Hotfix|WIRE|Promot/, 'judging-criterion.md names a capability, a record, a control, a path or a platform');
  assert.doesNotMatch(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /judging-criterion/, 'SKILL.md names the guide: it is at its word limit and is not changed');
  assert.ok(existsSync(join(skill, 'scripts/lib/criterion.mjs')), 'scripts/lib/criterion.mjs is absent');
  const code = readFileSync(join(skill, 'scripts/lib/criterion.mjs'), 'utf8');
  assert.doesNotMatch(code, /^\s*import\s|import\(|node:|require\(|process\.|readFile|spawn/m, 'criterion.mjs imports or reads something');
  assert.deepEqual(Object.keys(await load()).sort(), ['judgeCriterion', 'validationsOf']);
  const ev = await import(pathToFileURL(join(skill, 'scripts/lib/evidence.mjs')).href);
  assert.ok(['judgeEvidence', 'computedState', 'stateLine', 'parseRecords'].every((k) => typeof ev[k] === 'function'), 'the evidence judge lost an export');
  assert.ok(!('judgeCriterion' in ev), 'the criterion judge was folded into the evidence judge');
}
