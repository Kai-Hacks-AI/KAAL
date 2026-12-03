// Case controls/T2350 tests: controls/F315
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2350';
export const tests = ['controls/F315'];
export const title = 'dispatchTemplate is a valid Template whose workflow is the five members of RAISE and whose roles say what each Control achieves and its type (ready, accept, once and insert required; stationary and executed not), permitting no configuration and the consumer\'s own roles, so that a conforming Definition is PASS, one without accept or once is FAIL and an arbitrary identifier for a role is not PASS';
export async function run() {
  const dir = join(pkg, 'skills/kaal-controls/scripts/lib');
  assert.ok(existsSync(join(dir, 'dispatch-run.mjs')), 'dispatch-run.mjs is absent');
  const { dispatchTemplate } = await import(pathToFileURL(join(dir, 'dispatch-run.mjs')).href);
  const { validTemplate, judgeDefinitionConformance } = await import(pathToFileURL(join(dir, 'template.mjs')).href);
  assert.equal(validTemplate(dispatchTemplate), true);
  assert.deepEqual(dispatchTemplate.workflow, ['ready', 'accept', 'insert', 'stationary', 'executed']);
  const roles = Object.fromEntries(dispatchTemplate.roles.map((r) => [r.role, r]));
  assert.deepEqual(Object.keys(roles).sort(), ['accept', 'executed', 'insert', 'once', 'ready', 'stationary']);
  for (const k of ['ready', 'accept', 'once', 'insert']) assert.equal(roles[k].required, true, k);
  for (const k of ['stationary', 'executed']) assert.equal(roles[k].required, false, k);
  assert.equal(roles.accept.type, 'preventive'); for (const k of ['ready', 'once', 'insert', 'stationary', 'executed']) assert.equal(roles[k].type, 'detective', k);
  assert.match(roles.once.achieves, /equivalent/); assert.match(roles.accept.achieves, /authoriz/); assert.deepEqual(dispatchTemplate.configuration, []); assert.equal(dispatchTemplate.additional, true);
  const inv = dispatchTemplate.roles.map((r) => ({ id: `CTL-${r.role}`, type: r.type, achieves: [r.achieves] }));
  const def = (roleNames, o = {}) => ({ id: 'release-dispatch', revision: 'v1', template: { id: dispatchTemplate.id, revision: dispatchTemplate.revision }, controls: roleNames.map((r) => ({ role: r, control: `CTL-${r}` })), configuration: {}, ...o });
  const j = (d, controls = inv) => judgeDefinitionConformance({ definition: d, template: dispatchTemplate, controls });
  assert.equal(j(def(['ready', 'accept', 'once', 'insert'])).verdict, 'PASS');
  assert.equal(j(def(['ready', 'accept', 'once', 'insert', 'stationary', 'executed'])).verdict, 'PASS');
  assert.equal(j(def(['ready', 'accept', 'once', 'insert', 'capacity']), [...inv, { id: 'CTL-capacity', type: 'detective', achieves: ['capacity-is-free'] }]).verdict, 'PASS', 'a consumer may add a role of its own, the Template saying nothing of its achievement');
  for (const dropped of ['accept', 'once', 'ready', 'insert']) { const r = j(def(['ready', 'accept', 'once', 'insert'].filter((x) => x !== dropped))); assert.equal(r.verdict, 'FAIL', dropped); assert.ok(r.problems.some((p) => p.includes(dropped))); }
  assert.notEqual(j({ ...def(['ready', 'accept', 'once', 'insert']), controls: [{ role: 'ready', control: 'whatever' }, { role: 'accept', control: 'CTL-accept' }, { role: 'once', control: 'CTL-once' }, { role: 'insert', control: 'CTL-insert' }] }).verdict, 'PASS', 'an arbitrary identifier is not suitable');
  assert.equal(j(def(['ready', 'accept', 'once', 'insert'], { configuration: { x: 'y' } })).verdict, 'FAIL', 'no configuration is permitted');
}
