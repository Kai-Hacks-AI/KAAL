// Case release/T1808 tests: release/C205. The T4 proof of check 3 is recorded as produced, naming a merge-group run after the swap. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1808';
export const tests = ['release/C205'];
export const title = 'T4 of the check 3 trusted-execution proof reads produced and names a merge-group run after the swap';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C153-replace-pull-request-target/evidence/check-3-trusted-execution.md'), 'utf8');
  const row = text.split('\n').find((l) => /^\| T4 \|/.test(l));
  assert.ok(row, 'no T4 row');
  const status = row.split('|').filter((c) => c.trim()).pop().trim();
  assert.match(status, /^produced/, `T4 is "${status}", not produced`);
  assert.doesNotMatch(status, /partly/, 'T4 still reads partly produced');
  // the swap (#3115) landed before run 46171397083 of the plain admission; a run id above it was made after the swap
  const ids = [...text.matchAll(/\b(\d{11})\b/g)].map((m) => Number(m[1]));
  assert.ok(ids.some((n) => n > 46171397083), 'no run after the swap is named');
}
