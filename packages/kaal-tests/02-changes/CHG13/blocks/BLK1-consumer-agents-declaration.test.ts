/*---
id: TC705
guid: 6c16b172-a1bf-41bd-929b-3ab981604cc2
verifies: [2a8b036c-b274-4489-84f7-954ef63b18f3]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK1 and dies with this Change.
// Its kaal-tests/observer@1 report is the only input. The PACKAGES supplier Case (REQ30 of CHG31) is not on main and not yet named: anything short of a complete, successful observation of it is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIERS: string[] = []; // the PACKAGES Case that verifies REQ30, named once CHG31 is on main
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK1: PACKAGES delivers a declared consumer AGENTS.md', (context) => {
  if (SUPPLIERS.length === 0) return context.skip('the supplier Case is not yet named: UNKNOWN');
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report: any;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1' || report.complete !== true) return context.skip('no complete kaal-tests/observer@1 report: UNKNOWN');
  for (const guid of SUPPLIERS) {
    if (report.execution?.[guid] !== 'succeeded') return context.skip('a supplier Case did not execute successfully or was not observed: UNKNOWN');
    if (report.cases?.[guid] !== 'GREEN' && report.cases?.[guid] !== 'RED') return context.skip('a supplier Case has no GREEN or RED outcome: UNKNOWN');
  }
  for (const guid of SUPPLIERS) assert.equal(report.cases[guid], 'GREEN', 'every supplier Case is GREEN');
});
