/*---
id: TC440
guid: ff99e6b7-4dd0-4edd-963e-2f68f3736739
verifies: [8bd3c8b1-29ca-464e-953e-a2c0be6e5340]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG8. RED until the DO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtRoot, library, run } from '../../../11-requirements/support.ts';

test('GAP23: judgeCommand and verify command exist and agree', async () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const s = await library(root);
  assert.equal(typeof s?.judgeCommand, 'function', 'the library exposes judgeCommand');
  const ok = { kind: 'deterministic', help: { exit: 0, stdout: 'usage\n' }, result: { exit: 0, stdout: s.serialize(s.createResult({ tool: 'x', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' })) + '\n' }, misuse: { exit: 3, stdout: s.serialize(s.createResult({ tool: 'x', kind: 'deterministic', execution: 'ERROR' })) + '\n' } };
  assert.equal(s.judgeCommand(ok).outcome, 'PASS');
  assert.equal(s.judgeCommand({ ...ok, misuse: undefined }).outcome, 'UNKNOWN', 'the misuse run is mandatory');
  const viaCommand = run(root, ['verify', 'command']);
  assert.notEqual(viaCommand.status, 127, 'the verb is known');
  assert.ok(viaCommand.result?.schema === 'kaal-shares/result@1', 'the verb prints one result');
});
