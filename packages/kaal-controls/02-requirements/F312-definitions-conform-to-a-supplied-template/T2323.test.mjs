// Case controls/T2323 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2323';
export const tests = ['controls/F312'];
export const title = 'nothing limits the Definitions of an Actor: any number of Definitions conform to one Template, each judged alone, and one Definition that does not conform leaves the others conforming';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const template = { id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge', 'act'], roles: [{ role: 'r1', required: true }, { role: 'r2', required: false }], configuration: [{ name: 'target', allowed: ['a', 'b', 'c'] }], additional: false };
  const def = (n, o = {}) => ({ id: `d${n}`, revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: `CTL${n}` }], configuration: { target: ['a', 'b', 'c'][n % 3] }, ...o });
  const verdicts = Array.from({ length: 12 }, (_, n) => judgeDefinitionConformance({ definition: def(n), template }).verdict);
  assert.deepEqual([...new Set(verdicts)], ['PASS'], 'twelve Definitions of one Template');
  const bad = judgeDefinitionConformance({ definition: def(99, { configuration: { target: 'z' } }), template });
  assert.equal(bad.verdict, 'FAIL'); assert.equal(judgeDefinitionConformance({ definition: def(1), template }).verdict, 'PASS', 'one failing Definition leaves another conforming');
  const other = { ...template, id: 't2', revision: 'v1' };
  assert.equal(judgeDefinitionConformance({ definition: { ...def(1), template: { id: 't2', revision: 'v1' } }, template: other }).verdict, 'PASS', 'an Actor may supply a second Template');
}
