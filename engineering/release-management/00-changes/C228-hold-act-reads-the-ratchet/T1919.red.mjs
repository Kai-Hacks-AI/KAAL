// Case release/T1919 tests: release/C228. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { casesAreGreen, applicableCasesAreGreen } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T1919';
export const tests = ['release/C228'];
export const title = "every other red still holds, an empty allowance gives today's result and the Changes are judged together with the same allowance";
export async function run() {
  const applicable = [{ id: 'release/T1' }, { id: 'release/T2' }, { id: 'release/T3', parked: true }];
  const observed = { 'release/T1': 'GREEN', 'release/T2': 'RED' };
  const r = casesAreGreen({ applicable, observed, allowed: ['release/T9'] });
  assert.equal(r.verdict, 'FAIL', 'a red that is not allowed still holds');
  assert.deepEqual(r.findings.filter((f) => f.fail).map((f) => f.id), ['release/T2', 'release/T3']);
  assert.equal(r.progress.allowed, 0, 'an id that is allowed but not applicable allows nothing');
  const none = casesAreGreen({ applicable, observed });
  assert.deepEqual({ ...none, progress: { ...none.progress, allowed: undefined } }, { ...r, progress: { ...r.progress, allowed: undefined } }, 'an empty allowance is today\'s result');
  const two = applicableCasesAreGreen({ changes: [{ id: 'a/C1', applicable: [{ id: 'release/T2' }] }], observed: { 'release/T2': 'RED' }, allowed: ['release/T2'] });
  assert.equal(two.verdict, 'PASS', 'the Changes are judged together with the same allowance');
}
