/*---
id: T-B4
guid: 62a05af8-fab5-4bc7-8d07-3eb497b68690
verifies: [c99dd481-873f-4242-9a47-978af699f762]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier Case is confirmed by guid (kaal-guides, #3828). The need stays open until that Case is on main and GREEN.
test('B4: the supplier runs a paired with/without eval of a fixture skill and keeps its records', () => {
  assertSupplierCaseGreen('kaal-guides', 'c94f1841-7d3c-4373-9609-0b0c6a8d4b88', 'a paired skill eval');
});
