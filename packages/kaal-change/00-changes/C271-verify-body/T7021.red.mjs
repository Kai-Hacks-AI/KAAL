// Case change/T7021 tests: change/G23
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyBody } from '../../lib/verify-body.mjs';
import { declarations, bodyOf, plan, hotfix } from './fixtures.mjs';
export const id = 'change/T7021';
export const tests = ['change/G23'];
export const closes = ['change/G23'];
export const title = 'verify Body: the verdict is the same however the body was made, and the judge is pure';
export function run() {
  const made = verifyBody({ type: 'PLAN', body: plan(), declarations });
  const handWritten = verifyBody({ type: 'PLAN', body: '## Change\n\nchange/C1 x: y\n\n## From\n\na\n\n## To\n\nb\n\n## Because\n\nc\n', declarations });
  const crlf = verifyBody({ type: 'PLAN', body: plan().replace(/\n/g, '\r\n'), declarations });
  assert.deepEqual([handWritten.verdict, crlf.verdict], [made.verdict, made.verdict]);
  assert.deepEqual(verifyBody({ type: 'PLAN', body: plan(), declarations }), made, 'not deterministic');
  const reordered = verifyBody({ type: 'PLAN', body: plan(), declarations: [...declarations].reverse() });
  assert.deepEqual(reordered, made, 'depends on the order of the declarations');
  const text = readFileSync(new URL('../../lib/verify-body.mjs', import.meta.url), 'utf8');
  for (const word of ['node:fs', 'node:child_process', 'process.', 'fetch(', 'git ', 'PULL_REQUEST_TEMPLATE', 'pull_request', 'github']) assert.ok(!text.includes(word), 'the judge holds ' + word);
}
test(id, () => run());
