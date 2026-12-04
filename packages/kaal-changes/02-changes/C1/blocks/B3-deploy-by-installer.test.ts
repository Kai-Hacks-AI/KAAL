/*---
id: T-B3
guid: ba360710-2677-47dd-bfad-b952737e83b1
verifies: [a14ad3b3-ed91-4a6a-8a27-8020263d04df]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier Case is the kaal-boots Case with this guid (BOOTS #3829), confirmed by the supplier; it is open until that Case lands and is GREEN.
test('B3: the supplier installs a fixture skill into a consumer and points the agent instructions at it', () => {
  assertSupplierCaseGreen('kaal-boots', '8e7f1e64-f4cd-4466-a794-1a83a5138a52', 'installing a skill into a consumer');
});
