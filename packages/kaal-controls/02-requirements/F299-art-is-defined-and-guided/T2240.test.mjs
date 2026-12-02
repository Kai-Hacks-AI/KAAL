// Case controls/T2240 tests: controls/F299
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2240';
export const tests = ['controls/F299'];
export const title = "art.md says what is the adopter's and that the lists share one format, is reached from red-cases.md and modes.md, SKILL.md is not changed, and the guide names no capability, record, control, path or platform";
export async function run() {
  assert.ok(existsSync(guide), 'references/art.md is absent');
  const ref = readFileSync(guide, 'utf8');
  const yours = (ref.split(/^## What is yours\s*$/m)[1] ?? '').split(/^## /m)[0];
  assert.notEqual(yours, '', 'art.md has no section "What is yours"');
  for (const [what, re] of [
    ['that why a red is accepted and who authorizes are the adopter\'s', /Why a red is accepted, who gives the authorization and when/i],
    ['that the list and the scope are the adopter\'s', /where the list is kept, the scope/i],
    ['that reading and running go through the hosting layer', /through the hosting layer/i],
    ['the shared list format', /\[red-list\.md\]\(red-list\.md\)/],
  ]) assert.match(yours, re, `What is yours does not state ${what}`);
  assert.match(ref, /independent of every other strategy and prescribes none/i, 'art.md does not say that ART stands alone');
  assert.doesNotMatch(ref, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+|\bKAAL\b|GitHub|workflow|ruleset|pull request|Hotfix|WIRE|Promot/, 'art.md names a capability, a record, a control, a path or a platform');
  assert.ok(readFileSync(join(skill, 'references/red-cases.md'), 'utf8').includes('art.md'), 'red-cases.md does not lead to art.md');
  assert.ok(readFileSync(join(skill, 'references/modes.md'), 'utf8').includes('art.md'), 'modes.md does not lead to art.md');
  assert.doesNotMatch(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /references\/art\.md/, 'SKILL.md names art.md: it is at its word limit and is not changed');
}
