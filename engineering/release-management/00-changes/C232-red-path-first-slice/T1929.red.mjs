// Case release/T1929 tests: release/C232. The slice answers the four outcomes and the positive control with an exit code. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { sliceExit } from '../../05-src/red-path/slice.mjs';
export const id = 'release/T1929';
export const tests = ['release/C232'];
export const title = 'an unlisted red, a stale entry and a grown list outside a PLAN exit 1, an incomplete run exits 2, a planned red on a promotion into main exits 1, and one accepted red observed RED exits 0';
// Stand-ins with the contract the PLAN names: judgeRedRatchet answers PASS, FAIL or UNKNOWN; the PLAN judge answers PASS or FAIL.
const ratchet = ({ complete, observed, baseline, previous }) => {
  if (!complete || !Array.isArray(previous)) return { verdict: 'UNKNOWN' };
  const red = observed.filter((o) => o.state === 'RED').map((o) => o.id);
  if (red.some((id) => !baseline.includes(id))) return { verdict: 'FAIL', findings: ['unlisted-red'] };
  if (baseline.some((id) => observed.find((o) => o.id === id)?.state === 'GREEN')) return { verdict: 'FAIL', findings: ['stale-allowance'] };
  return { verdict: 'PASS' };
};
const addedInPlan = ({ added, phase }) => ({ verdict: added.length && phase !== 'PLAN' ? 'FAIL' : 'PASS' });
const run1 = (over) => sliceExit({ target: 'collector', planned: ['r/T1'], added: [], complete: true, observed: [{ id: 'r/T1', state: 'RED' }], baseline: ['r/T1'], previous: ['r/T1'], phase: 'DO', judgeRedRatchet: ratchet, judgeAddedInPlan: addedInPlan, ...over });
export async function run() {
  assert.equal((await run1({})).exit, 0, 'one accepted red observed RED passes');
  assert.equal((await run1({ baseline: [], previous: [] })).exit, 1, 'an unlisted red blocks');
  assert.equal((await run1({ observed: [{ id: 'r/T1', state: 'GREEN' }] })).exit, 1, 'a stale entry blocks');
  assert.equal((await run1({ baseline: ['r/T1', 'r/T2'], added: ['r/T2'], observed: [{ id: 'r/T1', state: 'RED' }, { id: 'r/T2', state: 'RED' }] })).exit, 1, 'a grown list outside a PLAN blocks');
  assert.equal((await run1({ baseline: ['r/T1', 'r/T2'], added: ['r/T2'], observed: [{ id: 'r/T1', state: 'RED' }, { id: 'r/T2', state: 'RED' }], phase: 'PLAN' })).exit, 0, 'the same growth in a PLAN passes');
  assert.equal((await run1({ complete: false })).exit, 2, 'an incomplete run is exit 2');
  assert.equal((await run1({ target: 'main' })).exit, 1, 'a planned red listed on a promotion into main blocks');
  assert.equal((await run1({ target: 'main', planned: [], baseline: [], previous: [], observed: [{ id: 'r/T1', state: 'GREEN' }] })).exit, 0, 'a promotion with no planned red passes');
}
