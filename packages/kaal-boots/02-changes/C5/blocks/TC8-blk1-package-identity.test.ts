/*---
id: TC8
guid: cb34f9b6-291d-4078-93aa-51651576526d
verifies: [23b9b30c-04d3-4440-88c7-3f7043bd91b1]
---*/
// Change Case of C5: it dies with the Change. The owner of the need may adopt or replace it.
// The consumer runs `kaal-tests observe <supplier Case guid>` and passes the Observer report in through
// BOOTS_BLK1_OBSERVER_REPORT. This Case only reads that report and imports nothing from TESTS or PACKAGES.
// A confirmed guid alone is not delivery evidence. Missing identity or missing evidence is UNKNOWN, never GREEN,
// and the block stays open until the supplier Case is GREEN, succeeded and complete.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// The guid of the supplier Case that shows package identity (SemVer and digest). Null until PACKAGES confirms it.
const supplierCaseGuid: string | null = null;

test('BLK1: the supplier Case for package identity is GREEN, succeeded and complete in its Observer report', () => {
  assert.ok(supplierCaseGuid, 'UNKNOWN: PACKAGES has not confirmed the guid of its Case for package identity');
  const path = process.env.BOOTS_BLK1_OBSERVER_REPORT;
  assert.ok(path && existsSync(path), 'UNKNOWN: no Observer report was passed in for the supplier Case');
  const report = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(report.schema, 'kaal-tests/observer@1');
  assert.equal(report.cases?.[supplierCaseGuid], 'GREEN');
  assert.equal(report.execution?.[supplierCaseGuid], 'succeeded');
  assert.equal(report.complete, true);
});
