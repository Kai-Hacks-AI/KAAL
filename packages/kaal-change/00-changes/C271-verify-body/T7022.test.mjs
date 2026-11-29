// Case change/T7022 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7022';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a heading in a code fence or in a comment is not a chapter';
export function run() {
  const fenced = bodyOf([['Change', 'c'], ['From', 'see:\n```\n## Not a chapter\n```'], ['To', 'b'], ['Because', 'x']]);
  assert.equal(verifyBody({ type: 'PLAN', body: fenced, declarations }).verdict, 'PASS', 'a heading in a fence was a chapter');
  const commented = bodyOf([['Change', 'c'], ['From', '<!-- ## Hidden -->\nreal'], ['To', 'b'], ['Because', 'x']]);
  assert.equal(verifyBody({ type: 'PLAN', body: commented, declarations }).verdict, 'PASS', 'a heading in a comment was a chapter');
  const real = verifyBody({ type: 'PLAN', body: fenced + '\n## Notes\n\nmore\n', declarations });
  assert.deepEqual(real.findings.map((f) => [f.kind, f.chapter]), [['extra-chapter', 'Notes']]);
}
test(id, () => run());
