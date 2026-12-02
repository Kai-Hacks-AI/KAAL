// Case controls/T2123 tests: controls/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/merge-route.md'), 'utf8');
const section = (ref.split(/^## Adopting it\s*$/m)[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2123';
export const tests = ['controls/F279'];
export const title = 'merge-route.md has an Adopting it section that orders the three controls, says what each guards and what evidence joins them, and that UNKNOWN allows nothing';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['reading the facts first', /read[\s\S]*facts[\s\S]*then[\s\S]*judge[\s\S]*then[\s\S]*act/i],
    ['that reading guards a verdict on partial facts', /reading guards a verdict on partial facts/i],
    ['that judging guards a direct merge of a kind that may not', /judging guards a direct merge of a kind that may not/i],
    ['that acting guards a verdict that nothing follows', /acting guards a verdict that nothing follows/i],
    ['the evidence', /facts handed over, the verdict and the route taken/i],
    ['that UNKNOWN allows nothing', /UNKNOWN allows nothing/i],
    ['that an incomplete read is never an empty list', /incomplete read[^.]*never an empty list/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
}
