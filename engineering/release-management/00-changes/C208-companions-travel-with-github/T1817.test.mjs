// Case release/T1817 tests: release/C208. Rule 1 of the isolation check does not report a declared companion. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1817';
export const tests = ['release/C208'];
export const title = 'a declared companion next to .github is not outside it; an undeclared file is';
export async function run() {
  const { check } = await import(pathToFileURL(join(repo, 'engineering/change-isolation/check.mjs')).href);
  const D = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/';
  const BP = D + 'baseline.json', HP = D + 'history.jsonl';
  const locations = { roots: ['.github'], wirable: ['.github'], files: [], companions: [{ path: BP, shape: 'baseline-list' }, { path: HP, shape: 'history-line' }] };
  const read = () => locations;
  assert.deepEqual(check(['.github/workflows/old.yml', BP, HP], { read }), [], 'the declared companions are reported by rule 1');
  const out = check(['.github/workflows/old.yml', BP, 'engineering/x.md'], { read });
  assert.equal(out.length, 1, 'a solution path next to .github and a companion is not reported exactly once');
  assert.match(out[0], /engineering\/x\.md/);
  assert.equal(check(['.github/workflows/old.yml', D + 'other.json'], { read }).length, 1, 'an undeclared file next to the companions is not reported');
  const none = () => { throw new Error('unreachable'); };
  assert.equal(check(['.github/workflows/old.yml', BP, HP], { read: none }).length, 2, 'with no declaration the companions are not reported as before');
}
