/*---
id: T-B1
guid: 2a2694ce-620a-456e-bc9f-1c38d28ab58e
verifies: [b2c69017-d797-43d1-9fa3-f085acf07e55]
---*/
// Change Case of C2: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed a Case guid for the agreed block shape yet. The need stays open.
test('B1: the supplier states one agreed shape for what a prerequisite states', () => {
  assertSupplierCaseGreen('kaal-packages', null, 'one agreed prerequisite shape');
});
