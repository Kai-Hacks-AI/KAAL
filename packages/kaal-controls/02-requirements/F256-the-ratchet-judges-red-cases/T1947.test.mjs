// Case controls/T1947 tests: controls/F256
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/red-ratchet.mjs');
const RATCHET = join(pkg, 'skills/kaal-controls/scripts/ratchet.mjs');
export const id = 'controls/T1947';
export const tests = ['controls/F256'];
export const title = 'judgeRedRatchet takes the RED Cases as the findings of the ratchet: an unlisted red, a listed Case that is green and a baseline that grew block, a run that cannot be observed is UNKNOWN, a shrinking baseline passes, and the answer is the ratchet\'s own with the findings in order, whatever the order of the Cases';
const O = (id, state) => ({ id, state });
const deepFreeze = (x) => { if (x && typeof x === 'object') { Object.freeze(x); Object.values(x).forEach(deepFreeze); } return x; };
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/red-ratchet.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.deepEqual(Object.keys(m), ['judgeRedRatchet'], 'red-ratchet.mjs exports more or less than judgeRedRatchet');
  const { judgeRun } = await import(pathToFileURL(RATCHET).href);
  const j = (o) => m.judgeRedRatchet({ complete: true, observed: [], baseline: [], previous: [], ...o });
  // a listed red stays accepted
  let r = j({ observed: [O('a', 'RED'), O('b', 'GREEN')], baseline: ['a'], previous: ['a'] });
  assert.deepEqual([r.verdict, r.blocked, r.next, r.new, r.stale], ['PASS', false, ['a'], [], []], 'a listed red did not pass');
  // an unlisted red blocks
  r = j({ observed: [O('a', 'RED'), O('b', 'RED')], baseline: ['a'], previous: ['a'] });
  assert.deepEqual([r.verdict, r.blocked, r.new, r.reasons], ['FAIL', true, ['b'], ['new-finding']], 'an unlisted red did not block');
  // a listed Case that is green blocks: the allowance is stale
  r = j({ observed: [O('a', 'GREEN')], baseline: ['a'], previous: ['a'] });
  assert.deepEqual([r.verdict, r.blocked, r.stale, r.reasons], ['FAIL', true, ['a'], ['stale-allowance']], 'a listed Case that is green did not block');
  // a baseline that grew blocks, even when every listed Case is red
  r = j({ observed: [O('a', 'RED'), O('b', 'RED')], baseline: ['a', 'b'], previous: ['a'] });
  assert.deepEqual([r.verdict, r.blocked, r.grew, r.reasons], ['FAIL', true, ['b'], ['baseline-grew']], 'a baseline that grew did not block');
  // a baseline that shrank passes and is the next one
  r = j({ observed: [O('a', 'RED'), O('b', 'GREEN')], baseline: ['a'], previous: ['a', 'b'] });
  assert.deepEqual([r.verdict, r.next], ['PASS', ['a']], 'a shrinking baseline did not pass');
  // an empty baseline that stays empty is spent
  r = j({ observed: [O('a', 'GREEN')] });
  assert.deepEqual([r.verdict, r.spent, r.then], ['PASS', true, 'preventive'], 'an empty baseline was not spent');
  // no reference: the first adoption is not judged here
  r = m.judgeRedRatchet({ complete: true, observed: [O('a', 'RED')], baseline: ['a'] });
  assert.deepEqual([r.verdict, r.blocked, r.reason], ['UNKNOWN', true, 'no-reference'], 'a missing previous baseline was not UNKNOWN');
  // unknown is never clean, even when every Case that ran is green
  const unknown = (o, reason, what) => { const x = j(o); assert.deepEqual([x.verdict, x.blocked, x.reason], ['UNKNOWN', true, reason], what); };
  unknown({ complete: false, observed: [O('a', 'GREEN')] }, 'run-incomplete', 'an incomplete run was not UNKNOWN');
  unknown({ complete: undefined, observed: [O('a', 'GREEN')] }, 'run-incomplete', 'completeness was assumed');
  unknown({ observed: [O('a', 'GREEN'), O('b', 'UNKNOWN')] }, 'case-did-not-run-to-its-assertion', 'a Case that did not run to its assertion was not UNKNOWN');
  unknown({ observed: [O('a', 'GREEN')], baseline: ['x'], previous: ['x'] }, 'listed-case-absent', 'a listed id that was not run was read as resolved');
  unknown({ observed: [O('a', 'red')] }, 'observed-malformed', 'a malformed state was accepted');
  unknown({ observed: [O('', 'RED')] }, 'observed-malformed', 'an empty id was accepted');
  unknown({ observed: 'a' }, 'observed-malformed', 'a non-list observation was accepted');
  unknown({ observed: [O('a', 'RED'), O('a', 'RED')], baseline: ['a'], previous: ['a'] }, 'observed-duplicate', 'a duplicated Case was accepted');
  unknown({ observed: [O('a', 'RED')], baseline: [{ id: 'a', reference: 'x' }], previous: ['a'] }, 'incompatible-reference', 'a baseline of records was read');
  unknown({ observed: [O('a', 'RED')], baseline: 'a', previous: ['a'] }, 'incompatible-reference', 'a baseline that is no list was accepted');
  // it is the ratchet's own answer for the same findings
  const cases = [
    { observed: [O('a', 'RED'), O('b', 'GREEN'), O('c', 'RED')], baseline: ['a', 'c'], previous: ['a', 'c', 'd'] },
    { observed: [O('a', 'RED'), O('b', 'RED')], baseline: ['a'], previous: ['a'] },
    { observed: [O('a', 'GREEN')], baseline: ['a'], previous: ['a', 'z'] },
    { observed: [O('a', 'GREEN'), O('b', 'GREEN')], baseline: [], previous: [] },
  ];
  for (const c of cases) assert.deepEqual(j(c), judgeRun({ findings: c.observed.filter((o) => o.state === 'RED').map((o) => o.id).sort(), baseline: c.baseline, previous: c.previous }), 'the answer is not the ratchet\'s own');
  // pure: frozen input is accepted, the order of the Cases changes nothing
  const input = deepFreeze({ complete: true, observed: [O('a', 'RED'), O('b', 'GREEN'), O('c', 'RED')], baseline: ['a', 'c'], previous: ['a', 'c'] });
  const forward = m.judgeRedRatchet(input);
  const back = m.judgeRedRatchet({ ...input, observed: [...input.observed].reverse() });
  assert.deepEqual(back, forward, 'the order of the Cases changed the answer');
}
