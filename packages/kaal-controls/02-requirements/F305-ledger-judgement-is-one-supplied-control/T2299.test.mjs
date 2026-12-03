// Case controls/T2299 tests: controls/F305
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2299';
export const tests = ['controls/F305'];
export const title = 'CTL7 is a valid detective control that has I81 and claims no more than designed, and says it judges, prevents nothing, reads no state and does not claim that recording a Report gives a guarantee';
export async function run() {
  const dir = join(pkg, '14-operations/controls/CTL7-equivalent-run-completed');
  const text = readFileSync(join(dir, 'CTL7.md'), 'utf8');
  const { checkControls } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/lib/check-controls.mjs')).href);
  const found = checkControls([{ path: 'CTL7-equivalent-run-completed/CTL7.md', text }]);
  const c = (found.controls ?? found)[0];
  assert.ok(c, 'CTL7 is not found');
  assert.equal(c.valid, true, JSON.stringify(c.problems));
  assert.equal(c.status, 'designed', 'a status above designed is a claim the library does not yet support');
  assert.match(text, /type: detective/); assert.match(text, /has: \[controls\/I81\]/);
  assert.match(text, /prevents nothing/); assert.match(text, /reads no state/); assert.match(text, /idempotency key/); assert.match(text, /Hosting/); assert.match(text, /does not by itself give it/);
  assert.match(text, /PASS when none does, FAIL when one does, UNKNOWN/);
  assert.match(text, /PASS means only that the supplied reliable Reports contain no complete Report of an equivalent Run/); assert.match(text, /PASS never permits a retry/); assert.match(text, /consumer's policy and safeguards/);
}
