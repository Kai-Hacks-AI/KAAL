/*---
id: TC205
guid: 0161d4ef-0a82-478d-ad11-047b6b21d32d
verifies: [b5908b06-fb31-4a6d-9a86-73b921ecdb77]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binDir, sources } from './support.ts';

test('GAP5 is closed', () => {
  const dir = binDir();
  assert.ok(dir, 'the bin exists');
  for (const text of sources(dir!)) assert.doesNotMatch(text, /@kaihacksai\/kaal-(tests|guards|reviews|engineering|packages|boots|guides|foundation|hosting)|node:child_process/);
});
