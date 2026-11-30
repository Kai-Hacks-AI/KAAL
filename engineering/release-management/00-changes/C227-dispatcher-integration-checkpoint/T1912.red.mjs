// Case release/T1912 tests: release/C227. Scenario E of the CPO handover (30 Nov).
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1912';
export const tests = ['release/C227'];
export const title = 'a SYNC that passed its checks and awaits human approval makes the Dispatcher wait and never advance';
export async function run() {
  const decideNext = await next();
  const s = sync({ approved: false });
  const d = decideNext(facts({ candidates: [candidate({ sync: s })] }));
  assert.equal(d.action, 'hold');
  assert.equal(d.reason, 'sync-awaiting-approval');
  assert.equal(d.detail, '#7001');
}
