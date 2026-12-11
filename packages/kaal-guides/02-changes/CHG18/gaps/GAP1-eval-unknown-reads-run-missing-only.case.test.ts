/*---
id: TC71
guid: 12e248e5-1dcf-495b-a056-23e6be76620f
verifies: [92f48a05-e43f-4e59-9c16-4d48f94a70f8]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { DIGESTS, GUID, evalFolder } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const rehearsal = new URL('../../../20-learnings/rehearsals/RH1', import.meta.url).pathname;
const verify = (directory: string) => {
  const r = run(['verify', 'eval', directory]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, execution: result?.execution, codes: [...new Set((result?.diagnostics ?? []).map((d) => d.code))] };
};
const NOT_RUN = ['RUN_MISSING', 'RUN_DEFINITION_CHANGED'];

test('GAP1: the GUIDES rehearsal is UNKNOWN, and what is missing is only a run under its definition', () => {
  const v = verify(rehearsal);
  assert.equal(v.execution, 'COMPLETED', JSON.stringify(v));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.equal(v.exit, 2);
  assert.ok(v.codes.length > 0 && v.codes.every((code) => NOT_RUN.includes(code)), `only the run may be missing: ${v.codes}`);
});

test('GAP1: a definition whose latest run predates the standard is UNKNOWN RUN_DEFINITION_CHANGED, never FAIL', () => {
  // A run with no snapshot and no definition.digest: made before the run carried its definition.
  const v = verify(evalFolder({ 'runs/261210-01/run.json': JSON.stringify({ complete: true, definition: { guid: GUID }, digests: DIGESTS }) }));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.deepEqual(v.codes, ['RUN_DEFINITION_CHANGED']);
});
