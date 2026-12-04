/*---
id: T-B1
guid: 32887ca1-d73c-4fb4-91d2-f92be65c3973
verifies: [d85042cb-8ceb-4ceb-820b-05976d49386c]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B1: the supplier builds a declared TypeScript package into a reproducible, runnable dist', () => {
  assertSupplierCaseGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});
