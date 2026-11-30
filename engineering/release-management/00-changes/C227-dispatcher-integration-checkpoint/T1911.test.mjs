// Case release/T1911 tests: release/C227. Scenario D of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1911';
export const tests = ['release/C227'];
export const title = 'evidence of an older main or an older candidate tip is stale: the candidate is reassessed, never advanced';
export async function run() {
  const decideNext = await next();
  const cur = candidate({ containsMain: true, integration: evidence() });
  assert.equal(decideNext(facts({ candidates: [cur] })).action, 'advance');
  const moved = decideNext(facts({ main: M2, candidates: [{ ...cur, containsMain: false }] }));
  assert.equal(moved.action, 'sync', 'main moved: synchronize again');
  const movedCurrent = decideNext(facts({ main: M2, candidates: [{ ...cur, integration: evidence({ main: M1 }) }] }));
  assert.equal(movedCurrent.action, 'verify', 'evidence of an older main does not count');
  const newTip = decideNext(facts({ candidates: [{ ...cur, tip: TIP2 }] }));
  assert.equal(newTip.action, 'verify', 'evidence of an older candidate tip does not count');
}
