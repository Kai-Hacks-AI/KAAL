// Case controls/T2128 tests: controls/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2128';
export const tests = ['controls/F280'];
export const title = 'the approval decision is deterministic and changes no input, and several Job Runs of different Job Definitions or parameters may approve the same revision, each authorized only by an authorization for it';
const run0 = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'scope=all', ...o });
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const R = run0();
  const input = { run: R, authorization: { run: R, verdict: 'PASS' } }; const before = JSON.stringify(input);
  const r1 = decideApprove(input); const r2 = decideApprove(input);
  assert.deepEqual(r1, r2); assert.equal(JSON.stringify(input), before, 'an input was changed');
  assert.equal(r1.act, 'approve');
  const others = [run0({ id: 'run-2', parameters: 'scope=part' }), run0({ id: 'run-3', parameters: 'responsibility=security' }), run0({ id: 'run-4', definition: { id: 'd2', revision: 'v1' } })];
  for (const o of others) {
    assert.equal(decideApprove({ run: o, authorization: { run: o, verdict: 'PASS' } }).act, 'approve', 'a Run on the same revision was not authorized by its own authorization');
    assert.equal(decideApprove({ run: o, authorization: { run: R, verdict: 'PASS' } }).act, 'no-act', 'an authorization for another Run authorized this one');
    assert.equal(decideApprove({ run: R, authorization: { run: o, verdict: 'PASS' } }).act, 'no-act', 'an authorization for this Run was taken from another');
  }
  const g0 = run0({ parameters: 'generation=0' }); const g1 = run0({ id: 'run-g1', parameters: 'generation=1' });
  assert.equal(decideApprove({ run: g1, authorization: { run: g0, verdict: 'PASS' } }).cause, 'unknown', 'an authorization that predates a withdrawal authorized a Run of a new generation');
  assert.equal(decideApprove({ run: g0, authorization: { run: g1, verdict: 'PASS' } }).act, 'no-act', 'an authorization of a new generation authorized an old Run');
  assert.equal(decideApprove({ run: g1, authorization: { run: g1, verdict: 'PASS' } }).act, 'approve');
}
