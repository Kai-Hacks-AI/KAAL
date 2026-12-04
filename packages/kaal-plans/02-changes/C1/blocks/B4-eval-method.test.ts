/*---
id: T-B4
guid: 62a05af8-fab5-4bc7-8d07-3eb497b68690
verifies: [c99dd481-873f-4242-9a47-978af699f762]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed a Case guid yet (kaal-guides states its Case in its own plan until its DO mints it). The need stays open.
test('B4: the supplier runs a paired with/without eval of a fixture skill and keeps its records', () => {
  assertSupplierCaseGreen('kaal-guides', null, 'a paired skill eval');
});
