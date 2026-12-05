/*---
id: T-B6
guid: 5cf2e52b-716d-435d-b11e-eb2ecfb3cc7f
verifies: [77bb9b87-5190-409b-af12-23150ec9db40]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output. The supplier has not confirmed a Case guid yet, so the need is open (RED).
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B6: the supplier installs a package into .kaal and places its Skill at the agent location', () => {
  assertSupplierCaseGreen('kaal-boots', null, 'installing a built Skill');
});
