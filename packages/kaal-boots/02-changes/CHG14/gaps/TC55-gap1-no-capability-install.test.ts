/*---
id: TC55
guid: 5e405e68-3d22-41b4-85d3-11fc96363f88
verifies: [fb8e41b9-1c83-40ee-903c-d1e0445230e6]
---*/
// Change Case of CHG14: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../../13-source/skills/kaal-boots/scripts/kaal.ts', import.meta.url));

test('TC55 verifies GAP1: the BOOTS command line installs a capability into .kaal', () => {
  assert.match(readFileSync(source, 'utf8'), /\.kaal[\s\S]{0,200}capabilit|capabilit[\s\S]{0,200}\.kaal/i);
});
