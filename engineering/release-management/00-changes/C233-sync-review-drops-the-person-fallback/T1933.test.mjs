// Case release/T1933 tests: release/C233. The carried Case T759 no longer pins the fallback, and says what stays. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1933';
export const tests = ['release/C233'];
export const title = 'T759 holds no fallback expectation and keeps the visible failure for a SYNC that needs a person and has none';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C58-sync-review/T759.test.mjs'), 'utf8');
  assert.doesNotMatch(text, /KAAL_SYNC_REVIEWER\s*:/, 'T759 still sets the fallback variable');
  assert.doesNotMatch(text, /fallback:\s*'cpo'[^)]*\)\s*,\s*'cpo'/, 'T759 still expects the fallback to take over');
  assert.match(text, /no eligible reviewer|errors\[0\]\.includes\('CODEOWNERS'\)/, 'T759 no longer checks the visible failure');
}
