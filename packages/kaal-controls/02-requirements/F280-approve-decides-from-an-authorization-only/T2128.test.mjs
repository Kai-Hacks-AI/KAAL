// Case controls/T2128 tests: controls/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2128';
export const tests = ['controls/F280'];
export const title = 'the approval decision is deterministic, changes no input, is made once while a standing approval of the Work and revision is recorded, a withdrawn approval is kept as history and does not block a new approval under a fresh authorization that accounts for the withdrawals, and an approval of another revision or Work does not block';
const W = { id: 'w1', revision: 'r2' };
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const auth = (withdrawals) => ({ work: { ...W }, verdict: 'PASS', ...(withdrawals === undefined ? {} : { withdrawals }) });
  const input = (approved = [], withdrawals) => ({ work: { ...W }, authorization: auth(withdrawals), approved });
  const i = input([{ id: 'w9', revision: 'r2' }, { id: 'w1', revision: 'r1' }]); const before = JSON.stringify(i);
  const r1 = decideApprove(i); const r2 = decideApprove(i);
  assert.deepEqual(r1, r2); assert.equal(JSON.stringify(i), before, 'an input was changed');
  assert.equal(r1.act, 'approve', 'an approval of another revision or Work blocked this one');
  for (const entry of [{ ...W }, { ...W, withdrawn: false }]) {
    const r = decideApprove(input([entry]));
    assert.equal(r.act, 'no-act'); assert.equal(r.cause, 'already-approved', `${JSON.stringify(entry)} did not block a retry`);
  }
  const w = { ...W, withdrawn: true };
  const elsewhere = [{ id: 'w9', revision: 'r2', withdrawn: true }, { id: 'w1', revision: 'r1', withdrawn: true }];
  assert.equal(decideApprove(input(elsewhere, 0)).act, 'approve', 'a withdrawal of another Work or revision made the authorization stale');
  assert.equal(decideApprove(input([...elsewhere, w], 1)).act, 'approve');
  assert.equal(decideApprove(input([w], 1)).act, 'approve', 'a fresh authorization after a withdrawal was refused: the consumer would need a revision change');
  assert.equal(decideApprove(input([w, { ...w }], 2)).act, 'approve');
  for (const old of [undefined, 0, 2]) {
    const r = decideApprove(input([w], old));
    assert.equal(r.act, 'no-act'); assert.equal(r.cause, 'stale', `an authorization naming ${old} withdrawals of 1 was not stale`);
  }
  assert.equal(decideApprove(input([], 0)).act, 'approve'); assert.equal(decideApprove(input([], undefined)).act, 'approve');
  assert.equal(decideApprove(input([], 1)).cause, 'stale', 'an authorization accounting for a withdrawal that is not in the record was fresh');
  const after = decideApprove(input([w, { ...W }], 1));
  assert.equal(after.cause, 'already-approved', 'a standing approval after a withdrawal did not block a retry');
  const refused = decideApprove({ work: W, authorization: { work: W, verdict: 'FAIL' }, approved: [{ ...W }] });
  assert.equal(refused.cause, 'already-approved', 'a standing approval is told before a refusal');
  const failFresh = decideApprove({ work: W, authorization: { work: W, verdict: 'FAIL', withdrawals: 1 }, approved: [w] });
  assert.equal(failFresh.cause, 'refused');
}
