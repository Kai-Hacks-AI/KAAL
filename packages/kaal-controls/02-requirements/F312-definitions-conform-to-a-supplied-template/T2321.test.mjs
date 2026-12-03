// Case controls/T2321 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2321';
export const tests = ['controls/F312'];
export const title = 'judgeDefinitionConformance is PASS for a conforming Definition and FAIL, naming each problem, for a missing required role, a role the Template does not declare (unless additional), a configuration name that is not permitted, a value that is not allowed, and a workflow of the Definition\'s own';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const tpl = (o = {}) => ({ id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge', 'act'], roles: [{ role: 'r1', required: true }, { role: 'r2', required: false }], configuration: [{ name: 'c1', allowed: ['x', 'y'] }, { name: 'c2' }], additional: false, ...o });
  const def = (o = {}) => ({ id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: { c1: 'x' }, ...o });
  const j = (definition, template = tpl()) => judgeDefinitionConformance({ definition, template });
  assert.equal(j(def()).verdict, 'PASS'); assert.deepEqual(j(def()).problems, []);
  assert.equal(j(def({ controls: [{ role: 'r1', control: 'a' }, { role: 'r2', control: 'b' }], configuration: { c1: 'y', c2: 'anything' } })).verdict, 'PASS', 'an optional role and any-text configuration conform');
  const fail = (d, t, frag) => { const r = j(d, t); assert.equal(r.verdict, 'FAIL', frag); assert.ok(r.problems.some((p) => p.includes(frag)), `${frag} not named in ${JSON.stringify(r.problems)}`); };
  fail(def({ controls: [{ role: 'r2', control: 'b' }] }), undefined, 'r1');
  fail(def({ controls: [{ role: 'r1', control: 'a' }, { role: 'r9', control: 'b' }] }), undefined, 'r9');
  assert.equal(j(def({ controls: [{ role: 'r1', control: 'a' }, { role: 'r9', control: 'b' }] }), tpl({ additional: true })).verdict, 'PASS', 'a role beyond the Template is allowed when the Template permits variation');
  fail(def({ configuration: { c1: 'x', c7: 'x' } }), undefined, 'c7');
  fail(def({ configuration: { c1: 'z' } }), undefined, 'c1');
  fail(def({ workflow: ['skip'] }), undefined, 'workflow');
  const many = j(def({ controls: [], configuration: { c9: 'q' }, workflow: [] }));
  assert.equal(many.verdict, 'UNKNOWN', 'an invalid Definition is UNKNOWN, not FAIL');
  const two = j(def({ controls: [{ role: 'r9', control: 'b' }], configuration: { c1: 'z' } })); assert.equal(two.verdict, 'FAIL'); assert.ok(two.problems.length >= 3, 'each problem is named');
}
