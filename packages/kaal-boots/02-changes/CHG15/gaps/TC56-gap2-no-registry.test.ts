/*---
id: TC56
guid: 5e7d0c8c-3b95-4719-8192-a548a2f0625b
verifies: [fca22789-7ddc-413e-be49-59c2791fcc4f]
---*/
// Change Case of CHG15: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../../13-source/skills/kaal-boots/scripts/kaal.ts', import.meta.url));

test('TC56 verifies GAP2: the BOOTS command line knows the command list', () => {
  assert.match(readFileSync(source, 'utf8'), /'list'/);
});
