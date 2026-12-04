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

// A block reads the supplier Case's outcome from the Observer's report; no Case is run here. Fixture reports:
test('B1: the report gives GREEN, RED or UNKNOWN for the supplier Case, and nothing is defaulted', () => {
  const outcome = (support as unknown as { supplierOutcome?: (report: object | undefined, guid: string | null) => { outcome: string } }).supplierOutcome;
  assert.equal(typeof outcome, 'function', 'support.ts exports supplierOutcome');
  const guid = '6613a3c0-5e43-45cd-bcc3-b84180b6dac5';
  const ok = { schema: 'kaal-tests/observer@1', cases: { [guid]: 'GREEN' }, execution: { [guid]: 'succeeded' }, complete: true };
  assert.equal(outcome!(ok, guid).outcome, 'GREEN');
  assert.equal(outcome!({ ...ok, cases: { [guid]: 'RED' } }, guid).outcome, 'RED');
  for (const unknown of [undefined, { ...ok, complete: false }, { ...ok, cases: { [guid]: 'UNKNOWN' } }, { ...ok, cases: {} }, { ...ok, execution: { [guid]: 'failed' } }]) {
    assert.equal(outcome!(unknown, guid).outcome, 'UNKNOWN', 'no report, an incomplete report, an UNKNOWN or missing Case, or a failed execution is UNKNOWN');
  }
  assert.equal(outcome!(ok, null).outcome, 'UNKNOWN', 'a null guid is UNKNOWN');
});
