/*---
id: TB1
guid: 9e0cbd15-843e-4808-b5ec-c7893bcc19a1
verifies: [a5054bb9-9e69-47da-afca-56863f22e79f]
---*/
// Change Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-learns' output.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// The supplier has not confirmed a Case guid yet, so the need stays open (RED).
test('BLK1: the supplier shows repo-only content that never ships', () => {
  assertSupplierCaseGreen('kaal-packages', null, 'repo-only content that never ships');
});
