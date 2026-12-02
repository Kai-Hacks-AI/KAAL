// Case controls/T2167 tests: controls/F292
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const load = async () => { const f = join(skill, 'scripts/lib/criterion.mjs'); assert.ok(existsSync(f), 'scripts/lib/criterion.mjs is absent'); return import(pathToFileURL(f).href); };
const ctl = (o = {}) => ({ id: 'x/CTL1', type: 'preventive', evidence: [{ kind: 'provoked', runs: 1, fail: true }], stations: [{ station: 'Integrating', mode: 'preventive' }], tests: [{ id: 'x/T1' }], ...o });
const rec = (o = {}) => ({ case: 'x/T1', x: 'provoked', run: 'h1', outcome: 'GREEN', by: 'runner', base: { run: 'b1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' }, shows: { refused: 'Integrating' }, ...o });
export const id = 'controls/T2167';
export const tests = ['controls/F292'];
export const title = 'a provoked failure shows what the type promises: the refusal at a declared preventive station, the report, the restored state; a run without it is incomplete, and a preventive control with no station is boundary-unnamed';
export async function run() {
  const { judgeCriterion } = await load();
  const one = (c, shows) => judgeCriterion(c, [rec({ shows })]);
  const prev = ctl();
  assert.equal(one(prev, { refused: 'Integrating' }).verdict, 'PASS', 'a refusal at a declared station did not count');
  for (const shows of [{ refused: 'Promoting' }, {}, undefined, { reported: 'finding' }]) {
    const v = one(prev, shows);
    assert.equal(v.verdict, 'UNKNOWN', `a preventive run showing ${JSON.stringify(shows)} counted`);
    assert.deepEqual(v.incomplete.map((r) => r.lacks), [['shows']], 'it was not listed as incomplete for shows');
  }
  const bare = ctl({ stations: [{ station: 'Integrating', mode: 'detective' }] });
  assert.equal(judgeCriterion(bare, [rec()]).reason, 'boundary-unnamed', 'a preventive control with no preventive station was judged');
  assert.equal(judgeCriterion(ctl({ stations: [] }), [rec()]).reason, 'boundary-unnamed');
  const det = ctl({ type: 'detective', stations: [] });
  assert.equal(one(det, { reported: 'finding F1' }).verdict, 'PASS', 'a report did not count');
  for (const shows of [{}, { reported: '' }, { refused: 'Integrating' }]) assert.equal(one(det, shows).verdict, 'UNKNOWN', `a detective run showing ${JSON.stringify(shows)} counted`);
  const cor = ctl({ type: 'corrective', stations: [] });
  assert.equal(one(cor, { restored: 'the baseline' }).verdict, 'PASS', 'a restoration did not count');
  for (const shows of [{}, { restored: ' ' }, { reported: 'x' }]) assert.equal(one(cor, shows).verdict, 'UNKNOWN', `a corrective run showing ${JSON.stringify(shows)} counted`);
  assert.equal(judgeCriterion(ctl({ evidence: [{ kind: 'fixture', runs: 1, fail: false }] }), [rec({ x: 'fixture' })]).reason, 'no-fail-kind', 'a non-directive control with no failure kind was judged');
  assert.equal(judgeCriterion(ctl({ evidence: [{ kind: 'provoked', runs: 2, fail: true }] }), [rec()]).reason, 'below-minimum', 'one run met a minimum of two');
}
