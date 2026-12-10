/*---
id: SC2
guid: 0a3f8b62-9d14-4c7e-8a11-6b5d2c9e7f02
verifies: [173f5b22-273c-4287-8654-4fe94c1f111a]
---*/
// Self-check Case: the result envelope.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCHEMA, createResult, serialize } from '../../libs/index.ts';

test('a result is one line carrying the schema, the tool and the diagnostics', () => {
  const result = createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' });
  assert.equal(result.schema, SCHEMA);
  assert.equal(result.tool, 't');
  assert.deepEqual(result.diagnostics, []);
  const line = serialize(result);
  assert.ok(!line.includes('\n'));
  assert.deepEqual(JSON.parse(line), result);
});
