/*---
id: TC70
guid: 96040eec-e082-42f3-9aca-b1ec4e1e247f
verifies: [45dd31f9-552e-49b1-b082-2c59799bcf6c]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC70 verifies GAP5: the public library exports makeLink', () => {
  assert.match(index, /\bmakeLink\b/);
});
