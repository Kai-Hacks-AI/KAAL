/*---
id: T-B2
guid: e0710d54-ad2a-4cec-870b-c181ce29104e
verifies: [8d7bbe92-acec-4e69-b3fd-21dfa9ad345c]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier Case is K4 in kaal-changes (11-requirements/test-cases/K4.test.ts), confirmed by guid. The need stays open until that Case lands and is GREEN; no PLANS fixture change is required.
test('B2: the supplier declares the Change container', () => {
  assertSupplierCaseGreen('kaal-changes', 'a323d444-a888-47f7-89ad-25722f0eee40', 'declaring the change container');
});
