// Case controls/T2169 tests: controls/F294
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const load = async () => { const f = join(skill, 'scripts/lib/criterion.mjs'); assert.ok(existsSync(f), 'scripts/lib/criterion.mjs is absent'); return import(pathToFileURL(f).href); };
const ctl = (o = {}) => ({ id: 'x/CTL1', type: 'preventive', evidence: [{ kind: 'provoked', runs: 1, fail: true }], stations: [{ station: 'Integrating', mode: 'preventive' }], tests: [{ id: 'x/T1' }], ...o });
const rec = (o = {}) => ({ case: 'x/T1', x: 'provoked', run: 'h1', outcome: 'GREEN', by: 'runner', base: { run: 'b1', outcome: 'RED', without: 'packages/x/scripts/guard.mjs' }, shows: { refused: 'Integrating' }, ...o });
export const id = 'controls/T2169';
export const tests = ['controls/F294'];
export const title = 'the reviews that point at a control are shown as plain facts, with no coverage and no verdict, no facts is never an empty list, and the verdict of the criterion is the same with and without them';
export async function run() {
  const { validationsOf, judgeCriterion } = await load();
  const c = ctl();
  const facts = { items: [{ id: 'RV1', validates: 'x/CTL1', result: { applies: true } }, { id: 'RV2', validates: 'x/CTL1', result: { applies: false } }, { id: 'RV3', validates: 'x/CTL1' }, { id: 'RV4', validates: 'x/CTL2', result: { applies: true } }] };
  const v = validationsOf(c, facts);
  assert.deepEqual(v, { id: 'x/CTL1', known: true, pointing: ['RV1', 'RV2', 'RV3'], applying: ['RV1'], awaiting: ['RV2', 'RV3'] });
  for (const k of ['covered', 'complete', 'partial', 'satisfied', 'verdict', 'coverage', 'validated']) assert.ok(!(k in v), `the answer carries ${k}`);
  assert.deepEqual(validationsOf(c, { items: [] }), { id: 'x/CTL1', known: true, pointing: [], applying: [], awaiting: [] }, 'a verified empty answer is not an empty answer');
  for (const bad of [undefined, null, {}, [], 'x', { items: 'x' }, { items: [{ id: 'RV1' }] }, { items: [{ id: 'RV1', validates: 'x/CTL1', result: { applies: 'yes' } }] }]) {
    const u = validationsOf(c, bad);
    assert.equal(u.known, false, `facts ${JSON.stringify(bad)} were read as known`);
    assert.ok(!('pointing' in u) && !('applying' in u) && !('awaiting' in u), 'no facts was read as an empty list');
  }
  const records = [rec()];
  assert.deepEqual(judgeCriterion(c, records), judgeCriterion(c, records), 'the verdict is not deterministic');
  const before = judgeCriterion(c, records);
  validationsOf(c, facts);
  assert.deepEqual(judgeCriterion(c, records), before, 'reading the reviews changed the verdict of the criterion');
}
