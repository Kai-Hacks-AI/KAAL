// Case controls/T2322 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2322';
export const tests = ['controls/F312'];
export const title = 'judgeDefinitionConformance is UNKNOWN, never PASS, when the Template, the Definition or the inventory is missing or invalid, when the Definition names another Template or another revision of it, or when a Control the Definition supplies has no suitability evidence in the inventory; a known FAIL is not hidden by missing evidence; and it never throws';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const tpl = { id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge'], roles: [{ role: 'r1', required: true, achieves: 'x-is-checked', type: 'detective' }], configuration: [{ name: 'c', allowed: ['x'] }], additional: false };
  const def = { id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: {} };
  const inv = [{ id: 'CTL9', type: 'detective', description: 'It reveals that x-is-checked.', valid: true }];
  assert.equal(judgeDefinitionConformance({ definition: def, template: tpl, declarations: inv }).verdict, 'PASS');
  for (const [d, t, c] of [[def, undefined, inv], [undefined, tpl, inv], [null, null, null], [{}, tpl, inv], [def, {}, inv], ['x', tpl, inv], [def, 'x', inv], [def, { ...tpl, roles: [] }, inv], [{ ...def, template: { id: 't2', revision: 'v1' } }, tpl, inv], [{ ...def, template: { id: 't1', revision: 'v2' } }, tpl, inv], [{ ...def, template: undefined }, tpl, inv], [def, tpl, undefined], [def, tpl, null], [def, tpl, 'x'], [def, tpl, [null]], [def, tpl, [{ id: 'CTL9' }]]]) {
    const r = judgeDefinitionConformance({ definition: d, template: t, declarations: c });
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify([d, t, c])); assert.equal(typeof r.cause, 'string'); assert.notEqual(r.cause, '');
  }
  for (const c of [[], [{ id: 'CTL1', type: 'detective', description: 'It reveals that x-is-checked.', valid: true }]]) {
    const r = judgeDefinitionConformance({ definition: def, template: tpl, declarations: c });
    assert.equal(r.verdict, 'UNKNOWN', 'a Control without suitability evidence is not suitable'); assert.match(r.cause, /suitab/);
  }
  const mixed = judgeDefinitionConformance({ definition: { ...def, configuration: { c: 'z' } }, template: tpl, declarations: [] });
  assert.equal(mixed.verdict, 'FAIL', 'a known FAIL is not hidden by missing evidence'); assert.ok(mixed.problems.some((p) => p.includes('c')));
  assert.equal(judgeDefinitionConformance().verdict, 'UNKNOWN'); assert.equal(judgeDefinitionConformance({}).verdict, 'UNKNOWN');
  const labelsOnly = judgeDefinitionConformance({ definition: def, template: tpl, controls: [{ id: 'CTL9', type: 'detective', achieves: ['x-is-checked'] }] });
  assert.equal(labelsOnly.verdict, 'UNKNOWN', 'caller-supplied labels are not evidence: only a declaration is'); assert.match(labelsOnly.cause, /declaration|invalid/);
  const good = { id: 'CTL9', type: 'detective', description: 'It reveals that x-is-checked.', valid: true };
  for (const d of [{ ...good, valid: false }, { ...good, type: undefined }, { ...good, type: 'advisory' }, { ...good, description: undefined }, { ...good, description: '' }]) {
    const r = judgeDefinitionConformance({ definition: def, template: tpl, declarations: [d] });
    assert.equal(r.verdict, 'UNKNOWN', `an unresolved declaration is UNKNOWN: ${JSON.stringify(d)}`); assert.match(r.cause, /suitab/);
  }
  assert.equal(judgeDefinitionConformance({ definition: def, template: tpl, declarations: [good] }).verdict, 'PASS');
}
