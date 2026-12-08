/*---
id: TC436
guid: 3380bb9a-8615-4253-bcfb-c5054896baf7
verifies: [381c0118-7cbc-4aa7-890c-c54329e80eb5]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { binRel, builtRoot } from '../11-requirements/test-cases/support.ts';

test('GAP20: the delta exists', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), 'verify', 'result'], { input: '', encoding: 'utf8', env });
  assert.equal(r.status, 2, 'verify result exists: empty input is UNKNOWN');
});
