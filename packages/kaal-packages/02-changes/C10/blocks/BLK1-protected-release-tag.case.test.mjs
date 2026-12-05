/*---
id: TC24
guid: e205fd3e-b9aa-40ca-bd40-c539484e7fce
verifies: [f28e3727-f7bc-4f07-bc3b-3113b3dc7258]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Engineering's Case TC1 is the supplier. It reads the creation and the immutability of the release tag namespace together and
// needs the Publisher identity, so it serves rc.1 and later, not the manual rc.0. Its kaal-tests/observer@1 report is the
// only input. Anything short of a complete, successful observation of it is UNKNOWN (a skipped test), never RED or GREEN.
const SUPPLIER = '6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e';
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('TC24 verifies BLK1: the Engineering Observer report shows the release tag protected', context => {
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report;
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
