// Case change/T7025 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf } from './fixtures.mjs';
export const id = 'change/T7025';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a comment that is never closed hides the rest of the body, so a chapter that holds only it is empty';
export function run() {
  const hidden = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', 'a'], ['To', 'b'], ['Because', '<!-- the reason, to be written']]), declarations });
  assert.equal(hidden.verdict, 'FAIL', 'a final chapter hidden by an unclosed comment passed');
  assert.deepEqual(hidden.findings.map((f) => [f.kind, f.chapter]), [['empty-chapter', 'Because']]);
  const middle = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', '<!-- never closed'], ['To', 'b'], ['Because', 'x']]), declarations });
  assert.equal(middle.verdict, 'FAIL', 'an unclosed comment in the middle passed');
  const before = verifyBody({ type: 'PLAN', body: bodyOf([['Change', 'c'], ['From', 'a'], ['To', 'b'], ['Because', 'real text\n<!-- trailing, never closed']]), declarations });
  assert.equal(before.verdict, 'PASS', 'text before an unclosed comment was lost');
}
test(id, () => run());
