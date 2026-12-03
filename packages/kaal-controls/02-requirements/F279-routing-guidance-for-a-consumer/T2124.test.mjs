// Case controls/T2124 tests: controls/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/merge-route.md'), 'utf8');
const section = (ref.split(/^## Adopting it\s*$/m)[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2124';
export const tests = ['controls/F279'];
export const title = 'Adopting it says who owns the judge, the guidance, the policy, the facts, the wiring and the acting, names Hosting for mechanics, and names no capability, record, control or path';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['that the library owns the judge and this guidance', /judge and this guidance belong to the library/i],
    ['that the consumer owns the policy', /consumer owns the policy/i],
    ['that the consumer owns reading the facts, the wiring and the acting', /reading the facts, the wiring and the acting/i],
    ['that platform mechanics come through the hosting layer', /mechanics of a platform come through the hosting layer/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
  assert.doesNotMatch(ref, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+/, 'merge-route.md names a capability, a record, a control or a path');
}
