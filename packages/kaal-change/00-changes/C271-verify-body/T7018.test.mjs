// Case change/T7018 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
import { guidance } from './fixtures.mjs';
export const id = 'change/T7018';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: an empty chapter, or one that holds only the template guidance, is a finding';
export function run() {
  const empty = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', ''], ['To', 'b'], ['Because', 'x']]), declarations });
  assert.deepEqual(empty.findings.map((f) => [f.kind, f.chapter]), [['empty-chapter', 'From']]);
  const left = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', guidance('A, the current state, briefly.')], ['To', 'b'], ['Because', 'x']]), declarations });
  assert.equal(left.verdict, 'FAIL');
  assert.deepEqual(left.findings.map((f) => [f.kind, f.chapter]), [['empty-chapter', 'From']], 'guidance left in place was taken as text');
  const mixed = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', guidance('g') + '\nreal text'], ['To', 'b'], ['Because', 'x']]), declarations });
  assert.equal(mixed.verdict, 'PASS', 'a chapter with guidance and real text was refused');
}
test(id, () => run());
