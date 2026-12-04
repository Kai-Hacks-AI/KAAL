/*---
id: T-B4
guid: 9da7b8a8-6908-4a72-ba2c-a1d5dfc32169
verifies: [561a6d26-ed86-4a20-8112-8ee8b7c4171e]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has no Case yet: kaal-guides states it in packages/kaal-guides/02-changes/C1/plan.md, section "Test Case", until its DO mints one. The need stays open.
test('B4: the supplier runs a paired with/without eval of a fixture skill and keeps its records', () => {
  assertSupplierCaseGreen('kaal-guides', null, 'a paired skill eval');
});
