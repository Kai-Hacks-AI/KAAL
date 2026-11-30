// Case release/T1933 tests: release/C233. The carried Case T759 no longer pins the fallback, and says what stays. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1933';
export const tests = ['release/C233'];
export const title = 'T759 holds no fallback expectation, and proves the legacy variable is ignored when present: exit 1 and no reviewer request';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C58-sync-review/T759.test.mjs'), 'utf8');
  const at = text.indexOf("KAAL_SYNC_REVIEWER: 'cpo'");
  assert.ok(at > 0, 'T759 does not put the legacy variable in the environment');
  const after = text.slice(at, at + 400);
  assert.match(after, /\)\s*,\s*1\b/, 'the SYNC with the legacy variable present is not expected to exit 1');
  assert.match(after, /requested_reviewers[^\n]*\.length,\s*0/, 'a reviewer request is not ruled out');
  assert.doesNotMatch(after, /reviewers\[\]=cpo/, 'T759 still expects the fallback person to be asked');
  assert.doesNotMatch(text, /fallback:\s*'cpo'[^)]*\)\s*,\s*'cpo'/, 'T759 still expects the fallback to take over');
  assert.match(text, /no eligible reviewer|errors\[0\]\.includes\('CODEOWNERS'\)/, 'T759 no longer checks the visible failure');
}
