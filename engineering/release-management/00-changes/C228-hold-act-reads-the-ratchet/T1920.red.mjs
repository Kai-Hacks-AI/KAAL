// Case release/T1920 tests: release/C228. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { casesAreGreen, applicableCasesAreGreen } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T1920';
export const tests = ['release/C228'];
export const title = "the allowed ids come only from Controls' answer: PASS entries are allowed, and UNKNOWN, a malformed file or an unreadable export allows nothing";
export async function run() {
  const { allowedFrom } = await import('../../05-src/phase/lib/allowed-red.mjs');
  const entries = [{ id: 'release/T2', reference: 'controls/R1' }, { id: 'release/T3', reference: 'controls/R1' }];
  const judge = (verdicts) => async () => ({ verdict: 'PASS', allowed: verdicts });
  assert.deepEqual(await allowedFrom({ entries, judge: judge(['release/T2']) }), ['release/T2'], 'only the ids Controls answers PASS for');
  assert.deepEqual(await allowedFrom({ entries, judge: async () => ({ verdict: 'UNKNOWN', allowed: ['release/T2'] }) }), [], 'UNKNOWN allows nothing');
  assert.deepEqual(await allowedFrom({ entries, judge: async () => { throw new Error('the export cannot be read'); } }), [], 'an unreadable export allows nothing');
  assert.deepEqual(await allowedFrom({ entries: 'not a list', judge: judge(['release/T2']) }), [], 'a malformed file allows nothing');
}
