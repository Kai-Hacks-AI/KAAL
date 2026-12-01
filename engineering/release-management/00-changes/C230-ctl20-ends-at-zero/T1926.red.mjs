// Case release/T1926 tests: release/C230. verify Triggers is plain when the base holds no baseline file, and reads no ratchet history. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1926';
export const tests = ['release/C230'];
export const title = 'verify Triggers fails any use of pull_request_target when the base holds no baseline file, judges a present baseline as today, and stays UNKNOWN on an unreadable one; no history is read';
export async function run() {
  const { judge, BASELINE } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/triggers/verify-triggers.mjs`).href);
  const a = { '.github/workflows/a.yml': 'on:\n  pull_request:\n' };
  const use = { ...a, '.github/workflows/b.yml': 'on:\n  pull_request_target:\n' };
  assert.equal(judge({ base: a, head: a }).verdict, 'PASS', 'no baseline on the base and no use: PASS');
  assert.equal(judge({ base: a, head: use }).verdict, 'FAIL', 'no baseline on the base: any use fails, with no allowance');
  assert.equal(judge({ base: { ...use, [BASELINE]: JSON.stringify(['.github/workflows/b.yml']) }, head: { ...use, [BASELINE]: JSON.stringify(['.github/workflows/b.yml']) } }).verdict, 'PASS', 'a present baseline is judged as today');
  assert.equal(judge({ base: { ...a, [BASELINE]: 'not json' }, head: a }).verdict, 'UNKNOWN', 'an unreadable baseline is UNKNOWN');
}
