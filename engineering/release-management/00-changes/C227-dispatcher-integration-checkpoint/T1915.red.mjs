// Case release/T1915 tests: release/C227. Scenario H of the CPO handover (30 Nov). Executable draft: RED until the DO builds 05-src/promotion-raise/next.mjs.
import assert from 'node:assert/strict';
import { M1, M2, TIP, TIP2, candidate, facts, sync, evidence, next } from './facts.mjs';
export const id = 'release/T1915';
export const tests = ['release/C227'];
export const title = 'while another promotion occupies the slot nothing is synchronized and every candidate stays a draft';
export async function run() {
  const decideNext = await next();
  const open = [{ number: 3400, head: 'kaal/change/a', base: 'main' }];
  const d = decideNext(facts({ open, candidates: [candidate(), candidate({ collector: 'kaal/release/c', order: 2 })] }));
  assert.equal(d.action, 'wait');
  assert.equal(d.reason, 'slot-taken');
  assert.equal(d.detail, '#3400');
}
