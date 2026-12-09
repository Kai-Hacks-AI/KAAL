/*---
id: TC88
guid: d74d0768-7fbb-466e-9328-6856a18db601
verifies: [7bb90aa3-e9b1-4eab-936f-ba94f46f9c12]
---*/
// Change Case of CHG23: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC88 verifies GAP2: the public library exports listTrustedPublishers', () => {
  assert.match(index, /\blistTrustedPublishers\b/);
});
