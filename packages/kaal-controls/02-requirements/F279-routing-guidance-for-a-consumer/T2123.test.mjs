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
export const title = 'Adopting it separates the workflow activities from the three Controls that guard it, and gives each Control its type, risk, evidence and verdict';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['the three activities in order, as activities and not controls', /read the facts[\s\S]*judge[\s\S]*act[\s\S]*activities, not controls/i],
    ['the Complete facts control as preventive', /\*\*Complete facts\*\* \(preventive\)/],
    ['the Route gate control as preventive before the merge', /\*\*Route gate\*\* \(preventive, before the merge\)/],
    ['the Route audit control as detective after the merge', /\*\*Route audit\*\* \(detective, after the merge\)/],
    ['the risk of Complete facts', /Risk: a verdict on partial facts/],
    ['that an incomplete read is never an empty list', /incomplete read is UNKNOWN, never an empty list/i],
    ['the risk of the Route gate', /Risk: a direct merge of a kind that may not merge directly/],
    ['the risk of the Route audit', /Risk: a direct merge that got past the gate/],
    ['that the audit reads what happened and not what was asked', /read from what happened and not from what was asked/i],
    ['that an audit failure is reported and never undone', /reported, never undone/i],
    ['that the gate holds the merge on FAIL or UNKNOWN', /hold the merge on FAIL or UNKNOWN/i],
    ['that UNKNOWN allows nothing', /UNKNOWN allows nothing/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
  assert.equal((section.match(/Evidence:/g) ?? []).length, 3, 'each of the three controls does not name its evidence');
  assert.equal((section.match(/Verdict:/g) ?? []).length, 3, 'each of the three controls does not name its verdict');
}
