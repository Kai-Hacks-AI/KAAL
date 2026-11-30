// Case release/T1910 tests: release/C227. Scenario C of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1910';
export const tests = ['release/C227'];
export const title = 'a candidate that already contains main gets no SYNC and no merge commit, and still needs successful integration evidence';
export async function run() {
  const decideNext = await next();
  const cur = candidate({ containsMain: true });
  const d = decideNext(facts({ candidates: [cur] }));
  assert.equal(d.action, 'verify');
  assert.notEqual(d.action, 'sync', 'no redundant merge commit');
  assert.equal(decideNext(facts({ candidates: [{ ...cur, integration: evidence() }] })).action, 'advance');
}
