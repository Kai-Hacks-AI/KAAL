// Case release/T1932 tests: release/C233. review Sync has no fallback reviewer. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const src = join(repo, 'engineering/release-management/05-src/sync-review');
export const id = 'release/T1932';
export const tests = ['release/C233'];
export const title = 'review Sync asks only a Code Owner who is not the author: a fallback is ignored and the variable is named nowhere in the sync entry';
export async function run() {
  const { chooseReviewer } = await import(pathToFileURL(join(src, 'review.mjs')).href);
  assert.equal(chooseReviewer({ owners: ['kaihacksai'], author: 'someone' }), 'kaihacksai', 'control: a Code Owner who is not the author');
  assert.equal(chooseReviewer({ owners: ['kaihacksai'], fallback: 'cpo', author: 'kaihacksai' }), null, 'a fallback is not used');
  assert.equal(chooseReviewer({ owners: ['org/team'], fallback: 'cpo', author: 'a' }), null, 'a team is not a person and a fallback does not stand in');
  for (const f of ['cli.mjs', 'review.mjs']) assert.doesNotMatch(readFileSync(join(src, f), 'utf8'), /KAAL_SYNC_REVIEWER/, `${f} still names the fallback variable`);
  assert.match(readFileSync(join(src, 'cli.mjs'), 'utf8'), /CODEOWNERS/, 'the failure no longer says what to do');
}
