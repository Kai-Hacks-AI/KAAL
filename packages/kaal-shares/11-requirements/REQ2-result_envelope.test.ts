/*---
id: TC302
guid: 2380de1b-e90c-4dbf-bbf2-f761082c26be
verifies: [173f5b22-273c-4287-8654-4fe94c1f111a]
---*/
// Target Case, RED until the DO delivers the SHARES library and `kaal-shares check`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, library, run, shipped } from './contract-support.ts';

test('REQ2: result envelope', async () => {
  const s = await library();
  assert.ok(s, 'the library entry exists');
  const r = s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: [{ code: 'D1', message: 'm' }] });
  assert.equal(r.schema, 'kaal-shares/result@1');
  assert.deepEqual([r.tool, r.kind, r.execution, r.outcome], ['t', 'deterministic', 'COMPLETED', 'PASS']);
  assert.deepEqual(r.diagnostics, [{ code: 'D1', message: 'm' }]);
  const kept = s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', detail: { schema: 'kaal-tests/observer@1', cases: { g1: 'GREEN' } } });
  assert.deepEqual(kept.detail, { schema: 'kaal-tests/observer@1', cases: { g1: 'GREEN' } });
  const line = s.serialize(r);
  assert.equal(line.includes('\n'), false);
  assert.deepEqual(JSON.parse(line), r);
});
