/*---
id: TC68
guid: 41cfd561-6072-438f-a52e-4b90f879adc4
verifies: [b8448946-eacb-4d84-b6c8-0b2f36ae8fe2]
---*/
// Change Case of CHG16: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const intent = fileURLToPath(new URL('../../../10-intent/intent.md', import.meta.url));

// Each intent heading ("## ...") BOOTS states carries an id and a guid on its own lines, so an eval task can cite it.
test('TC68 verifies GAP2: every intent BOOTS states has an id and a guid', () => {
  const sections = readFileSync(intent, 'utf8').split(/\n(?=## )/).slice(1);
  assert.ok(sections.length > 0, 'the intent file states at least one intent');
  for (const section of sections) {
    assert.match(section, /^id: \S+$/m, 'an intent has an id');
    assert.match(section, /^guid: [0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/m, 'an intent has a guid');
  }
});
