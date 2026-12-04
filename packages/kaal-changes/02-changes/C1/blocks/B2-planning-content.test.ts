/*---
id: T-B2
guid: 8d427c3d-5f48-4723-a68f-21dde0186af4
verifies: [55df457c-8ee4-4ef5-a3ce-43e8500ef766]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed the guid of its Case yet, so this need stays open.
test('B2: the supplier declares what the planning content of a Change states', () => {
  assertSupplierCaseGreen('kaal-plans', null, 'declaring planning content');
});
