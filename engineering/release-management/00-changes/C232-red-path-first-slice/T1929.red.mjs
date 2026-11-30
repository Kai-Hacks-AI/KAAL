// Case release/T1929 tests: release/C232. The slice hands the run to Engineering's composition and maps its answer to an exit code. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { exitOf, runSlice } from '../../05-src/red-path/run-slice.mjs';
export const id = 'release/T1929';
export const tests = ['release/C232'];
export const title = 'PASS exits 0, FAIL exits 1, UNKNOWN and anything else exit 2, and the slice returns the answer of the composition it is handed for each of the five outcomes';
// The composition is Engineering's. This fake validates its arguments as the contract does and answers per case; Engineering's Cases prove the rules.
const compose = async (report, args) => {
  assert.ok(report && typeof report.complete === 'boolean' && Array.isArray(report.observed), 'the composition is handed a report');
  assert.equal(typeof args.judgeRedRatchet, 'function', 'the ratchet judge is injected');
  assert.equal(typeof args.judgeRedAdded, 'function', 'the added judge is injected');
  return report.answer;
};
const judges = { judgeRedRatchet: () => ({}), judgeRedAdded: () => ({}) };
const run1 = (answer, over) => runSlice({ compose, report: { complete: true, observed: [], answer }, target: 'collector', ...judges, ...over });
export async function run() {
  assert.equal(exitOf({ verdict: 'PASS' }), 0);
  assert.equal(exitOf({ verdict: 'FAIL' }), 1);
  assert.equal(exitOf({ verdict: 'UNKNOWN' }), 2);
  assert.equal(exitOf({ verdict: 'weird' }), 2);
  assert.equal(exitOf(undefined), 2);
  assert.equal((await run1({ verdict: 'PASS' })).exit, 0, 'the accepted red observed RED passes');
  assert.equal((await run1({ verdict: 'FAIL', findings: ['unlisted-red'] })).exit, 1, 'an unlisted red');
  assert.equal((await run1({ verdict: 'FAIL', findings: ['stale-allowance'] })).exit, 1, 'a stale entry');
  assert.equal((await run1({ verdict: 'FAIL', findings: ['added-outside-plan'] })).exit, 1, 'a grown list outside a PLAN');
  assert.equal((await run1({ verdict: 'UNKNOWN' })).exit, 2, 'an incomplete run');
  assert.equal((await run1({ verdict: 'FAIL', findings: ['planned-red-on-promotion'] }, { target: 'main' })).exit, 1, 'a promotion into main with a planned red');
}
