// Case release/T1818 tests: release/C208. The shape of the check 3 removal WIRE passes rule 1 against the real declaration. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1818';
export const tests = ['release/C208'];
export const title = 'a retirement WIRE with its two CTL20 companions passes rule 1 on the real declaration';
export async function run() {
  const { check } = await import(pathToFileURL(join(repo, 'engineering/change-isolation/check.mjs')).href);
  const D = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/';
  assert.deepEqual(check(['.github/workflows/merge-group-admission.yml', D + 'baseline.json', D + 'history.jsonl']), [], 'the retirement WIRE is reported by rule 1');
  assert.equal(check(['.github/workflows/merge-group-admission.yml', 'engineering/x.md']).length, 1, '.github plus a solution path is not reported');
}
