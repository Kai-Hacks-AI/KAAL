/*---
id: TC48
guid: 41af1aaa-de48-4755-b846-f12a3e72ed53
verifies: [b381b491-f010-472e-a0a7-4efa10a43d39]
---*/
// Change Case of CHG13: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../../13-source/kaal.ts', import.meta.url));

test('TC48 verifies GAP1: the BOOTS command line knows the command verify self', () => {
  assert.match(readFileSync(source, 'utf8'), /verify[\s\S]{0,80}self/);
});
