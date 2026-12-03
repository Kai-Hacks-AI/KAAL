// Case controls/T2322 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2322';
export const tests = ['controls/F312'];
export const title = 'judgeDefinitionConformance is UNKNOWN, never PASS, when the Template or the Definition is missing or invalid or when the Definition names another Template or another revision of it, and never throws';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const tpl = { id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge'], roles: [{ role: 'r1', required: true }], configuration: [], additional: false };
  const def = { id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'c' }], configuration: {} };
  assert.equal(judgeDefinitionConformance({ definition: def, template: tpl }).verdict, 'PASS');
  for (const [d, t] of [[def, undefined], [undefined, tpl], [null, null], [{}, tpl], [def, {}], ['x', tpl], [def, 'x'], [def, { ...tpl, roles: [] }], [{ ...def, template: { id: 't2', revision: 'v1' } }, tpl], [{ ...def, template: { id: 't1', revision: 'v2' } }, tpl], [{ ...def, template: undefined }, tpl]]) {
    const r = judgeDefinitionConformance({ definition: d, template: t });
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify([d, t])); assert.equal(typeof r.cause, 'string'); assert.notEqual(r.cause, '');
  }
  assert.equal(judgeDefinitionConformance().verdict, 'UNKNOWN'); assert.equal(judgeDefinitionConformance({}).verdict, 'UNKNOWN');
}
