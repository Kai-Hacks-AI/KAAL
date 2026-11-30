// Case release/T1922 tests: release/C229. The legacy pull_request_target source of check 2 is gone, and nothing on pull_request_target reports Branching. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1922';
export const tests = ['release/C229'];
export const title = 'the legacy Branching source is removed and no pull_request_target workflow source reports Branching';
export async function run() {
  const dir = join(repo, 'engineering/release-management/05-src/wiring/workflows');
  assert.equal(existsSync(join(dir, 'lineage-synchronization.yml')), false, 'the legacy Branching source is still present');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml'))) {
    const code = readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
    if (/^\s*pull_request_target:/m.test(code)) assert.doesNotMatch(code, /^\s+name:\s*Branching\b/m, `${f}: reports Branching on pull_request_target`);
  }
  assert.equal(existsSync(join(dir, 'branching-plain.yml')), true, 'the plain source is the one that remains');
}
