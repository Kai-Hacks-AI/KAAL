// Case controls/T1816 tests: controls/F243
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const CENSUS = join(pkg, 'skills/kaal-controls/scripts/census.mjs');
const GUIDE = join(pkg, 'skills/kaal-controls/references/adoption.md');
export const id = 'controls/T1816';
export const tests = ['controls/F243'];
export const title = 'the reference of an adoption is the base\'s own or the adoption rule, never borrowed: a list compares, an absent base adopts, anything else is unknown, and the Skill guides adoption setup-agnostically';
export async function run() {
  assert.ok(existsSync(CENSUS), 'skills/kaal-controls/scripts/census.mjs is absent');
  assert.ok(existsSync(GUIDE), 'skills/kaal-controls/references/adoption.md is absent');
  const { chooseReference } = await import(pathToFileURL(CENSUS).href);
  // 1. The reference is the base's own list (an empty list is present, at zero).
  assert.deepEqual(chooseReference({ base: { declared: ['a'] } }), { verdict: 'PASS', step: 'compare', previous: ['a'] });
  assert.deepEqual(chooseReference({ base: { declared: [] } }), { verdict: 'PASS', step: 'compare', previous: [] }, 'an empty list is present, not absent');
  // 2. A base that authoritatively holds none is an adoption: no reference is borrowed.
  assert.deepEqual(chooseReference({ base: { declared: null } }), { verdict: 'PASS', step: 'adopt' });
  // 3. Anything else is unknown, with its cause, and nothing else supplies a reference.
  for (const bad of [undefined, null, {}, { declared: undefined }, { declared: 'a' }, { declared: ['a', 'a'] }, { declared: [1] }, { declared: { length: 0 } }]) {
    const r = chooseReference({ base: bad });
    assert.equal(r.verdict, 'UNKNOWN', `unreadable base is unknown: ${JSON.stringify(bad)}`); assert.equal(r.reason, 'unreadable-base'); assert.equal('previous' in r, false);
  }
  assert.equal(chooseReference({ base: { declared: null }, head: { declared: ['x'] }, fallback: ['y'], defaultBranch: ['z'] }).previous, undefined, 'no head, fallback or default branch becomes the reference');
  assert.equal(chooseReference().verdict, 'UNKNOWN', 'no input is unknown');
  // 4. The Skill guides adoption: it names the two functions and the three outputs, says UNKNOWN is never clean, and is setup-agnostic (N8).
  const guide = readFileSync(GUIDE, 'utf8');
  for (const term of ['chooseReference', 'judgeCensus', 'missing', 'stale', 'unknown', 'review', 'explicit']) assert.ok(guide.includes(term), `adoption.md does not name ${term}`);
  assert.match(guide, /UNKNOWN[^.]*never[^.]*(clean|pass)/i, 'adoption.md says UNKNOWN is never clean');
  assert.doesNotMatch(guide, /KAAL|\.github|GitHub|workflow/i, 'adoption.md is setup-agnostic');
}
