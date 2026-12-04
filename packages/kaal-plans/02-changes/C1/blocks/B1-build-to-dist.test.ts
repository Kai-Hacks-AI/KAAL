/*---
id: T-B1
guid: 58cdda1f-7545-4c73-b551-f90919270192
verifies: [21c3b91d-3219-4dd5-9266-d8a96fa2dd4e]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-plans' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B1: the supplier builds a declared TypeScript package into a reproducible, runnable dist', () => {
  assertSupplierCaseGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});
