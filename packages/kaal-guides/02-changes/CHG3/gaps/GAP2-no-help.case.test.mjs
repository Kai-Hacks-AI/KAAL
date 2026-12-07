/*---
id: TC9
guid: ab72a6dc-a900-46ae-bb1a-377893351c50
verifies: [a1ae644e-0cc7-4093-8b41-7bef5d073078]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../../../11-requirements/test-cases/fixtures/command.mjs';

test('GAP2: help prints on stdout and exits 0', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.ok(r.stdout.length > 0);
});
