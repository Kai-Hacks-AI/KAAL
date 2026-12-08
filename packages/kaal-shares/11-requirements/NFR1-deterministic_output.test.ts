/*---
id: TC307
guid: aae83e46-28bc-4c3e-b8d6-d3f9945394b5
verifies: [03a1e408-73d7-43cf-95cb-65959ae35dee]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './support-contract.ts';

test('NFR1: deterministic output', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const a = s.serialize(s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: [{ code: 'D', message: 'm' }] }));
  const b = s.serialize(s.createResult({ diagnostics: [{ message: 'm', code: 'D' }], outcome: 'PASS', execution: 'COMPLETED', kind: 'deterministic', tool: 't' }));
  assert.equal(a, b);
  assert.doesNotMatch(a, /\d{4}-\d\d-\d\dT|\/home\/|[A-Za-z]:\\\\/);
});
