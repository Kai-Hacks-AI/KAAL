/*---
id: TC7
guid: f4ed2ec2-2331-419a-aa59-8dac65b784d8
verifies: [aa782a20-ee35-4558-9568-c0e8ad80f7f5]
---*/
// Change Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-learns' output. It reads the Observer's report and runs no supplier Case.
import { test } from 'node:test';
import { assertSupplierOutcomeGreen } from './support.ts';

// The supplier has not confirmed a Case guid yet, so the need stays open.
test('BLK2: the supplier shows a rehearsal definition a run points back at', () => {
  assertSupplierOutcomeGreen('kaal-guides', null, 'a rehearsal definition a run points back at');
});
