// Case change/T7029 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7029';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: an ACT with a non-empty list is open-entry and one that clears its own register is register-changed';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  assert.equal(judgePlannedRed({ phase: 'ACT', before: s([]), after: s([]) }).verdict, 'PASS');
  assert.equal(judgePlannedRed({ phase: 'ACT', before: null, after: null }).verdict, 'PASS');
  const r = judgePlannedRed({ phase: 'ACT', before: s([e(1)]), after: s([e(1)]) });
  assert.deepEqual(kinds(r), ['open-entry']);
  assert.match(r.message, /T1/);
  for (const [b, a] of [[null, s([])], [s([]), null]]) assert.deepEqual(kinds(judgePlannedRed({ phase: 'ACT', before: b, after: a })), ['register-changed'], 'an ACT cannot create or delete the file');
  const cleared = judgePlannedRed({ phase: 'ACT', before: s([e(1)]), after: s([]) });
  assert.deepEqual(kinds(cleared), ['register-changed'], 'an ACT cannot clear its own register');
  assert.equal(cleared.verdict, 'FAIL');
}
test(id, () => run());
