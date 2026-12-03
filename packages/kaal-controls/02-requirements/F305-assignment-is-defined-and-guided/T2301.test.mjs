// Case controls/T2301 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const guide = join(skill, 'references/assignment.md');
const read = () => { assert.ok(existsSync(guide), 'references/assignment.md is absent'); return readFileSync(guide, 'utf8'); };
const part = (ref, name) => (ref.split(new RegExp('^## ' + name + '\\s*$', 'm'))[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2301';
export const tests = ['controls/F305'];
export const title = "assignment.md keeps Assignment apart from authorization, from execution by the AID and PUSH Actors and from identity, says who owns the assignments, and says what it cannot tell is UNKNOWN or a finding and never a pass, naming no platform, App, repository or work item";
export async function run() {
  const ref = read();
  const b = part(ref, 'Boundaries');
  assert.notEqual(b, '', 'assignment.md has no section "Boundaries"');
  for (const [what, re] of [['authorization', /not authorization[\s\S]*authorizes nothing/i], ['execution', /not execution[\s\S]*AID[\s\S]*PUSH/i], ['identity', /not identity[\s\S]*never verifies or acquires an identity/i], ['the owner of the assignments', /the assignments[\s\S]*the consumer's/i]]) assert.match(b, re, `Boundaries does not state ${what}`);
  const u = part(ref, 'What it cannot tell');
  assert.notEqual(u, '', 'assignment.md has no section "What it cannot tell"');
  assert.match(u, /UNKNOWN is not trusted/i, 'it does not say that UNKNOWN is not trusted');
  assert.match(u, /an action nobody was assigned is a finding, not a pass/i, 'it does not say that an unassigned action is a finding');
  assert.doesNotMatch(ref, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bKAAL\b|GitHub|workflow|ruleset|pull request|Promot|\bApp\b/, 'assignment.md names a work item, a path, a platform or an App');
}
