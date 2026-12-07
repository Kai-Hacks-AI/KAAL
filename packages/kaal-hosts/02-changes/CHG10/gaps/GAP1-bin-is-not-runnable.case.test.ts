/*---
id: TC38
guid: 9a2111d4-a0af-44d6-81a0-7b35917d513e
verifies: [e04ef31f-f15b-4771-8f09-19308d17d5b6]
---*/
// Change Case of CHG10: tests the delta only (the first line of `13-source/kaal-hosts.ts` is the Node shebang). It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const source = readFileSync(fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url)), 'utf8');
test('TC38 verifies GAP1: the bin starts with the Node shebang', () => {
  assert.equal(source.split('\n')[0], '#!/usr/bin/env node');
});
