// Case release/T1924 tests: release/C229. The ledger of check 2 holds the soak after the corrected install, failures apart, and the coverage of the replaced check. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1924';
export const tests = ['release/C229'];
export const title = 'the check 2 ledger records the soak after the corrected install: five distinct revisions, two cancelled runs, failures apart, and the coverage of the replaced check';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C153-replace-pull-request-target/evidence/check-2.md'), 'utf8');
  const i = text.search(/^## Soak after the corrected install/m);
  assert.ok(i >= 0, 'no section "Soak after the corrected install"');
  const soak = text.slice(i);
  const j = soak.search(/^## Failures/m);
  assert.ok(j > 0, 'the failures are not kept apart');
  const ok = soak.slice(0, j);
  const revs = new Set([...ok.matchAll(/\b[0-9a-f]{40}\b/g)].map((m) => m[0]));
  assert.ok(revs.size >= 5, `${revs.size} distinct revisions, not five`);
  assert.ok([...ok.matchAll(/\b\d{11}\b/g)].length >= revs.size, 'a revision without its run id');
  assert.ok((ok.match(/cancel/gi) || []).length >= 2, 'fewer than two cancelled runs recorded');
  const k = text.search(/^## Coverage of the replaced check/m);
  assert.ok(k >= 0, 'no section "Coverage of the replaced check"');
  for (const word of ['CTL37', 'CTL38', 'CTL39', 'CTL45']) assert.ok(text.slice(k).includes(word), `the coverage does not name ${word}`);
}
