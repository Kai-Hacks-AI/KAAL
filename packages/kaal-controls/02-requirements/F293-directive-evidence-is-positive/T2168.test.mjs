// Case controls/T2168 tests: controls/F293
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const load = async () => { const f = join(skill, 'scripts/lib/criterion.mjs'); assert.ok(existsSync(f), 'scripts/lib/criterion.mjs is absent'); return import(pathToFileURL(f).href); };
const ctl = (o = {}) => ({ id: 'x/CTL1', type: 'preventive', evidence: [{ kind: 'provoked', runs: 1, fail: true }], stations: [{ station: 'Integrating', mode: 'preventive' }], tests: [{ id: 'x/T1' }], ...o });
const rec = (o = {}) => ({ case: 'x/T1', x: 'provoked', run: 'h1', outcome: 'GREEN', by: 'runner', base: { run: 'b1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' }, shows: { refused: 'Integrating' }, ...o });
const item = (o = {}) => { const f = { id: 'demo/CTL1', title: 'guidance exists', description: 'The guidance is present and followed.', type: 'directive', status: 'running', has: '[demo/I1]', ...o }; return '---\n' + Object.entries(f).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
export const id = 'controls/T2168';
export const tests = ['controls/F293'];
export const title = 'a directive declares positive evidence without a failure entry and is judged on it, a directive with no positive kind is unknown, and every other type still declares a failure entry';
export async function run() {
  const { findControls } = await import(pathToFileURL(join(skill, 'scripts/lib/find-controls.mjs')).href);
  const one = (o) => findControls([{ path: 'x/CTL1.md', text: item(o) }]).controls[0];
  const d = one({ evidence: '[followed:2, present:1]' });
  assert.equal(d.valid, true, 'a directive with positive evidence only was refused');
  assert.deepEqual(d.evidence, [{ kind: 'followed', runs: 2, fail: false }, { kind: 'present', runs: 1, fail: false }]);
  assert.equal(one({ evidence: '[followed:2, present:1:fail]' }).valid, true, 'a directive with a failure entry was refused');
  for (const type of ['preventive', 'detective', 'corrective']) {
    const c = one({ type, evidence: '[followed:2]' });
    assert.equal(c.valid, false, `a ${type} control with no failure entry passed`);
    assert.equal(c.problems[0].field, 'evidence');
  }
  const { judgeCriterion } = await load();
  const dir = { id: 'x/CTL1', type: 'directive', stations: [], tests: [{ id: 'x/T1' }], evidence: [{ kind: 'followed', runs: 2, fail: false }, { kind: 'present', runs: 1, fail: false }] };
  const g = (kind, run) => ({ case: 'x/T1', x: kind, run, outcome: 'GREEN', by: 'runner' });
  assert.equal(judgeCriterion(dir, [g('followed', 1), g('followed', 2), g('present', 1)]).verdict, 'PASS', 'positive evidence did not pass');
  assert.equal(judgeCriterion(dir, [g('followed', 1), g('followed', 1), g('present', 1)]).reason, 'below-minimum', 'one run counted twice');
  assert.equal(judgeCriterion(dir, [g('followed', 1), g('followed', 2)]).verdict, 'UNKNOWN', 'a missing positive kind passed');
  assert.equal(judgeCriterion(dir, [{ ...g('followed', 1), outcome: 'RED' }, g('followed', 2), g('present', 1)]).verdict, 'UNKNOWN', 'a RED run counted');
  const onlyFail = judgeCriterion({ ...dir, evidence: [{ kind: 'provoked', runs: 1, fail: true }] }, [g('provoked', 1)]);
  assert.equal(onlyFail.reason, 'no-positive-evidence', 'a directive with only a failure kind was judged');
  const both = judgeCriterion({ ...dir, evidence: [...dir.evidence, { kind: 'provoked', runs: 1, fail: true }] }, [g('followed', 1), g('followed', 2), g('present', 1)]);
  assert.equal(both.verdict, 'PASS', 'a failure kind that is not applicable blocked a directive');
  assert.deepEqual(both.notApplicable, ['provoked'], 'the failure kind of a directive was not listed as not applicable');
}
