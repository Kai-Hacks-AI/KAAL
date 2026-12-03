// Case controls/T2302 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const guide = join(skill, 'references/assignment.md');
const read = () => { assert.ok(existsSync(guide), 'references/assignment.md is absent'); return readFileSync(guide, 'utf8'); };
const part = (ref, name) => (ref.split(new RegExp('^## ' + name + '\\s*$', 'm'))[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2302';
export const tests = ['controls/F305'];
export const title = "trusted-steps.md leads to assignment.md and assignment.md leads back to trusted-steps.md, and trusted-steps.md and the adapter link are kept";
export async function run() {
  const ref = read();
  const trusted = readFileSync(join(skill, 'references/trusted-steps.md'), 'utf8');
  assert.ok(trusted.includes('assignment.md'), 'trusted-steps.md does not lead to assignment.md');
  assert.ok(ref.includes('trusted-steps.md'), 'assignment.md does not lead to trusted-steps.md');
  assert.ok(readFileSync(join(skill, 'references/adapter.md'), 'utf8').includes('trusted-steps.md'), 'adapter.md lost its link to trusted-steps.md');
}
