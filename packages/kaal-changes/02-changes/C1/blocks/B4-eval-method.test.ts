/*---
id: T-B4
guid: 9da7b8a8-6908-4a72-ba2c-a1d5dfc32169
verifies: [561a6d26-ed86-4a20-8112-8ee8b7c4171e]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier Case is the kaal-guides Case with this guid (GUIDES #3828), confirmed by the supplier; it is open until that Case lands and is GREEN.
test('B4: the supplier runs a paired with/without eval of a fixture skill and keeps its records', () => {
  assertSupplierCaseGreen('kaal-guides', 'c94f1841-7d3c-4373-9609-0b0c6a8d4b88', 'a paired skill eval');
});
