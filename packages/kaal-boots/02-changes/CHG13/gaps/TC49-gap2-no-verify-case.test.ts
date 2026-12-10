/*---
id: TC49
guid: 4254f3fd-0a93-418d-b7bb-feee3606391d
verifies: [319ef7e7-a3bc-4d7c-ad3c-1c50b3bc6957]
---*/
// Change Case of CHG13: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../../13-source/kaal.ts', import.meta.url));

test('TC49 verifies GAP2: the BOOTS command line knows the command verify case', () => {
  assert.match(readFileSync(source, 'utf8'), /verify[\s\S]{0,80}case/);
});
