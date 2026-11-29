// Case release/T1847 tests: release/C209. Modes. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1847';
export const tests = ['release/C209'];
export const title = 'detective mode reports and exits 0; preventive mode exits 1 on FAIL and UNKNOWN, 0 on PASS and REPORT; the mode comes from the flag entry';
export async function run() {
  const { exitFor, modeFromFlags } = await load('cli.mjs');
  for (const v of ['FAIL', 'UNKNOWN']) {
    assert.equal(exitFor(v, 'detective'), 0, `${v} blocks in detective mode`);
    assert.equal(exitFor(v, 'preventive'), 1, `${v} does not block in preventive mode`);
  }
  for (const v of ['PASS', 'REPORT']) assert.equal(exitFor(v, 'preventive'), 0, `${v} blocks in preventive mode`);
  const flags = (value) => JSON.stringify({ schema: 'kaal-controls/flags@1', flags: [{ control: 'release/CTL43', place: 'Auditing', name: 'KAAL_RELEASE_VERIFY_RULESET_DRIFT', value }] });
  assert.equal(modeFromFlags(flags('advisory')), 'detective', 'advisory is not detective');
  assert.equal(modeFromFlags(flags('on')), 'preventive', 'on is not preventive');
  assert.equal(modeFromFlags('{}'), 'unknown', 'a missing entry is not unknown');
}
