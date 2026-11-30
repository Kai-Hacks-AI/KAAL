// Case release/T1904 tests: release/C224. The four carried Cases lose only their subject and keep their expectations. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const read = (p) => readFileSync(join(repo, p), 'utf8');
export const id = 'release/T1904';
export const tests = ['release/C224'];
export const title = 'T1641, T1644, T1866 and T1571 no longer depend on the legacy Change Isolation workflow and keep the expectations it gave';
export async function run() {
  const c168 = 'engineering/release-management/00-changes/C168-replaced-checks-take-the-old-names/';
  for (const f of ['T1641.test.mjs', 'T1644.test.mjs']) {
    const text = read(c168 + f);
    assert.doesNotMatch(text, /['"]change-isolation\.yml['"]/, `${f} still names the retired legacy workflow`);
    assert.match(text, /['"]lineage-synchronization\.yml['"]/, `${f} lost lineage-synchronization.yml`);
  }
  const t1866 = read('engineering/release-management/00-changes/C216-retire-check-4-legacy-source/T1866.test.mjs');
  assert.doesNotMatch(t1866, /\['change-isolation\.yml'/, 'T1866 still expects the retired legacy workflow in the lists');
  assert.match(t1866, /lineage-synchronization\.yml/, 'T1866 lost lineage-synchronization.yml');
  const t1571 = read('engineering/release-management/05-src/wiring/T1571.test.mjs');
  assert.doesNotMatch(t1571, /\.github\/workflows\/change-isolation\.yml/, 'T1571 still reads the installed legacy workflow');
  assert.doesNotMatch(t1571, /OLD_FETCH/, 'T1571 still runs the legacy steps');
  assert.match(t1571, /KAAL_ATTESTATION, 'deferred'/);
  assert.match(t1571, /"\$HEAD" --base "\$BASE" --base-ref "\$BASE_REF"/, 'T1571 lost the command tail');
  assert.match(t1571, /judge-github-alone\\\.mjs --head/, 'T1571 lost the .github alone entry');
}
