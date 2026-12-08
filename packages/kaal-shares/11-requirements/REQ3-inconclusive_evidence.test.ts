/*---
id: TC303
guid: 1434ec89-7a40-46b2-9641-179f0df55824
verifies: [d5406ef9-1b57-4d30-8b10-2f63c85fa737]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './support-contract.ts';

test('REQ3: invalid or incomplete evidence is never conclusive', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const make = (outcome: string, evidence: object) => s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome, evidence });
  for (const outcome of ['PASS', 'FAIL']) {
    for (const evidence of [{ valid: false, complete: true }, { valid: true, complete: false }]) {
      const r = make(outcome, evidence);
      assert.equal(r.outcome, 'UNKNOWN');
      assert.ok(r.diagnostics.length > 0, 'a diagnostic names why');
    }
  }
  assert.equal(make('PASS', { valid: true, complete: true }).outcome, 'PASS');
  assert.equal(make('FAIL', { valid: true, complete: true }).outcome, 'FAIL');
  assert.equal(make('UNKNOWN', { valid: true, complete: true }).outcome, 'UNKNOWN');
  assert.equal('outcome' in s.createResult({ tool: 't', kind: 'deterministic', execution: 'ERROR' }), false);
});
