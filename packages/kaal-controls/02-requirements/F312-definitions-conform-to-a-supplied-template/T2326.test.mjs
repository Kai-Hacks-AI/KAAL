// Case controls/T2326 tests: controls/F312
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2326';
export const tests = ['controls/F312'];
export const title = 'CTL8 is a valid detective control that has I84 and claims no more than designed, and says it judges, prevents nothing and leaves commissioning from a conforming Definition to the consumer';
export async function run() {
  const text = readFileSync(join(pkg, '14-operations/controls/CTL8-definition-conforms-to-template/CTL8.md'), 'utf8');
  const { checkControls } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/lib/check-controls.mjs')).href);
  const found = checkControls([{ path: 'CTL8-definition-conforms-to-template/CTL8.md', text }]);
  const c = (found.controls ?? found)[0];
  assert.ok(c, 'CTL8 is not found'); assert.equal(c.valid, true, JSON.stringify(c.problems));
  assert.equal(c.status, 'designed', 'a status above designed is a claim the library does not yet support');
  assert.match(text, /type: detective/); assert.match(text, /has: \[controls\/I84\]/);
  assert.match(text, /prevents nothing/); assert.match(text, /consumer's wiring/);
  assert.match(text, /PASS when it conforms, FAIL with each problem when it does not, UNKNOWN/); assert.match(text, /semantically and not only structurally/); assert.match(text, /suitability evidence/);
}
