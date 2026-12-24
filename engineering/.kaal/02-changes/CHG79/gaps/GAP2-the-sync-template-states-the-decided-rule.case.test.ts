/*---
id: TC792
guid: 293735c7-b3f4-41a8-99ab-b892d361ec8e
verifies: [3dada563-e236-463e-af81-452c39c934b5]
---*/
// Change Test Case of CHG79: it dies with the Change. It reads the real SYNC template.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const text = readFileSync(new URL('../../../../release-management/05-src/wiring/templates/sync.md', import.meta.url), 'utf8');
const reason = text.split(/^## Reason$/m)[1]?.split(/^## HOW TO WORK$/m)[0] ?? '';

test('GAP2: the Reason chapter exists and keeps the promotion queue', () => {
  assert.ok(reason.length > 0, 'the Reason chapter is absent');
  assert.ok(reason.includes('promotion queue'));
});
test('GAP2: it no longer prefers one promotion at a time', () => {
  assert.ok(!reason.includes('one promotion at a time'));
});
test('GAP2: it states the decided rule', () => {
  assert.ok(reason.includes('in parallel'));
  assert.ok(reason.includes('sequenced'));
});
