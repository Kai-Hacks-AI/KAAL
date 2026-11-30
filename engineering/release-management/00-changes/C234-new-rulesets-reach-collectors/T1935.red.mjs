// Case release/T1935 tests: release/C234. The new integrating and collecting rulesets reach every real collector name. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RS = join(repo, 'engineering/release-management/05-src/wiring/rulesets');
export const id = 'release/T1935';
export const tests = ['release/C234'];
export const title = 'every real collector name is matched by the include list of the integrating and collecting sources, and no other branch family is';
// GitHub's matching as observed on 30 Nov: a trailing ** is one segment, **/ is any depth (zero or more directories).
const toRe = (pattern) => {
  const parts = pattern.split('/');
  let re = '^';
  parts.forEach((p, i) => {
    const last = i === parts.length - 1;
    if (p === '**' && !last) re += '(?:[^/]+/)*';
    else { re += p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*\*|\*/g, '[^/]*'); if (!last) re += '/'; }
  });
  return new RegExp(re + '$');
};
export const matches = (include, branch) => include.some((p) => toRe(p.replace(/^refs\/heads\//, '')).test(branch));
export async function run() {
  // control: the matcher agrees with what the rules API showed on 30 Nov
  assert.equal(matches(['refs/heads/kaal/**'], 'kaal/x'), true);
  assert.equal(matches(['refs/heads/kaal/**'], 'kaal/release/a'), false);
  assert.equal(matches(['refs/heads/kaal/**/*'], 'kaal/release/a'), true);
  assert.equal(matches(['refs/heads/kaal/**/*'], 'kaal/x'), true);
  assert.equal(matches(['refs/heads/hotfix/**'], 'hotfix/a/b'), false);
  for (const name of ['integrating', 'collecting']) {
    const include = JSON.parse(readFileSync(join(RS, `${name}.json`), 'utf8')).conditions.ref_name.include;
    for (const b of ['kaal/release/check-5-source-retirement', 'kaal/controls/ratchet-red', 'kaal/x']) assert.equal(matches(include, b), true, `${name} does not reach ${b}`);
    if (name === 'collecting') for (const b of ['hotfix/x', 'wire/x', 'main', 'claude/x']) assert.equal(matches(include, b), false, `collecting reaches ${b}`);
  }
}
