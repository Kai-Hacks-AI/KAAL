// Case controls/T1909 tests: controls/F250
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const REF = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1909';
export const tests = ['controls/F250'];
export const title = 'the Skill guides SOAK in references/soak.md, reached from adapter.md and modes.md: the minimum rule, what is and is not proof, what it does not count, and no setup named';
export async function run() {
  const guide = join(REF, 'soak.md');
  assert.ok(existsSync(guide), 'skills/kaal-controls/references/soak.md is absent');
  const text = readFileSync(guide, 'utf8');
  for (const term of ['soakProven', 'unproven-preventing', 'judgeStamp', 'advisory', 'applied', 'UNKNOWN', 'minimum']) assert.ok(text.includes(term), `soak.md does not name ${term}`);
  assert.match(text, /operational knowledge/i, 'soak.md does not say that to soak is to seek operational knowledge');
  assert.match(text, /does not count[^.]*runs/i, 'soak.md does not say the minimum does not count runs');
  assert.match(text, /distinct revisions/i, 'soak.md does not say distinct revisions are not required by the minimum');
  assert.match(text, /acceptance criterion/i, 'soak.md does not leave the criterion to the adopter');
  assert.match(text, /no run[^.]*(no proof|not proof)|not proof[^.]*no run/i, 'soak.md does not say that no run is no proof');
  assert.match(text, /assum[^.]*(not|never)[^.]*know/i, 'soak.md does not say that assuming a control works is not knowing');
  assert.doesNotMatch(text, /KAAL|KAOS|GitHub|\.github|workflow|ruleset|pull request/, 'soak.md is not setup-agnostic');
  for (const from of ['adapter.md', 'modes.md']) assert.ok(readFileSync(join(REF, from), 'utf8').includes('soak.md'), `${from} does not lead to soak.md`);
}
