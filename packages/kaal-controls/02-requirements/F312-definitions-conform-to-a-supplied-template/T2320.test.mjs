// Case controls/T2320 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2320';
export const tests = ['controls/F312'];
export const title = 'validTemplate accepts only a Template with identity, immutable revision, Actor, a non-empty workflow, a non-empty list of unique roles each marked required or not, unique permitted configuration names (each with its allowed values or any text) and the additional flag, and validDefinition accepts only a Definition with identity, revision, the identity and revision of its Template, Controls as role and Control text, and configuration of text values';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { validTemplate, validDefinition } = await import(pathToFileURL(file).href);
  const tpl = (o = {}) => ({ id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge', 'act'], roles: [{ role: 'r1', required: true }, { role: 'r2', required: false }], configuration: [{ name: 'c1', allowed: ['x', 'y'] }, { name: 'c2' }], additional: false, ...o });
  assert.equal(validTemplate(tpl()), true); assert.equal(validTemplate(tpl({ configuration: [] })), true, 'no configuration is a Template');
  for (const bad of [null, undefined, 'x', {}, tpl({ id: '' }), tpl({ revision: undefined }), tpl({ actor: 3 }), tpl({ workflow: [] }), tpl({ workflow: ['a', ''] }), tpl({ roles: [] }), tpl({ roles: [{ role: 'r1' }] }), tpl({ roles: [{ role: 'r1', required: true }, { role: 'r1', required: false }] }), tpl({ roles: [{ role: '', required: true }] }), tpl({ configuration: [{ name: 'c1' }, { name: 'c1' }] }), tpl({ configuration: [{ name: 'c1', allowed: [] }] }), tpl({ configuration: [{ name: 'c1', allowed: [1] }] }), tpl({ configuration: 'x' }), tpl({ additional: 'no' }), tpl({ additional: undefined })]) assert.equal(validTemplate(bad), false, JSON.stringify(bad));
  const def = (o = {}) => ({ id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: { c1: 'x' }, ...o });
  assert.equal(validDefinition(def()), true); assert.equal(validDefinition(def({ configuration: {} })), true);
  for (const bad of [null, undefined, {}, def({ id: '' }), def({ revision: 4 }), def({ template: undefined }), def({ template: { id: 't1' } }), def({ template: { id: '', revision: 'v1' } }), def({ controls: [] }), def({ controls: [{ role: 'r1' }] }), def({ controls: [{ role: '', control: 'c' }] }), def({ controls: 'x' }), def({ configuration: undefined }), def({ configuration: [] }), def({ configuration: { c1: 3 } })]) assert.equal(validDefinition(bad), false, JSON.stringify(bad));
  const a = tpl(), b = def(); const before = JSON.stringify([a, b]); validTemplate(a); validDefinition(b); assert.equal(JSON.stringify([a, b]), before, 'an input was changed');
}
