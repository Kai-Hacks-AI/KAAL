// Case change/T7020 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7020';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a type not given or not declared, an invalid declaration and a body that is not text are UNKNOWN with the cause, never a pass';
export function run() {
  const cases = [
    [{ body: plan(), declarations }, /type/],
    [{ type: 'WIRE', body: plan(), declarations }, /WIRE/],
    [{ type: 'PLAN', body: plan(), declarations: [{ type: 'PLAN', chapters: 'x' }] }, /declaration/],
    [{ type: 'PLAN', body: 42, declarations }, /body/],
    [{ type: 'PLAN', body: plan() }, /declarations/],
  ];
  for (const [facts, cause] of cases) {
    const r = verifyBody(facts);
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(Object.keys(facts)) + ' was not UNKNOWN');
    assert.match(r.message, cause, 'the cause is not named');
  }
}
test(id, () => run());
