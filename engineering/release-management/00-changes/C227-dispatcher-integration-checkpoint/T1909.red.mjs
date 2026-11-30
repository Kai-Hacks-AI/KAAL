// Case release/T1909 tests: release/C227. Scenario B of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1909';
export const tests = ['release/C227'];
export const title = 'a conflict is never claimed as a successful SYNC: unresolved holds, resolved advances only with integration evidence of the combined state';
export async function run() {
  const decideNext = await next();
  const held = decideNext(facts({ candidates: [candidate({ sync: sync({ conflicts: 'unresolved' }) })] }));
  assert.equal(held.action, 'hold');
  assert.equal(held.reason, 'conflict-unresolved');
  const resolved = candidate({ sync: sync({ state: 'merged', approved: true, conflicts: 'resolved' }), containsMain: true });
  assert.equal(decideNext(facts({ candidates: [resolved] })).action, 'verify', 'resolved but not yet verified is not ready');
  const ok = decideNext(facts({ candidates: [{ ...resolved, integration: evidence() }] }));
  assert.equal(ok.action, 'advance');
}
