// Case release/T1921 tests: release/C228. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { allowedFrom } from '../../05-src/phase/lib/allowed-red.mjs';
export const id = 'release/T1921';
export const tests = ['release/C228'];
export const title = 'without the injected judgeRedRatchet nothing is allowed, so the ACT holds as it does today';
export async function run() {
  const observed = { 'release/T1': 'RED' };
  assert.deepEqual(await allowedFrom({ ids: ['release/T1'], observed, previous: ['release/T1'] }), [], 'an absent judge allows nothing');
  assert.deepEqual(await allowedFrom({ ids: ['release/T1'], observed, previous: ['release/T1'], judge: 'not a function' }), [], 'a judge that is not a function allows nothing');
}
