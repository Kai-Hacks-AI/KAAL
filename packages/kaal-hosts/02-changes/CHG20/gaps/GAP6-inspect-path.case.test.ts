/*---
id: TC71
guid: ba376631-b598-4d30-a94b-a728903385f5
verifies: [3c39b557-1d49-4108-9708-2e19a09c6f6b]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC71 verifies GAP6: the public library exports inspectPath', () => {
  assert.match(index, /\binspectPath\b/);
});
