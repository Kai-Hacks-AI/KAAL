// Case release/T1918 tests: release/C228. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { casesAreGreen, applicableCasesAreGreen } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T1918';
export const tests = ['release/C228'];
export const title = "a carried Case that is observed RED or parked and that the ratchet allows does not hold the ACT and is counted as allowed";
export async function run() {
  const applicable = [{ id: 'release/T1' }, { id: 'release/T2' }];
  const r = casesAreGreen({ applicable, observed: { 'release/T1': 'GREEN', 'release/T2': 'RED' }, allowed: ['release/T2'] });
  assert.equal(r.verdict, 'PASS', 'an allowed red does not hold the ACT');
  assert.equal(r.progress.allowed, 1);
  assert.ok(r.findings.some((f) => f.id === 'release/T2' && f.allowed === true));
  const parked = casesAreGreen({ applicable: [{ id: 'release/T3', parked: true }, { id: 'release/T1' }], observed: { 'release/T1': 'GREEN' }, allowed: ['release/T3'] });
  assert.equal(parked.verdict, 'PASS', 'an allowed parked Case does not hold the ACT');
}
