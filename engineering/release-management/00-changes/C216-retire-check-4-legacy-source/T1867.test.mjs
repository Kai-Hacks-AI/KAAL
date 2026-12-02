// Case release/T1867 tests: release/C216. The ledger of check 4 holds the soak after the swap: five distinct revisions with run ids, failures apart. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1867';
export const tests = ['release/C216'];
export const title = 'the check 4 ledger records the soak after the swap with five distinct revisions and the failures apart';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C153-replace-pull-request-target/evidence/check-4.md'), 'utf8');
  const i = text.search(/^## Soak after the swap/m);
  assert.ok(i >= 0, 'no section "Soak after the swap"');
  const soak = text.slice(i);
  const j = soak.search(/^## Failures/m);
  assert.ok(j > 0, 'the failures are not kept apart');
  const ok = soak.slice(0, j);
  const revs = new Set([...ok.matchAll(/\b[0-9a-f]{40}\b/g)].map((m) => m[0]));
  assert.ok(revs.size >= 5, `${revs.size} distinct revisions, not five`);
  assert.ok([...ok.matchAll(/\b\d{11}\b/g)].length >= revs.size, 'a revision without its run id');
}
