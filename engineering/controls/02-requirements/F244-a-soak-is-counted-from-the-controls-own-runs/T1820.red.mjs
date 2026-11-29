// Case controls/T1820 tests: controls/F244. Enduring; parked RED in the PLAN (`.red.mjs`, not run by the lane), renamed to `.test.mjs` by the DO.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const ADAPTER = join(repo, 'packages/kaal-engineering/13-source/controls/soak.mjs');
export const id = 'controls/T1820';
export const tests = ['controls/F244'];
export const title = 'a soak is counted from the control\'s own runs on the library: only proven runs count, A is a PASS the reference agrees with, P a refusal (REPORT or FAIL) the reference also refuses, a disagreement, an UNKNOWN run or a run without a reference counts nowhere, a revision counts once, and a malformed input is UNKNOWN';
// An enduring Case over made-up runs: it holds for any control that adopts the adapter, never over a control's current evidence.
export async function run() {
  assert.ok(existsSync(ADAPTER), 'packages/kaal-engineering/13-source/controls/soak.mjs is absent');
  const { soakCount } = await import(pathToFileURL(ADAPTER).href);
  const id = 'x/CTL1', required = { A: 2, P: 1 };
  const r = (run, sha, verdict, reference) => ({ run, sha, verdict, ...(reference ? { reference } : {}) });
  const count = (runs, req = required) => soakCount({ id, runs, required: req });
  // 1. A and P: distinct revisions agreeing with the reference; ready only when both are met.
  const ok = count([r('1', 'a', 'PASS', 'success'), r('2', 'b', 'PASS', 'success'), r('3', 'c', 'REPORT', 'failure')]);
  assert.deepEqual(ok, { id, counts: { A: 2, P: 1 }, disagreements: [], unproven: [], uncounted: [], ready: true });
  assert.equal(count([r('1', 'a', 'PASS', 'success'), r('2', 'b', 'PASS', 'success')]).ready, false, 'no provoked failure yet: not ready');
  // 2. A revision counts once per situation, however many runs it has.
  assert.equal(count([r('1', 'a', 'PASS', 'success'), r('2', 'a', 'PASS', 'success'), r('3', 'a', 'PASS', 'success')]).counts.A, 1);
  // 3. A disagreement is listed and counts nowhere; a run without a reference counts nowhere; a refusal is REPORT (detective) or FAIL (preventive).
  const mixed = count([r('1', 'a', 'PASS', 'failure'), r('2', 'b', 'REPORT', 'success'), r('3', 'c', 'PASS'), r('4', 'd', 'REPORT')]);
  assert.deepEqual([mixed.counts, mixed.disagreements, mixed.uncounted], [{ A: 0, P: 0 }, ['1', '2'], ['3', '4']], 'missing evidence is never agreement');
  assert.equal(count([r('1', 'a', 'FAIL', 'failure')]).counts.P, 1, 'a preventive refusal agreeing with the reference is P');
  // 4. A run the library does not prove (an UNKNOWN verdict among them) is listed apart and counts nowhere.
  const bad = count([r('1', 'a', 'PASS', 'success'), r('2', 'b', 'UNKNOWN', 'success'), r('3', 'c', 'MAYBE', 'success')]);
  assert.deepEqual([bad.counts.A, bad.unproven], [1, ['2', '3']]);
  // 5. Malformed input is UNKNOWN, never a count.
  for (const input of [{ id, runs: 'x', required }, { id: '', runs: [], required }, { id, runs: [r('', 'a', 'PASS', 'success')], required }, { id, runs: [r('1', 'a')], required }, { id, runs: [], required: { A: 0, P: 1 } }, { id, runs: [], required: { A: 2 } }, { id, runs: [] }, undefined]) {
    assert.deepEqual(soakCount(input), { verdict: 'UNKNOWN', reason: 'could-not-judge' }, `unknown for ${JSON.stringify(input)}`);
  }
  // 6. The order of the runs changes nothing.
  const runs = [r('1', 'a', 'PASS', 'success'), r('2', 'b', 'PASS', 'failure'), r('3', 'c', 'REPORT', 'failure')];
  assert.deepEqual(count(runs), count([...runs].reverse()));
}
