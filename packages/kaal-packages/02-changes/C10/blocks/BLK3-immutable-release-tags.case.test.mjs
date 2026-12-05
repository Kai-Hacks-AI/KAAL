/*---
id: TC27
guid: 6344201e-e8f3-44c7-a468-09ea92c34e2e
verifies: [1434b217-93c3-4dc7-b8e1-345a2ba4c1fd]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The supplier is Engineering's Case TC8 (PLAN #4029), which establishes immutability alone, independent of the Publisher
// identity: update, deletion and non_fast_forward all cover the release tag pattern with no bypass. Its kaal-tests/observer@1
// report is the only input. Anything short of a complete, successful observation of it is UNKNOWN (a skipped test), never
// RED or GREEN.
const SUPPLIERS = ['e23d07a0-94f4-4c91-87ab-a164231e3a0f'];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('TC27 verifies BLK3: the Observer report shows release tags immutable, independent of who creates them', context => {
  if (!path) return context.skip('no Observer report was supplied: UNKNOWN');
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('the Observer report is missing or unreadable: UNKNOWN');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return context.skip('the report is not a kaal-tests/observer@1 report: UNKNOWN');
  if (report.complete !== true) return context.skip('the observation is incomplete: UNKNOWN');
  const outcomes = SUPPLIERS.map(guid => (report.execution?.[guid] === 'succeeded' ? report.cases?.[guid] : undefined));
  if (outcomes.some(outcome => outcome !== 'GREEN' && outcome !== 'RED')) return context.skip('a supplier Case was not observed with a GREEN or RED outcome: UNKNOWN');
  assert.deepEqual(outcomes, SUPPLIERS.map(() => 'GREEN'));
});
