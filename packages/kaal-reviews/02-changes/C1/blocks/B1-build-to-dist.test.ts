/*---
id: TC12
guid: 6687d8a2-ce48-45c1-bae7-dadf31faa6f7
verifies: [c7ea6033-0040-4d88-9171-0641df9b9b1d]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { assertSupplierGreen, supplierOutcome } from './support.ts';

test('B1: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});

// The helper reads the three outcomes from fixture reports (an Observer-shaped report, not a supplier's).
test('B1: the helper reads GREEN, RED and UNKNOWN from an Observer report', () => {
  const guid = '11111111-1111-4111-8111-111111111111';
  const report = (o: object) => { const f = join(mkdtempSync(join(tmpdir(), 'kaal-reviews-obs-')), 'r.json'); writeFileSync(f, JSON.stringify(o)); return f; };
  const base = { schema: 'kaal-tests/observer@1', complete: true };
  assert.equal(supplierOutcome(guid, report({ ...base, cases: { [guid]: 'GREEN' }, execution: { [guid]: 'succeeded' } })).outcome, 'GREEN');
  assert.equal(supplierOutcome(guid, report({ ...base, cases: { [guid]: 'RED' }, execution: { [guid]: 'succeeded' } })).outcome, 'RED');
  for (const r of [{ ...base, cases: { [guid]: 'UNKNOWN' }, execution: {} }, { ...base, cases: {}, execution: {} }, { ...base, complete: false, cases: { [guid]: 'GREEN' }, execution: { [guid]: 'succeeded' } }, { ...base, cases: { [guid]: 'GREEN' }, execution: { [guid]: 'failed' } }, { ...base, schema: 'other', cases: { [guid]: 'RED' }, execution: { [guid]: 'succeeded' } }, { ...base, cases: { [guid]: 'RED' }, execution: { [guid]: 'not-run' } }, { ...base, complete: false, cases: { [guid]: 'RED' }, execution: { [guid]: 'succeeded' } }]) assert.equal(supplierOutcome(guid, report(r)).outcome, 'UNKNOWN');
  assert.equal(supplierOutcome(guid, undefined).outcome, 'UNKNOWN', 'no report');
  assert.equal(supplierOutcome(null, report({ ...base, cases: {} })).outcome, 'UNKNOWN', 'no confirmed guid');
});
