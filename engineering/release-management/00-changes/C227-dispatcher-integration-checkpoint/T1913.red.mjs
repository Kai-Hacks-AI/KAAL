// Case release/T1913 tests: release/C227. Scenario F of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1913';
export const tests = ['release/C227'];
export const title = 'failed, incomplete or unreadable integration evidence blocks the candidate visibly and is never read as success';
export async function run() {
  const decideNext = await next();
  for (const [integration, reason] of [[evidence({ verdict: 'FAIL' }), 'integration-failed'], [evidence({ verdict: 'REPORT' }), 'integration-failed'], [evidence({ verdict: 'UNKNOWN' }), 'evidence-unreadable'], [{ candidate: TIP, main: M1 }, 'evidence-unreadable']]) {
    const d = decideNext(facts({ candidates: [candidate({ containsMain: true, integration })] }));
    assert.equal(d.action, 'hold', reason);
    assert.equal(d.reason, reason);
    assert.deepEqual(d.held.map((h) => h.collector), ['kaal/release/b'], 'the blocked candidate stays visible with its reason');
  }
}
