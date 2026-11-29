// Case change/T7016 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7016';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a body with exactly the declared chapters passes, for every type in the fixture';
export function run() {
  for (const [type, body] of [['PLAN', plan()], ['HOTFIX', hotfix()], ['DO', bodyOf([['Change', 'c'], ['Implement', 'i'], ['Refactor', 'none planned']])]]) {
    const r = verifyBody({ type, body, declarations });
    assert.equal(r.verdict, 'PASS', type + ' was not passed');
    assert.equal(r.applies, true);
    assert.deepEqual(r.findings, []);
  }
}
test(id, () => run());
