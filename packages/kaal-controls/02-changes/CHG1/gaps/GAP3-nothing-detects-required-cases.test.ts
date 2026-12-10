/*---
id: TC7
guid: a4c51b10-32e0-4f40-be0b-39f87fecb086
verifies: [b09e5651-6d6f-4d8e-9feb-b64c3c203d97]
---*/
// Change Test Case of CHG1: it tests the delta and dies with the Change. It executes no Test Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the target Test Case TC3. GREEN (succeeded, complete report) closes the gap, an established RED keeps it open whatever else is incomplete, and an absent report or a TC3 missing from it is UNKNOWN (skipped), never closed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TARGET_CASE = 'fab9bcfe-25b0-45fe-957b-55ca2d80db89';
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

test('GAP3: the target Case TC3 is GREEN', { skip: unknown ? 'UNKNOWN: no executed Case in an Observer report with TC3 (KAAL_OBSERVER_REPORT)' : false }, () => {
  assert.equal(seen, 'GREEN', 'TC3 is not GREEN');
  assert.equal(report?.execution?.[TARGET_CASE], 'succeeded');
});
