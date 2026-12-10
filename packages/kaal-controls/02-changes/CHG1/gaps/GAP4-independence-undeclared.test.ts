/*---
id: TC8
guid: a91a375d-d793-442f-9516-d4be0f8bb18f
verifies: [490eb377-d80c-4e41-9b1a-782f846be8eb]
---*/
// Change Test Case of CHG1: it tests the delta and dies with the Change. It executes no Test Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the target Test Case TC4. GREEN (succeeded, complete report) closes the gap, an established RED keeps it open whatever else is incomplete, and an absent report or a TC4 missing from it is UNKNOWN (skipped), never closed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TARGET_CASE = '6e2265d6-2559-4c16-bead-20fc41e3972d';
type Report = { schema?: unknown; complete?: unknown; cases?: Record<string, string>; execution?: Record<string, string> };
/** Evidence is read and its schema validated before anything is accepted: an unreadable or foreign report establishes neither GREEN nor RED. */
function read(): Report | undefined {
  const file = process.env.KAAL_OBSERVER_REPORT;
  if (!file) return undefined;
  try { return JSON.parse(readFileSync(file, 'utf8')) as Report; } catch { return undefined; }
}
const raw = read();
const report = raw?.schema === 'kaal-tests/observer@1' && typeof raw.complete === 'boolean' && typeof raw.cases === 'object' && raw.cases !== null && typeof raw.execution === 'object' && raw.execution !== null ? raw : undefined;
const seen = report?.cases?.[TARGET_CASE];
const executed = report?.execution?.[TARGET_CASE] === 'succeeded';
// An established RED (RED and executed) is kept even when unrelated evidence in the report is incomplete; GREEN counts only with a successful execution in a complete report.
const unknown = !report || !executed || (seen === 'RED' ? false : !(seen === 'GREEN' && report.complete === true));

test('GAP4: the target Case TC4 is GREEN', { skip: unknown ? 'UNKNOWN: no executed Case in an Observer report with TC4 (KAAL_OBSERVER_REPORT)' : false }, () => {
  assert.equal(seen, 'GREEN', 'TC4 is not GREEN');
  assert.equal(report?.execution?.[TARGET_CASE], 'succeeded');
});
