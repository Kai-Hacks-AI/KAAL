/*---
id: T-B3
guid: ba360710-2677-47dd-bfad-b952737e83b1
verifies: [a14ad3b3-ed91-4a6a-8a27-8020263d04df]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed the guid of its Case yet, so this need stays open.
test('B3: the supplier installs a fixture skill into a consumer and points the agent instructions at it', () => {
  assertSupplierCaseGreen('kaal-boots', null, 'installing a skill into a consumer');
});
