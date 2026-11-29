// Case change/T7019 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7019';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: stray text, and a declared visible text that is missing or changed, are findings';
export function run() {
  const stray = verifyBody({ type: 'PLAN', body: 'Please review.\n\n' + plan(), declarations });
  assert.deepEqual(stray.findings.map((f) => f.kind), ['stray-text']);
  const noVisible = verifyBody({ type: 'HOTFIX', body: bodyOf([['Change', 'c'], ['Defect', 'd']]), declarations });
  assert.deepEqual(noVisible.findings.map((f) => f.kind), ['missing-visible']);
  const changed = verifyBody({ type: 'HOTFIX', body: bodyOf([['Change', 'c'], ['Defect', 'd']], { visible: '**Change envelope.** Something else.' }), declarations });
  assert.deepEqual(changed.findings.map((f) => f.kind), ['missing-visible']);
  assert.equal(verifyBody({ type: 'HOTFIX', body: hotfix(), declarations }).verdict, 'PASS');
}
test(id, () => run());
