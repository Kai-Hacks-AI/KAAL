/*---
id: TC22
guid: 917abfd5-6576-4680-8789-1d120773c9e2
verifies: [8314b1d0-cd38-429b-9013-b2c2a5ca4ee4]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { assertSupplierGreen, supplierOutcome } from './support.ts';

test('BLK1: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});

// Supplier evidence is validated for RED as well as GREEN: schema, completeness and a succeeded execution (fixture reports, not a supplier's).
test('BLK1: the helper accepts GREEN and RED only from a valid, complete report with a succeeded execution', () => {
  const guid = '11111111-1111-4111-8111-111111111111';
  const report = (o: object) => { const f = join(mkdtempSync(join(tmpdir(), 'kaal-reviews-obs-')), 'r.json'); writeFileSync(f, JSON.stringify(o)); return f; };
  const base = { schema: 'kaal-tests/observer@1', complete: true, execution: { [guid]: 'succeeded' } };
  assert.equal(supplierOutcome(guid, report({ ...base, cases: { [guid]: 'GREEN' } })).outcome, 'GREEN');
  assert.equal(supplierOutcome(guid, report({ ...base, cases: { [guid]: 'RED' } })).outcome, 'RED');
  for (const r of [{ ...base, schema: 'other', cases: { [guid]: 'RED' } }, { ...base, complete: false, cases: { [guid]: 'RED' } }, { ...base, execution: { [guid]: 'not-run' }, cases: { [guid]: 'RED' } }, { ...base, cases: { [guid]: 'UNKNOWN' } }, { ...base, cases: {} }]) assert.equal(supplierOutcome(guid, report(r)).outcome, 'UNKNOWN');
  assert.equal(supplierOutcome(guid, undefined).outcome, 'UNKNOWN', 'no report');
  assert.equal(supplierOutcome(null, report({ ...base, cases: {} })).outcome, 'UNKNOWN', 'no confirmed guid');
});
