/*---
id: TC22
guid: 0e628c60-1cf3-4beb-b14e-98c01c5f150b
verifies: [a9279d08-8d0a-4e42-8373-d423103b5f11]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK2 and dies with this Change.
// SHARES's Case TC301 is the supplier. Its kaal-tests/observer@1 report is the only input. Anything short of a complete,
// successful observation of it is UNKNOWN (a skipped test), never RED or GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER: string | undefined = 'd1bc0005-e98c-4c74-9c0c-e89f28c4cc50'; // guid of SHARES's Case TC301
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('BLK2: a safeguard exit code maps to one outcome: the supplier Case is GREEN', (context) => {
  if (!SUPPLIER) return context.skip('the supplier Case is not yet named: UNKNOWN');
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report: any;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return context.skip('the report is not a kaal-tests/observer@1 report: UNKNOWN');
  if (report.complete !== true) return context.skip('the observation is incomplete: UNKNOWN');
  if (report.execution?.[SUPPLIER] !== 'succeeded') return context.skip('the supplier Case did not execute successfully or was not observed: UNKNOWN');
  const outcome = report.cases?.[SUPPLIER];
  if (outcome !== 'GREEN' && outcome !== 'RED') return context.skip('the supplier Case has no GREEN or RED outcome: UNKNOWN');
  assert.equal(outcome, 'GREEN');
});
