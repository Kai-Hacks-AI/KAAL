// Case release/T1908 tests: release/C227. Scenario A of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1908';
export const tests = ['release/C227'];
export const title = 'a candidate behind main gets one SYNC, only after the slot is free, and is not promoted by that decision';
export async function run() {
  const decideNext = await next();
  const d = decideNext(facts());
  assert.equal(d.action, 'sync');
  assert.equal(d.collector, 'kaal/release/b');
  assert.equal(d.main, M1, 'the SYNC is for the main that is now');
  assert.notEqual(d.action, 'advance');
}
