// Case release/T1914 tests: release/C227. Scenario G of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1914';
export const tests = ['release/C227'];
export const title = 'the same facts give the same decision, and an open SYNC or the selected candidate is never raised or replaced twice';
export async function run() {
  const decideNext = await next();
  const f = facts();
  assert.deepEqual(decideNext(f), decideNext(f));
  const withSync = facts({ candidates: [candidate({ sync: sync() })] });
  assert.notEqual(decideNext(withSync).action, 'sync', 'a SYNC for this candidate and this main is open: no second one');
  const two = facts({ candidates: [candidate({ order: 1, sync: sync() }), candidate({ collector: 'kaal/release/c', order: 2 })] });
  const d = decideNext(two);
  assert.equal(d.collector, 'kaal/release/b', 'the selected candidate is kept');
  assert.ok(!(d.action === 'sync' && d.collector === 'kaal/release/c'), 'the waiting candidate is not synchronized');
}
