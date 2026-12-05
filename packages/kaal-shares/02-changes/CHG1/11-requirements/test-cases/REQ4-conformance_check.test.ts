/*---
id: TC304
guid: a1e294fa-3073-476f-8b11-5f442acc08b8
verifies: [35b84582-1272-4c62-a66e-80bfd5cb39c8]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './support.ts';

test('REQ4: the conformance check', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const good = file(s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL' })));
  const ok = run(['check', good, '--exit', '1']);
  assert.equal(ok.status, 0);
  assert.equal(ok.result.outcome, 'PASS');
  const extra = file(s.serialize({ ...s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' }), vendorField: 1 }));
  assert.equal(run(['check', extra, '--exit', '0']).status, 0);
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
    const r = run(['check', file(JSON.stringify(bad)), '--exit', '0']);
    assert.equal(r.status, 1, JSON.stringify(bad));
    assert.equal(r.result.outcome, 'FAIL');
  }
  const wrong = run(['check', good, '--exit', '0']);
  assert.equal(wrong.status, 1);
  assert.equal(wrong.result.outcome, 'FAIL');
  assert.equal(run(['check', file('{"hello":1}')]).status, 1);
  assert.equal(run(['check', file('not json')]).status, 1);
  assert.equal(run(['check', good + '.absent']).status, 2);
  const bad = run(['check']);
  assert.equal(bad.status, 3);
  assert.equal(bad.result.execution, 'ERROR');
});
