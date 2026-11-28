// Case release/T1807 tests: release/C205. The legacy pull_request_target admission source of check 3 is gone, and nothing on pull_request_target reports the required name. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1807';
export const tests = ['release/C205'];
export const title = 'the legacy admission source is removed and no pull_request_target workflow source reports Change Isolation (review)';
export async function run() {
  const dir = join(repo, 'engineering/release-management/05-src/wiring/workflows');
  assert.equal(existsSync(join(dir, 'merge-group-admission.yml')), false, 'the legacy admission source is still present');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml'))) {
    const text = readFileSync(join(dir, f), 'utf8');
    const code = text.split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
    if (/^\s*pull_request_target:/m.test(code)) assert.doesNotMatch(code, /^\s*name:\s*Change Isolation \(review\)\s*$/m, `${f}: reports the required name on pull_request_target`);
  }
  assert.equal(existsSync(join(dir, 'change-isolation-admission-plain.yml')), true, 'the plain admission source is the one that remains');
}
