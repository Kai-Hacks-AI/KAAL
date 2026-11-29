// Case change/T7026 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7026';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a list that is not the schema is UNKNOWN with the cause';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  for (const after of [{ schema: 'x', entries: [] }, { schema: 'kaal-change/planned-red@1', entries: [{ id: 'a' }] }, { schema: 'kaal-change/planned-red@1', entries: [e(1), e(1)] }]) {
    const r = judgePlannedRed({ phase: 'PLAN', before: null, after });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.ok(r.message.length > 0, 'no cause');
  }
}
test(id, () => run());
