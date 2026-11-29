// Case release/T1866 tests: release/C216. The carried Cases T1641 and T1644 lose the one list element naming the retired source and nothing else. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1866';
export const tests = ['release/C216'];
export const title = 'T1641 and T1644 no longer name promotion-source.yml and still name the other two legacy workflows';
export async function run() {
  const dir = join(repo, 'engineering/release-management/00-changes/C168-replaced-checks-take-the-old-names');
  for (const f of ['T1641.test.mjs', 'T1644.test.mjs']) {
    const text = readFileSync(join(dir, f), 'utf8');
    assert.doesNotMatch(text, /['"]promotion-source\.yml['"]/, `${f} still names the retired source`);
    for (const kept of ['change-isolation.yml', 'lineage-synchronization.yml']) assert.match(text, new RegExp(`['"]${kept.replace('.', '\\.')}['"]`), `${f} lost ${kept}`);
  }
}
