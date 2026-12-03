// Case controls/T2321 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2321';
export const tests = ['controls/F312'];
export const title = 'judgeDefinitionConformance is PASS for a Definition that supplies a suitable Control for each required role, and FAIL, naming each problem, for a missing required role, a Control of the wrong type, a Control that does not claim to achieve what its role requires, a role the Template does not declare (unless additional), a configuration name that is not permitted, a value that is not allowed, and a workflow of the Definition\'s own';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const tpl = (o = {}) => ({ id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge', 'act'], roles: [{ role: 'r1', required: true, achieves: 'x-is-checked', type: 'detective' }, { role: 'r2', required: false, achieves: 'y-is-done', type: 'preventive' }], configuration: [{ name: 'c1', allowed: ['x', 'y'] }, { name: 'c2' }], additional: false, ...o });
  const def = (o = {}) => ({ id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: { c1: 'x' }, ...o });
  const inv = [{ id: 'CTL9', type: 'detective', description: 'It reveals that x-is-checked.', valid: true }, { id: 'CTL8', type: 'preventive', description: 'It reveals that y-is-done and other.', valid: true }, { id: 'CTL7', type: 'preventive', description: 'It reveals that unrelated.', valid: true }, { id: 'CTL6', type: 'detective', description: 'It reveals nothing relevant.', valid: true }];
  const j = (definition, template = tpl(), controls = inv) => judgeDefinitionConformance({ definition, template, declarations: controls });
  assert.equal(j(def()).verdict, 'PASS'); assert.deepEqual(j(def()).problems, []);
  assert.equal(j(def({ controls: [{ role: 'r1', control: 'CTL9' }, { role: 'r2', control: 'CTL8' }], configuration: { c1: 'y', c2: 'anything' } })).verdict, 'PASS', 'an optional role and any-text configuration conform');
  const fail = (d, t, frag) => { const r = j(d, t); assert.equal(r.verdict, 'FAIL', frag); assert.ok(r.problems.some((p) => p.includes(frag)), `${frag} not named in ${JSON.stringify(r.problems)}`); };
  fail(def({ controls: [{ role: 'r2', control: 'CTL8' }] }), undefined, 'r1');
  fail(def({ controls: [{ role: 'r1', control: 'CTL8' }] }), undefined, 'type');
  fail(def({ controls: [{ role: 'r1', control: 'CTL6' }] }), undefined, 'achieve');
  fail(def({ controls: [{ role: 'r1', control: 'CTL9' }, { role: 'r2', control: 'CTL7' }] }), undefined, 'achieve');
  fail(def({ controls: [{ role: 'r1', control: 'CTL9' }, { role: 'r9', control: 'CTL8' }] }), undefined, 'r9');
  assert.equal(j(def({ controls: [{ role: 'r1', control: 'CTL9' }, { role: 'r9', control: 'CTL8' }] }), tpl({ additional: true })).verdict, 'PASS', 'a role beyond the Template is allowed when the Template permits variation');
  fail(def({ configuration: { c1: 'x', c7: 'x' } }), undefined, 'c7');
  fail(def({ configuration: { c1: 'z' } }), undefined, 'c1');
  fail(def({ workflow: ['skip'] }), undefined, 'workflow');
  assert.equal(j(def({ controls: [], configuration: { c9: 'q' }, workflow: [] })).verdict, 'UNKNOWN', 'an invalid Definition is UNKNOWN, not FAIL');
  const two = j(def({ controls: [{ role: 'r1', control: 'CTL8' }, { role: 'r9', control: 'CTL8' }], configuration: { c1: 'z' } })); assert.equal(two.verdict, 'FAIL'); assert.ok(two.problems.length >= 3, 'each problem is named');
  const arbitrary = j(def({ controls: [{ role: 'r1', control: 'anything-at-all' }] })); assert.notEqual(arbitrary.verdict, 'PASS', 'an arbitrary identifier is not a suitable Control');
  const labelled = judgeDefinitionConformance({ definition: def(), template: tpl(), controls: [{ id: 'CTL9', type: 'detective', achieves: ['x-is-checked'] }], declarations: [{ id: 'CTL9', type: 'detective', description: 'It reveals a stale lock.', valid: true }] });
  assert.equal(labelled.verdict, 'FAIL', 'caller-supplied labels that match do not outweigh a declaration with a different purpose'); assert.ok(labelled.problems.some((p) => p.includes('achieve')), JSON.stringify(labelled.problems));
  const retyped = judgeDefinitionConformance({ definition: def(), template: tpl(), controls: [{ id: 'CTL9', type: 'detective', achieves: ['x-is-checked'] }], declarations: [{ id: 'CTL9', type: 'preventive', description: 'It reveals that x-is-checked.', valid: true }] });
  assert.equal(retyped.verdict, 'FAIL', 'the declared type is authoritative, not the label'); assert.ok(retyped.problems.some((p) => p.includes('type')));
  assert.equal(judgeDefinitionConformance({ definition: def(), template: tpl(), declarations: [{ id: 'CTL9', type: 'detective', description: 'IT  reveals that   X-is-checked.', valid: true }] }).verdict, 'PASS', 'the purpose is read from the declaration, case and spacing aside');
  assert.equal(judgeDefinitionConformance({ definition: def(), template: tpl(), declarations: [{ id: 'CTL9', type: 'detective', description: 'It reveals that x-ish things happen.', valid: true }] }).verdict, 'FAIL', 'a part of the purpose is not the purpose');
}
