// Case change/T7024 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { plan } from './fixtures.mjs';
export const id = 'change/T7024';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: a declaration that names a chapter twice is UNKNOWN, naming the chapter, never a pass';
export function run() {
  const twice = [{ type: 'PLAN', chapters: [{ name: 'Change', guidance: 'g' }, { name: 'From', guidance: 'g' }, { name: 'Change', guidance: 'g' }] }];
  const r = verifyBody({ type: 'PLAN', body: plan(), declarations: twice });
  assert.equal(r.verdict, 'UNKNOWN', 'a declaration with a repeated chapter was judged');
  assert.match(r.message, /Change/, 'the repeated chapter is not named');
  assert.match(r.message, /declaration/);
  const once = [{ type: 'PLAN', chapters: [{ name: 'Change', guidance: 'g' }, { name: 'From', guidance: 'g' }] }];
  assert.notEqual(verifyBody({ type: 'PLAN', body: '## Change\n\nc\n\n## From\n\nf\n', declarations: once }).verdict, 'UNKNOWN');
}
test(id, () => run());
