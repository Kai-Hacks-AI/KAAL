/*---
id: TC2
guid: 9ae51fd4-0308-46fc-8493-a220c0bf5448
verifies: [db6a06c0-b36d-40ea-b152-7c0571d197b8]
---*/
// Change Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads the Observer's report and runs no supplier Case.
import { test } from 'node:test';
import { assertSupplierOutcomeGreen } from './support.ts';

// HOSTS has not confirmed a Case guid yet, so the need stays open.
test('BLK1: HOSTS shows the identity of the authorized Publisher', (t) => {
  assertSupplierOutcomeGreen('kaal-hosts', null, 'the authorized Publisher identity', t);
});
