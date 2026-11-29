// Case change/T7017 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7017';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a missing, extra, repeated or misplaced chapter is a finding naming the chapter and the type';
const kinds = (r) => r.findings.map((f) => [f.kind, f.chapter]);
export function run() {
  const missing = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', 'a'], ['To', 'b']]), declarations });
  assert.equal(missing.verdict, 'FAIL');
  assert.deepEqual(kinds(missing), [['missing-chapter', 'Because']]);
  const extra = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', 'a'], ['To', 'b'], ['Because', 'x'], ['Test results', 'green']]), declarations });
  assert.deepEqual(kinds(extra), [['extra-chapter', 'Test results']]);
  const repeated = verifyBody({ type: 'DO', body: bodyOf([['Change', 'c'], ['Implement', 'i'], ['Implement', 'j'], ['Refactor', 'r']]), declarations });
  assert.deepEqual(kinds(repeated), [['repeated-chapter', 'Implement']]);
  const order = verifyBody({ type: 'DO', body: bodyOf([['Change', 'c'], ['Refactor', 'r'], ['Implement', 'i']]), declarations });
  assert.deepEqual(kinds(order), [['out-of-order', 'Refactor']]);
  assert.match(missing.findings[0].message ?? missing.message, /PLAN/, 'the type is not named');
}
test(id, () => run());
