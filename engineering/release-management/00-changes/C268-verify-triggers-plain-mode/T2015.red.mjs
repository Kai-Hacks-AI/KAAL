// Case release/T2015 tests: release/C268. An empty accepted baseline lets the head drop its file; a non-empty one does not. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2015';
export const tests = ['release/C268'];
export const title = 'a head that drops the baseline file is judged on its workflows when the accepted baseline is empty, and is UNKNOWN when it is not';
export async function run() {
  const { judge, BASELINE } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/triggers/verify-triggers.mjs`).href);
  const a = { '.github/workflows/a.yml': 'on:\n  pull_request:\n' };
  const use = { ...a, '.github/workflows/b.yml': 'on:\n  pull_request_target:\n' };
  const empty = { ...a, [BASELINE]: '[]' };
  assert.equal(judge({ base: empty, head: a }).verdict, 'PASS', 'an empty accepted baseline, the head drops it, no use');
  assert.equal(judge({ base: empty, head: use }).verdict, 'FAIL', 'an empty accepted baseline, the head drops it, a use');
  assert.equal(judge({ base: { ...use, [BASELINE]: JSON.stringify(['.github/workflows/b.yml']) }, head: use }).verdict, 'UNKNOWN', 'a non-empty accepted baseline cannot be dropped');
  assert.equal(judge({ base: empty, head: { ...a, [BASELINE]: JSON.stringify(['.github/workflows/b.yml']) } }).verdict, 'FAIL', 'growth from empty');
}
