/*---
id: TC11
guid: 8222a55a-df1f-4b08-8bac-2a2cc3f9f938
verifies: [472b87c9-8fca-41cd-870a-a2dc180dfab1]
---*/
// Consumes a supplied Observer report (KAAL_OBSERVER_REPORT); never launches the Observer.
// Missing, incomplete or unreadable evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SHARES_RESULT_ENVELOPE = '2380de1b-e90c-4dbf-bbf2-f761082c26be';
const SHARES_HELP = '1ee08847-558a-4328-ad90-83e79bc1dc1e';

test('BLK1: SHARES is delivered', (context) => {
  let report;
  try { report = JSON.parse(readFileSync(process.env.KAAL_OBSERVER_REPORT ?? '', 'utf8')); }
  catch { return context.todo('UNKNOWN: no Observer report supplied'); }
  if (report.schema !== 'kaal-tests/observer@1' || report.complete !== true) return context.todo('UNKNOWN: report incomplete');
  const outcomes = [SHARES_RESULT_ENVELOPE, SHARES_HELP].map((g) => report.cases?.find((c) => c.guid === g)?.outcome);
  if (outcomes.some((o) => o === undefined || o === 'UNKNOWN')) return context.todo('UNKNOWN: supplier Cases not observed');
  assert.deepEqual(outcomes, ['PASS', 'PASS']);
});
