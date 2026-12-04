/*---
id: TC21
guid: 17fb98e1-eec3-47d4-9cf7-0372b064bcb5
verifies: [40c6872c-0bc9-47aa-a4f7-efd504f6653b]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier runs its own fixture on Node >=24 and records the run with its node --version.
test('B5: the supplier records fixture runs on Node >=24 with their node --version', (t) => {
  assertSupplierCaseGreen('kaal-hosts', 'fc11834f-863b-470b-90a0-20890700a3c7', 'recorded runs on Node >=24', t);
});
