/*---
id: TC20
guid: 745c2acb-a613-46ca-a3e9-b342fca271ee
verifies: [021fee6a-8a49-4e20-b16d-6b4efbb8b71a]
---*/
// Change Case of C1: it verifies B5 and nothing else, and dies with the Change. It is the one context: change.
// Pass criterion: the TESTS Observer report that is passed in shows TC38 (c4ccec92-3482-4630-bf8e-9357ad554deb) GREEN.
// It does not run or read TC38 or any file of kaal-tests: the report is its only input. An explicit UNKNOWN for TC38 stays UNKNOWN, and so do a missing report, a missing TC38 entry and an unreadable report: none of them is an assertion failure (RED).
// The report path comes in as KAAL_OBSERVER_REPORT. The report shape (a per-Case list of guid and outcome) is a placeholder until TESTS delivers its report.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TC38 = 'c4ccec92-3482-4630-bf8e-9357ad554deb';

test('B5: the Observer reports the supplier Case for observing each key row GREEN', () => {
  const path = process.env.KAAL_OBSERVER_REPORT;
  if (!path) throw new Error('UNKNOWN: no Observer report was passed in (KAAL_OBSERVER_REPORT)');
  let report: { cases?: { guid: string; outcome: string }[] };
  try { report = JSON.parse(readFileSync(path, 'utf8')); } catch { throw new Error('UNKNOWN: the Observer report cannot be read'); }
  const entry = report.cases?.find((c) => c.guid === TC38);
  if (!entry) throw new Error('UNKNOWN: the Observer report has no entry for TC38');
  if (entry.outcome === 'UNKNOWN') throw new Error('UNKNOWN: the Observer reports TC38 as UNKNOWN');
  if (entry.outcome !== 'GREEN' && entry.outcome !== 'RED') throw new Error(`UNKNOWN: the Observer reports TC38 as ${String(entry.outcome)}`);
  assert.equal(entry.outcome, 'GREEN', 'TC38 is GREEN');
});
