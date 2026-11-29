// Case release/T1895 tests: release/C221. The workflow-names Case owns its five names, and the live CTL36 baseline is judged by shape alone. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1895';
export const tests = ['release/C221'];
export const title = 'T1403 owns its five names and never reads the live baseline, and the live baseline is a sorted list of unique generic-name entries of workflow files';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/00-changes/C124-workflow-names/T1403.test.mjs'), 'utf8');
  assert.doesNotMatch(text, /baselineFile/, 'T1403 still reads the live baseline');
  for (const f of ['branching-audit', 'change-isolation', 'ci', 'lineage-synchronization', 'promotion-source']) assert.ok(text.includes(`.github/workflows/${f}.yml:generic-name`), `T1403 does not carry ${f}`);
  const live = JSON.parse(readFileSync(join(repo, 'engineering/release-management/04-controls/CTL36-verify-workflow-names/baseline.json'), 'utf8'));
  assert.ok(Array.isArray(live));
  assert.deepEqual(live, [...live].sort(), 'the live baseline is not sorted');
  assert.equal(new Set(live).size, live.length, 'the live baseline has a duplicate');
  assert.ok(live.every((e) => /^\.github\/workflows\/[^/:]+\.yml:generic-name$/.test(e)), 'a live entry is not a generic-name finding of a workflow file');
}
