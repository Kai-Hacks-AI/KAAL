/*---
id: TC8
guid: cb34f9b6-291d-4078-93aa-51651576526d
verifies: [23b9b30c-04d3-4440-88c7-3f7043bd91b1]
---*/
// Change Case of C5: it dies with the Change. The owner of the need may adopt or replace it.
// The consumer runs `kaal-tests observe <supplier Case guid>` and passes the Observer report in through
// BOOTS_BLK1_OBSERVER_REPORT. This Case only reads that report and imports nothing from TESTS or PACKAGES.
// A confirmed guid alone is not delivery evidence. Missing, malformed, unsupported, invalid, incomplete or failed-execution evidence is UNKNOWN,
// which the Observer reads from a skipped Case, never GREEN. RED is only an observed verification failure.
// The block is met only when the supplier Case is GREEN, succeeded and complete.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// The guid of the supplier Case that shows package identity (SemVer and digest). Null until PACKAGES confirms it.
const supplierCaseGuid: string | null = 'db04a36c-c43d-4195-a411-e3be309861c2';

test('BLK1: the supplier Case for package identity is GREEN, succeeded and complete in its Observer report', (t) => {
  if (!supplierCaseGuid) return t.skip('UNKNOWN: PACKAGES has not confirmed the guid of its Case for package identity');
  const path = process.env.BOOTS_BLK1_OBSERVER_REPORT;
  if (!path || !existsSync(path)) return t.skip('UNKNOWN: no Observer report was passed in for the supplier Case');
  let report: { schema?: unknown; complete?: unknown; cases?: Record<string, unknown>; execution?: Record<string, unknown> };
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return t.skip('UNKNOWN: the supplier report is malformed or unreadable');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return t.skip('UNKNOWN: the supplier report has an unsupported schema');
  const outcome = report.cases?.[supplierCaseGuid];
  const execution = report.execution?.[supplierCaseGuid];
  if (outcome !== 'GREEN' && outcome !== 'RED' && outcome !== 'UNKNOWN') return t.skip('UNKNOWN: the supplier report holds no valid outcome for the Case');
  if (report.complete !== true || execution !== 'succeeded' || outcome === 'UNKNOWN') {
    return t.skip('UNKNOWN: the supplier report is incomplete, its execution did not succeed or its outcome is UNKNOWN');
  }
  assert.equal(outcome, 'GREEN');
});
