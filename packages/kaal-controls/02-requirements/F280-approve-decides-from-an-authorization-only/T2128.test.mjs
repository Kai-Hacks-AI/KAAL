// Case controls/T2128 tests: controls/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2128';
export const tests = ['controls/F280'];
export const title = 'the approval decision is deterministic, changes no input, is made once per Work and revision whatever became of an earlier approval (withdrawn included), and an approval of another revision or Work does not block';
const W = { id: 'w1', revision: 'r2' };
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const input = () => ({ work: { ...W }, authorization: { work: { ...W }, verdict: 'PASS' }, approved: [{ id: 'w9', revision: 'r2' }, { id: 'w1', revision: 'r1' }] });
  const i = input(); const before = JSON.stringify(i);
  const r1 = decideApprove(i); const r2 = decideApprove(i);
  assert.deepEqual(r1, r2); assert.equal(JSON.stringify(i), before, 'an input was changed');
  assert.equal(r1.act, 'approve', 'an approval of another revision or Work blocked this one');
  for (const entry of [{ ...W }, { ...W, withdrawn: true }, { ...W, withdrawn: false }]) {
    const r = decideApprove({ ...input(), approved: [entry] });
    assert.equal(r.act, 'no-act'); assert.equal(r.cause, 'already-approved', `${JSON.stringify(entry)} did not block`);
  }
  const both = decideApprove({ work: W, authorization: { work: W, verdict: 'FAIL' }, approved: [W] });
  assert.equal(both.cause, 'already-approved', 'a recorded approval is told before a refusal');
}
