// Case release/T1422 tests: release/C131
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const id = 'release/T1422';
export const tests = ['release/C131'];
export const title = 'the preventive control gate verify Triggers declares no ratchet any more (release/C267): no strategy, baseline-source, owner or exit, and no baseline file, with no deadline and no ratchet station';
export async function run() {
  const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
  const rec = readFileSync(`${repo}/engineering/release-management/04-controls/CTL20-gate-verify-triggers/CTL20.md`, 'utf8').split('---')[1];
  assert.match(rec, /^type: preventive$/m); assert.match(rec, /^has: \[release\/I50\]$/m);
  // release/C267: the ratchet has ended; the record declares none of its fields and the baseline file is gone
  for (const k of ['strategy', 'baseline-source', 'owner', 'exit']) assert.doesNotMatch(rec, new RegExp(`^${k}:`, 'm'));
  assert.equal(existsSync(`${repo}/engineering/release-management/04-controls/CTL20-gate-verify-triggers/baseline.json`), false, 'the baseline file is still there');
  assert.doesNotMatch(rec, /deadline/i); assert.doesNotMatch(rec, /^stations:.*ratchet/m);
}
