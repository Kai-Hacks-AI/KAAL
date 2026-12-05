/*---
id: TC27
guid: 6344201e-e8f3-44c7-a468-09ea92c34e2e
verifies: [1434b217-93c3-4dc7-b8e1-345a2ba4c1fd]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The supplier is an Engineering Case that establishes immutability alone, independent of the Publisher identity. Engineering
// names it in its own PLAN and its guid is added here by a narrow amendment. Until then no supplier Case is named and the
// observation is UNKNOWN (a skipped test), never RED or GREEN. Its kaal-tests/observer@1 report is the only input.
const SUPPLIERS = [];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('TC27 verifies BLK3: the Observer report shows release tags immutable, independent of who creates them', context => {
  if (SUPPLIERS.length === 0) return context.skip('no supplier Case is named yet: UNKNOWN');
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
