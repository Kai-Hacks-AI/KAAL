/*---
id: TC19
guid: 62a3c15c-c27d-46b1-91fd-42eadcefac5b
verifies: [83352652-bd7c-4b03-875c-9a48820feb94]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B8: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-runtimes', null, 'starting a fresh agent session');
});
