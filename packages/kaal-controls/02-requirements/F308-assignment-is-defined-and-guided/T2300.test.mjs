// Case controls/T2300 tests: controls/F308
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const guide = join(skill, 'references/assignment.md');
const read = () => { assert.ok(existsSync(guide), 'references/assignment.md is absent'); return readFileSync(guide, 'utf8'); };
const part = (ref, name) => (ref.split(new RegExp('^## ' + name + '\\s*$', 'm'))[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2300';
export const tests = ['controls/F308'];
export const title = "assignment.md defines Assignment as a step done by the actor assigned to that action of that strategy, says what it is for and when to choose it (whenever evidence is needed that the declared actor performed a recorded step, whatever the number of actors), names judgeTrustedSteps and its three answers, and is the guide of a strategy and not a helper of the adapter";
export async function run() {
  const ref = read();
  for (const [name, re] of [['What it is', /done by an actor that was assigned to that action of that strategy/i], ['What it is for', /evidence of who did it/i], ['When to choose it', /whenever[\s\S]*evidence[\s\S]*declared actor performed a recorded step[\s\S]*single actor[\s\S]*(still needs|needs) that check[\s\S]*number of actors is immaterial/i], ['The judge', /`judgeTrustedSteps[\s\S]*scripts\/trusted-steps\.mjs[\s\S]*PASS[\s\S]*FAIL[\s\S]*UNKNOWN/]]) {
    const p = part(ref, name);
    assert.notEqual(p, '', `assignment.md has no section "${name}"`);
    assert.match(p, re, `"${name}" does not say what it should`);
  }
  assert.match(ref, /Assignment is a Control strategy/i, 'assignment.md does not call Assignment a strategy');
}
