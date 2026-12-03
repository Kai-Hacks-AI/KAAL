// Case controls/T2320 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2320';
export const tests = ['controls/F312'];
export const title = 'validTemplate accepts only a Template with identity, immutable revision, Actor, a non-empty workflow, a non-empty list of unique roles each marked required or not and saying what its Control achieves and its type, unique permitted configuration names (each with its allowed values or any text) and the additional flag; validDefinition accepts only a Definition with identity, revision, the identity and revision of its Template, Controls as role and Control text, and configuration of text values; validDeclarations accepts only a list of Control declarations as found, each with identity and whether it is valid, ids unique';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { validTemplate, validDefinition, validDeclarations } = await import(pathToFileURL(file).href);
  const role = (o = {}) => ({ role: 'r1', required: true, achieves: 'x-is-checked', type: 'detective', ...o });
  const tpl = (o = {}) => ({ id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge', 'act'], roles: [role(), role({ role: 'r2', required: false, achieves: 'y-is-done', type: 'preventive' })], configuration: [{ name: 'c1', allowed: ['x', 'y'] }, { name: 'c2' }], additional: false, ...o });
  assert.equal(validTemplate(tpl()), true); assert.equal(validTemplate(tpl({ configuration: [] })), true, 'no configuration is a Template');
  for (const bad of [null, undefined, 'x', {}, tpl({ id: '' }), tpl({ revision: undefined }), tpl({ actor: 3 }), tpl({ workflow: [] }), tpl({ workflow: ['a', ''] }), tpl({ roles: [] }), tpl({ roles: [{ role: 'r1', required: true, type: 'detective' }] }), tpl({ roles: [role({ achieves: '' })] }), tpl({ roles: [role({ type: 'advisory' })] }), tpl({ roles: [role({ type: undefined })] }), tpl({ roles: [role({ required: undefined })] }), tpl({ roles: [role(), role({ achieves: 'z' })] }), tpl({ roles: [role({ role: '' })] }), tpl({ configuration: [{ name: 'c1' }, { name: 'c1' }] }), tpl({ configuration: [{ name: 'c1', allowed: [] }] }), tpl({ configuration: [{ name: 'c1', allowed: [1] }] }), tpl({ configuration: 'x' }), tpl({ additional: 'no' }), tpl({ additional: undefined })]) assert.equal(validTemplate(bad), false, JSON.stringify(bad));
  for (const type of ['directive', 'preventive', 'detective', 'corrective']) assert.equal(validTemplate(tpl({ roles: [role({ type })] })), true, type);
  const def = (o = {}) => ({ id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: { c1: 'x' }, ...o });
  assert.equal(validDefinition(def()), true); assert.equal(validDefinition(def({ configuration: {} })), true);
  for (const bad of [null, undefined, {}, def({ id: '' }), def({ revision: 4 }), def({ template: undefined }), def({ template: { id: 't1' } }), def({ template: { id: '', revision: 'v1' } }), def({ controls: [] }), def({ controls: [{ role: 'r1' }] }), def({ controls: [{ role: '', control: 'c' }] }), def({ controls: 'x' }), def({ configuration: undefined }), def({ configuration: [] }), def({ configuration: { c1: 3 } })]) assert.equal(validDefinition(bad), false, JSON.stringify(bad));
  const ctl = (o = {}) => ({ id: 'controls/CTL9', type: 'detective', description: 'It reveals that x is checked.', valid: true, ...o });
  assert.equal(validDeclarations([ctl()]), true); assert.equal(validDeclarations([]), true, 'an empty list is valid and resolves no Control');
  for (const bad of [undefined, null, 'x', {}, [null], [ctl({ id: '' })], [ctl({ id: undefined })], [ctl({ valid: undefined })], [ctl({ valid: 'yes' })], [ctl(), ctl()]]) assert.equal(validDeclarations(bad), false, JSON.stringify(bad));
  assert.equal(validDeclarations([ctl({ valid: false, type: undefined, description: undefined })]), true, 'an incomplete declaration stays listed: it is valid input and resolves nothing');
  const a = tpl(), b = def(), c = [ctl()]; const before = JSON.stringify([a, b, c]); validTemplate(a); validDefinition(b); validDeclarations(c); assert.equal(JSON.stringify([a, b, c]), before, 'an input was changed');
}
