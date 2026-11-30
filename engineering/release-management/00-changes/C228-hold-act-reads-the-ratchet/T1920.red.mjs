// Case release/T1920 tests: release/C228. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { casesAreGreen, applicableCasesAreGreen } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T1920';
export const tests = ['release/C228'];
export const title = "the allowed ids come only from the ratchet's PASS answer: the listed ids observed RED are allowed, and BLOCK, UNKNOWN, a malformed list or an unreadable export allows nothing";
export async function run() {
  const { allowedFrom } = await import('../../05-src/phase/lib/allowed-red.mjs');
  const ids = ['release/T2', 'release/T3'];
  const observed = { 'release/T1': 'GREEN', 'release/T2': 'RED', 'release/T3': 'GREEN' };
  const pass = async (i) => ({ verdict: 'PASS', next: i.baseline });
  assert.deepEqual(await allowedFrom({ ids: ['release/T2'], observed, previous: ['release/T2'], judge: pass }), ['release/T2'], 'a PASS allows the listed ids that are observed RED');
  assert.deepEqual(await allowedFrom({ ids, observed, previous: ids, judge: async () => ({ verdict: 'BLOCK' }) }), [], 'BLOCK allows nothing');
  assert.deepEqual(await allowedFrom({ ids, observed, previous: ids, judge: async () => ({ verdict: 'UNKNOWN' }) }), [], 'UNKNOWN allows nothing');
  assert.deepEqual(await allowedFrom({ ids, observed, previous: ids, judge: async () => { throw new Error('the export cannot be read'); } }), [], 'an unreadable export allows nothing');
  assert.deepEqual(await allowedFrom({ ids: 'not a list', observed, previous: ids, judge: pass }), [], 'a malformed list allows nothing');
}
