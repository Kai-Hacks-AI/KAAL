/*---
id: T-B3
guid: 1f68c4d1-2b52-4a91-bf67-948429ed5e93
verifies: [0a0326e3-33a1-473c-aebc-ddb7546f3046]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed a Case guid yet (kaal-boots states its Case in its own plan until its DO mints it). The need stays open.
test('B3: the supplier installs a fixture skill into a consumer and points the agent instructions at it', () => {
  assertSupplierCaseGreen('kaal-boots', null, 'installing a skill into a consumer');
});
