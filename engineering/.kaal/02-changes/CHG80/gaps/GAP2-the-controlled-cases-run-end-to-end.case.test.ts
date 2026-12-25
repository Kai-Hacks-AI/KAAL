/*---
id: TC794
guid: 46ebadbe-4a34-4b20-b6a3-66aec969c606
verifies: [8f2efabe-2159-438a-ac0c-50a9238bc7fa]
---*/
// Change Test Case of CHG80: it dies with the Change. The demonstration entry is written by the DO; until then this Case is RED.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

const entry = new URL('../../../wiring/demonstrate-provenance.mjs', import.meta.url);

test('GAP2: the demonstration entry exists', () => {
  assert.ok(existsSync(entry), 'engineering/.kaal/wiring/demonstrate-provenance.mjs is absent');
});
