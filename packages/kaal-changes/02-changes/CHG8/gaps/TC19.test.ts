/*---
id: TC19
guid: 7ccea748-bdc2-4028-bc7d-71e6bceba90c
verifies: [26057d71-7704-4c7e-812a-29eb2c33298a]
---*/
// Change Case of CHG8: it verifies the delta of GAP1 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: the component documents the record, and this Change already has one (id CHG<n>, guid, no status) beside its plan.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const change = join(import.meta.dirname, '..');

test('TC19: the record component exists and states the opaque release', () => {
  const component = join(pkg, '12-architecture', 'components', 'record.md');
  assert.ok(existsSync(component), 'the record component exists');
  assert.ok(readFileSync(component, 'utf8').includes('opaque'), 'it states that release is opaque');
});

test('TC19: this Change has a record with an id of the form CHG<n>, and carries no status', () => {
  const text = readFileSync(join(change, 'change.md'), 'utf8');
  assert.match(text, /^id: CHG\d+$/m);
  assert.doesNotMatch(text, /^status:/m);
});
