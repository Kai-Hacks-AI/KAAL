/*---
id: TC430
guid: 3c9a7d52-1e84-4f0b-8a6d-5b2e91c0f734
verifies: [c4ddf3b7-464e-49b7-8eba-6e345ba627b3]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { binRel, builtRoot } from '../11-requirements/test-cases/support.ts';

test('GAP15: check reads standard input', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package holds the command');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), 'verify', 'result'], { input: '', encoding: 'utf8', env });
  assert.equal(r.status, 2, 'empty standard input is UNKNOWN, not wrong usage');
});
