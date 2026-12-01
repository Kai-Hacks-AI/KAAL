// Case release/T1925 tests: release/C230. CTL20 has ended at zero and is a plain preventive control, its history kept. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1925';
export const tests = ['release/C230'];
export const title = 'CTL20 is a plain preventive control: no baseline file, no ratchet strategy, its history kept and ending at 0';
export async function run() {
  const dir = join(repo, 'engineering/release-management/04-controls/CTL20-gate-verify-triggers');
  assert.equal(existsSync(join(dir, 'baseline.json')), false, 'the baseline file is still there');
  assert.doesNotMatch(readFileSync(join(dir, 'CTL20.md'), 'utf8'), /^strategy:\s*ratchet\s*$/m, 'CTL20 still declares the ratchet');
  const lines = readFileSync(join(dir, 'history.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.ok(lines.length >= 2, 'the history was not kept');
  assert.equal(lines.at(-1).to, 0, 'the history does not end at 0');
}
