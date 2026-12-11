/*---
id: TC7
guid: 5cf2e52b-716d-435d-b11e-eb2ecfb3cc7f
verifies: [77bb9b87-5190-409b-af12-23150ec9db40]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads an externally supplied Observer report (see observer.ts) and executes no Case. Missing or invalid evidence is UNKNOWN, not a failure.
import { test } from 'node:test';
import { assertObserved } from './observer.ts';

// Supplier: kaal-boots.
const supplierCase: string | null = null;

test('TC7: a package is installed into .kaal and its Skill placed at the agent location', (t) => {
  assertObserved(t, supplierCase, 'a package is installed into .kaal and its Skill placed at the agent location');
});
