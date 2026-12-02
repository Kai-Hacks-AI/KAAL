// Case release/T1905 tests: release/C224. The ledger of check 1 holds the soak after the swap, failures apart, and the coverage of the replaced check. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1905';
export const tests = ['release/C224'];
export const title = 'the check 1 ledger records the soak after the swap with five distinct revisions, the failures apart, and the coverage of the replaced check';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C153-replace-pull-request-target/evidence/check-1.md'), 'utf8');
  const i = text.search(/^## Soak after the swap/m);
  assert.ok(i >= 0, 'no section "Soak after the swap"');
  const soak = text.slice(i);
  const j = soak.search(/^## Failures/m);
  assert.ok(j > 0, 'the failures are not kept apart');
  const ok = soak.slice(0, j);
  const revs = new Set([...ok.matchAll(/\b[0-9a-f]{40}\b/g)].map((m) => m[0]));
  assert.ok(revs.size >= 5, `${revs.size} distinct revisions, not five`);
  assert.ok([...ok.matchAll(/\b\d{11}\b/g)].length >= revs.size, 'a revision without its run id');
  const k = text.search(/^## Coverage of the replaced check/m);
  assert.ok(k >= 0, 'no section "Coverage of the replaced check"');
  const cov = text.slice(k);
  for (const word of ['CTL42', 'CTL23', 'detective']) assert.ok(cov.includes(word), `the coverage does not name ${word}`);
}
