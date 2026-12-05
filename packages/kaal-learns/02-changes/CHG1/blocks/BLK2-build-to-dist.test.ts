/*---
id: TC7
guid: b765711d-600a-4698-9cd5-e480f08d53c2
verifies: [d1d0749c-a1b6-4f59-9984-ae26f3f6a4ad]
---*/
// Change Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-learns' output. It reads the Observer's report and runs no supplier Case.
import { test } from 'node:test';
import { assertSupplierOutcomeGreen } from './support.ts';

// Confirmed by kaal-packages: the need stays open until the Observer reports that Case GREEN.
test('BLK2: the supplier shows a declared TypeScript build', (t) => {
  assertSupplierOutcomeGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build', t);
});
