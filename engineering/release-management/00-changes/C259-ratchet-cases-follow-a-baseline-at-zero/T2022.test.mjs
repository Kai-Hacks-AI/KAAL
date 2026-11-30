// Case release/T2022 tests: release/C259. A ratchet at zero cannot grow and takes no history line without a shrink.
import assert from 'node:assert/strict';
import { judgeProgress } from '../../../../packages/kaal-controls/skills/kaal-controls/scripts/ratchet.mjs';
export const id = 'release/T2022';
export const tests = ['release/C259'];
export const title = 'judgeProgress over a baseline at zero passes no change and fails growth and a history line without a shrink';
export async function run() {
  const last = { at: '2026-11-30T22:26Z', change: 'release/C229', from: 1, to: 0, removed: ['.github/workflows/old.yml'] };
  const base = { baseline: [], history: [last] };
  const change = { id: 'release/C999', exists: true };
  const window = { from: '2000-01-01T00:00Z', to: '3000-01-01T00:00Z' };
  assert.equal(judgeProgress({ base, head: { baseline: [], history: [last] }, change, window }).verdict, 'PASS', 'no change at zero must pass');
  const grew = judgeProgress({ base, head: { baseline: ['.github/workflows/new.yml'], history: [last] }, change, window });
  assert.equal(grew.verdict, 'FAIL');
  assert.equal(grew.reason, 'baseline-grew');
  const line = judgeProgress({ base, head: { baseline: [], history: [last, { at: '2999-01-01T00:00Z', change: 'release/C999', from: 0, to: 0, removed: [] }] }, change, window });
  assert.equal(line.verdict, 'FAIL');
  assert.equal(line.reason, 'history-without-change');
}
