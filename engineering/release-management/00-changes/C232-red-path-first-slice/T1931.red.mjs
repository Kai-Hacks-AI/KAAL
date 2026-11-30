// Case release/T1931 tests: release/C232. The slice is advisory: no workflow, ruleset, flag row or installed file, and the four outcomes are recorded. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1931';
export const tests = ['release/C232'];
export const title = 'the evidence of the slice names the five outcomes with a run output each and the Change installs nothing';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C232-red-path-first-slice/evidence.md'), 'utf8');
  for (const w of ['unlisted red', 'stale entry', 'grown list', 'incomplete run', 'promotion into main']) assert.match(text, new RegExp(w, 'i'), `the evidence does not record: ${w}`);
  assert.ok((text.match(/exit [012]/g) || []).length >= 6, 'fewer than six recorded exit codes');
  const change = readFileSync(join(repo, 'engineering/release-management/00-changes/C232-red-path-first-slice/change.md'), 'utf8');
  assert.match(change, /No required check, no ruleset change, no flag row, no installed file/, 'the Change no longer says it is advisory');
}
