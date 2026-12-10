/*---
id: TC6
guid: f434eb87-854b-488a-afd5-cbbfceca809f
verifies: [19cb3691-ddb6-4e81-a837-6b3aaee6f8f7]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It reads an externally supplied Observer report (see observer.ts) and executes no Case. Missing or invalid evidence is UNKNOWN, not a failure.
import { test } from 'node:test';
import { assertObserved } from './observer.ts';

// Supplier: kaal-packages C7, Case TC11 (REQ10).
const supplierCase: string | null = 'b34e788c-40f0-43c5-9653-b95628872b28';

test('TC6: a declared build carries the Skill into the shipped result', (t) => {
  assertObserved(t, supplierCase, 'a declared build carries the Skill into the shipped result');
});
