// Case release/T1903 tests: release/C224. The legacy pull_request_target source of check 1 is gone, and nothing on pull_request_target reports the required name. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1903';
export const tests = ['release/C224'];
export const title = 'the legacy Change Isolation source is removed and no pull_request_target workflow source reports Change Isolation';
export async function run() {
  const dir = join(repo, 'engineering/release-management/05-src/wiring/workflows');
  assert.equal(existsSync(join(dir, 'change-isolation.yml')), false, 'the legacy Change Isolation source is still present');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml'))) {
    const code = readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
    if (/^\s*pull_request_target:/m.test(code)) assert.doesNotMatch(code, /^\s*name:\s*Change Isolation\s*$/m, `${f}: reports the required name on pull_request_target`);
  }
  assert.equal(existsSync(join(dir, 'change-isolation-plain.yml')), true, 'the plain source is the one that remains');
}
