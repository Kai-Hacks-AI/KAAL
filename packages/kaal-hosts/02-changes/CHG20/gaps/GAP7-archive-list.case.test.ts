/*---
id: TC72
guid: fd41b5e3-fb18-4cf9-bbd4-9b71e869acbe
verifies: [4e6dd40a-6823-45cb-baa9-6adf62603089]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC72 verifies GAP7: the public library exports listArchive', () => {
  assert.match(index, /\blistArchive\b/);
});
