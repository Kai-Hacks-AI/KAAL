/*---
id: TC2
guid: 9ae51fd4-0308-46fc-8493-a220c0bf5448
verifies: [db6a06c0-b36d-40ea-b152-7c0571d197b8]
---*/
// Change Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads the Observer's report and runs no supplier Case.
import { test } from 'node:test';
import { assertSupplierOutcomeGreen } from './support.ts';

// HOSTS confirmed its Case T3 (PLAN #3975): it identifies the authorized Publisher, and is UNKNOWN until the App id is recorded.
test('BLK1: HOSTS shows the identity of the authorized Publisher', (t) => {
  assertSupplierOutcomeGreen('kaal-hosts', '25d17dd1-4185-4634-94f6-06be29a4a415', 'the authorized Publisher identity', t);
});
