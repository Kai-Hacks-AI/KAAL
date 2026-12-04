/*---
id: T-B1
guid: 32887ca1-d73c-4fb4-91d2-f92be65c3973
verifies: [d85042cb-8ceb-4ceb-820b-05976d49386c]
---*/
// Change Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-changes' output; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as support from './support.ts';
import { assertSupplierCaseGreen } from './support.ts';

test('B1: the supplier builds a declared TypeScript package into a reproducible, runnable dist', () => {
  assertSupplierCaseGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});

// A block is met only by the supplier Case's outcome in the Observer's report (no Case is run here). Fixture reports:
test('B1: the supplier Case counts only when the report is complete and shows it GREEN and executed', () => {
  const supplierGreen = (support as unknown as { supplierGreen?: (report: object, guid: string | null) => void }).supplierGreen;
  assert.equal(typeof supplierGreen, 'function', 'support.ts exports supplierGreen');
  const guid = '6613a3c0-5e43-45cd-bcc3-b84180b6dac5';
  const ok = { schema: 'kaal-tests/observer@1', cases: { [guid]: 'GREEN' }, execution: { [guid]: 'succeeded' }, complete: true };
  assert.doesNotThrow(() => supplierGreen!(ok, guid), 'GREEN, succeeded and complete meets the block');
  for (const bad of [
    { ...ok, cases: { [guid]: 'RED' } }, { ...ok, cases: { [guid]: 'UNKNOWN' } }, { ...ok, cases: {} },
    { ...ok, execution: { [guid]: 'failed' } }, { ...ok, complete: false },
  ]) assert.throws(() => supplierGreen!(bad, guid), 'a RED, UNKNOWN, missing, failed or incomplete result keeps the block open');
  assert.throws(() => supplierGreen!(ok, null), 'a null guid keeps the block open');
});
