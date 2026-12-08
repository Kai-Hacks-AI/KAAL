/*---
id: TC304
guid: a1e294fa-3073-476f-8b11-5f442acc08b8
verifies: [35b84582-1272-4c62-a66e-80bfd5cb39c8]
---*/
// Target Case. It checks results through the packaged `kaal-shares verify result`, one result on standard input.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library, run as go } from './support-contract.ts';

// The result is read from standard input (REQ14) and the command is `verify result` (REQ19).
const run = (args: string[], input = '') => go(['verify', 'result', ...args], input);

test('REQ4: the conformance check', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const good = (s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL' })));
  const ok = run(['--exit', '1'], good);
  assert.equal(ok.status, 0);
  assert.equal(ok.result.outcome, 'PASS');
  const extra = (s.serialize({ ...s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' }), vendorField: 1 }));
  assert.equal(run(['--exit', '0'], extra).status, 0);
  const base = { schema: 'kaal-shares/result@1', tool: 't', diagnostics: [] };
  for (const bad of [
    { ...base, kind: 'judgement', execution: 'COMPLETED' },
    { ...base, kind: 'judgement', execution: 'COMPLETED', conclusion: '' },
    { ...base, kind: 'deterministic', execution: 'ERROR', outcome: 'PASS' },
    { ...base, kind: 'surprise', execution: 'COMPLETED', outcome: 'PASS' },
    { ...base, kind: 'deterministic', execution: 'COMPLETED', outcome: ['PASS'] },
    { schema: 'kaal-shares/result@1', tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' },
    { ...base, kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: 'x' },
  ]) {
    const r = run(['--exit', '0'], JSON.stringify(bad));
    assert.equal(r.status, 1, JSON.stringify(bad));
    assert.equal(r.result.outcome, 'FAIL');
  }
  const wrong = run(['--exit', '0'], good);
  assert.equal(wrong.status, 1);
  assert.equal(wrong.result.outcome, 'FAIL');
  assert.equal(run([], '{"hello":1}').status, 1);
  assert.equal(run([], 'not json').status, 1);
  assert.equal(run([], '').status, 2);
  const bad = run(['result.json'], good);
  assert.equal(bad.status, 3);
  assert.equal(bad.result.execution, 'ERROR');
});
