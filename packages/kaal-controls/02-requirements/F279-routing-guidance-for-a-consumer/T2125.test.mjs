// Case controls/T2125 tests: controls/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/merge-route.md'), 'utf8');
const section = (ref.split(/^## Adopting it\s*$/m)[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2125';
export const tests = ['controls/F279'];
export const title = 'adapter.md points to Adopting it, SKILL.md is unchanged by this Change, and merge-route.mjs still has the one export and no helper';
export async function run() {
  const adapter = readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8');
  assert.match(adapter, /merge-route\.md[^\n]*Adopting it/, 'adapter.md does not point to Adopting it');
  const mod = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs')).href);
  assert.deepEqual(Object.keys(mod), ['judgeMergeRoute'], 'the judge has more or less than one export');
  const skill = readFileSync(join(pkg, 'skills/kaal-controls/SKILL.md'), 'utf8');
  assert.doesNotMatch(skill, /Adopting it/, 'SKILL.md names the section: it is at its word limit and is not changed');
}
