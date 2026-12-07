/*---
id: TC11
guid: 8222a55a-df1f-4b08-8bac-2a2cc3f9f938
verifies: [472b87c9-8fca-41cd-870a-a2dc180dfab1]
---*/
// Consumes supplied Observer reports (KAAL_OBSERVER_REPORT: one report or an array of reports, one per supplier Case guid);
// never launches the Observer. Missing, incomplete or unobserved evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER_CASES = [
  '2380de1b-e90c-4dbf-bbf2-f761082c26be', // SHARES result envelope
  '1ee08847-558a-4328-ad90-83e79bc1dc1e', // SHARES help
];

test('BLK1: SHARES is delivered', (context) => {
  let reports;
  try {
    const parsed = JSON.parse(readFileSync(process.env.KAAL_OBSERVER_REPORT ?? '', 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: no Observer report supplied'); }
  // Evaluate every supplier Case with a valid observation. An established RED is never masked by
  // missing or UNKNOWN evidence from another one: FAIL first, then UNKNOWN, then GREEN.
  const outcomes = [];
  const unknown = [];
  for (const guid of SUPPLIER_CASES) {
    const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && guid in (r.cases ?? {}));
    const valid = report && report.complete === true && report.execution?.[guid] === 'succeeded';
    if (!valid || report.cases[guid] === 'UNKNOWN') unknown.push(guid);
    else outcomes.push(report.cases[guid]);
  }
  assert.ok(!outcomes.includes('RED'), 'a supplier Case is RED');
  if (unknown.length > 0) return context.todo('UNKNOWN: supplier Case not observed completely: ' + unknown.join(', '));
  assert.deepEqual(outcomes, ['GREEN', 'GREEN']);
});
