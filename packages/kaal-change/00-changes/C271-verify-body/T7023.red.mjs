// Case change/T7023 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7023';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: type none is not applicable, a missing type is not, and findings are sorted';
export function run() {
  const none = verifyBody({ type: 'none', body: 'anything', declarations });
  assert.equal(none.applies, false);
  assert.equal(none.verdict, 'PASS');
  assert.equal(verifyBody({ body: 'anything', declarations }).verdict, 'UNKNOWN', 'a missing type was taken as none');
  assert.equal(verifyBody({ type: '', body: 'anything', declarations }).verdict, 'UNKNOWN');
  const messy = verifyBody({ type: 'PLAN', body: 'x\n\n## Zed\n\nz\n\n## Change\n\nc\n\n## Alpha\n\na\n', declarations });
  const order = messy.findings.map((f) => f.kind + ':' + (f.chapter ?? ''));
  assert.deepEqual(order, [...order].sort(), 'findings are not sorted by kind and chapter');
}
test(id, () => run());
