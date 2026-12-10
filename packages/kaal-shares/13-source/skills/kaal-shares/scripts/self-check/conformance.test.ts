/*---
id: SC4
guid: b4c7e813-6a2d-4d95-a7f0-1c8e3b5d2a04
verifies: [35b84582-1272-4c62-a66e-80bfd5cb39c8]
---*/
// Self-check Case: what a conforming result is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResult, problemsOf } from '../../libs/index.ts';

test('a created result conforms and a malformed one does not', () => {
  assert.deepEqual(problemsOf(createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL' })), []);
  assert.ok(problemsOf({ hello: 1 }).length > 0);
  assert.ok(problemsOf(null).length > 0);
  assert.ok(problemsOf({ schema: 'kaal-shares/result@1', tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' }).some((p) => /diagnostics/.test(p)));
});
