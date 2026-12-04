/*---
id: TC12
guid: 6687d8a2-ce48-45c1-bae7-dadf31faa6f7
verifies: [c7ea6033-0040-4d88-9171-0641df9b9b1d]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B1: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});
