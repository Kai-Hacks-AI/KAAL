/*---
id: TC321
guid: 20f60c42-75f9-45e8-aec2-c5cdbcd8a465
verifies: [13256c1f-1ab3-4651-a524-20c90fcf521e]
---*/
// Target Case, RED until the CHG8 DO delivers judgeCommand. It uses the built library only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, library } from './support.ts';

test('REQ20: the standard judges the runs it is given, for any target', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const s = await library(root);
  assert.equal(typeof s?.judgeCommand, 'function', 'the library exposes judgeCommand');
  const line = (o: any) => s.serialize(s.createResult({ tool: 'any-target verify self', kind: 'deterministic', execution: 'COMPLETED', ...o })) + '\n';
  const ok = { kind: 'deterministic', help: { exit: 0, stdout: 'usage\n' }, result: { exit: 0, stdout: line({ outcome: 'PASS' }) }, misuse: { exit: 3, stdout: s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'ERROR' })) + '\n' } };
  const outcome = (r: any) => s.judgeCommand(r).outcome;
  assert.equal(outcome(ok), 'PASS');
  assert.equal(outcome({ ...ok, misuse: undefined }), 'UNKNOWN', 'the misuse run is mandatory: missing evidence is UNKNOWN, never PASS');
  // observed non-conformance is FAIL, each named
  for (const bad of [{ ...ok, help: { exit: 1, stdout: 'usage\n' } }, { ...ok, help: { exit: 0, stdout: '' } }, { ...ok, result: { exit: 1, stdout: line({ outcome: 'PASS' }) } }, { ...ok, result: { exit: 0, stdout: 'not a result\n' } }, { ...ok, misuse: { exit: 1, stdout: line({ outcome: 'FAIL' }) } }]) {
    const r = s.judgeCommand(bad);
    assert.equal(r.outcome, 'FAIL');
    assert.ok(r.diagnostics.length > 0, 'it says which check');
  }
  // missing or unreadable evidence is UNKNOWN, never PASS
  assert.equal(outcome({ ...ok, help: undefined }), 'UNKNOWN');
  assert.equal(outcome({ ...ok, result: undefined }), 'UNKNOWN');
  assert.equal(outcome({ ...ok, misuse: undefined }), 'UNKNOWN');
  // wrong usage is ERROR
  assert.equal(s.judgeCommand('nonsense').execution, 'ERROR');
});
