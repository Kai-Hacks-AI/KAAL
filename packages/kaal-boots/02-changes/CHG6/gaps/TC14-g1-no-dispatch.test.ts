/*---
id: TC14
guid: 19f04afe-9546-43fb-8f12-f31a528f1658
verifies: [afc48985-7f7e-4eed-84b9-a74cf11e62c6]
---*/
// Change Case of CHG6: it dies with the Change. It tests the delta on its own, with one narrow assertion,
// and does not run, read or aggregate TC9 or TC10.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registryConsumer } from '../../../11-requirements/fixtures/registry.ts';

test('G1: a registered capability command is reachable through kaal and passes its output through', context => {
  const consumer = registryConsumer(context, { commands: true });
  consumer.kaal('init', '@boots-fixture/kaal-fixture');
  assert.equal(consumer.kaal('fixture', 'hello', 'world'), 'hello world');
});
