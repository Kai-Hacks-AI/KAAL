/*---
id: TC25
guid: 78f2df73-dff3-4179-8f19-0a2d3d80c7e8
verifies: [bf5daa90-6d34-400b-ba5c-a733bd17f6fd]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The enduring Cases of the delivery mechanism are TC4 (Ship) and TC5 (Confirm). Their kaal-tests/observer@1 report is the
// only input. Anything short of a complete, successful observation of both is UNKNOWN (a skipped test), never RED or GREEN.
const SUPPLIERS = ['39050b32-9d99-4e04-b070-dd3b922acbcb', '316eb81b-56b3-40da-aab3-aca77b19c1ef'];
const path = process.env.KAAL_TESTS_OBSERVER_REPORT;

test('TC25 verifies BLK2: the Observer report shows Ship and Confirm GREEN against a disposable destination', context => {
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
  assert.deepEqual(outcomes, ['GREEN', 'GREEN']);
});
