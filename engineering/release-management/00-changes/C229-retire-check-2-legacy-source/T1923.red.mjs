// Case release/T1923 tests: release/C229. The carried Cases lose their subject and nothing else. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1923';
export const tests = ['release/C229'];
export const title = 'T1320 reads the plain Branching source, and T1641, T1644 and T1866 no longer name lineage-synchronization.yml';
const read = (p) => readFileSync(join(repo, 'engineering/release-management', p), 'utf8');
export async function run() {
  const t1320 = read('05-src/wiring/T1320.test.mjs');
  assert.match(t1320, /branching-plain\.yml/, 'T1320 does not read the plain source');
  assert.doesNotMatch(t1320, /lineage-synchronization\.yml/, 'T1320 still reads the legacy source');
  for (const f of ['T1641', 'T1644']) {
    const text = read(`00-changes/C168-replaced-checks-take-the-old-names/${f}.test.mjs`);
    assert.doesNotMatch(text, /['"]lineage-synchronization\.yml['"]/, `${f} still names the retired source`);
  }
  assert.match(read('00-changes/C168-replaced-checks-take-the-old-names/T1641.test.mjs'), /\(legacy/, 'T1641 does not assert that no legacy job remains');
  assert.match(read('00-changes/C168-replaced-checks-take-the-old-names/T1644.test.mjs'), /\(legacy/, 'T1644 does not assert that no legacy job remains');
  assert.doesNotMatch(read('00-changes/C216-retire-check-4-legacy-source/T1866.test.mjs'), /lineage-synchronization\.yml/, 'T1866 still expects the retired source');
}
