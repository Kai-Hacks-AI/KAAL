/*---
id: TC16
guid: d492c620-32b9-463f-ad7d-7b667e755986
verifies: [1ad8aee4-0484-4c30-87a3-3e20ab09d0e5]
---*/
// Block Case of CHG4: reads the Observer report (kaal-tests/observer@1) of the SHARES Cases passed in KAAL_SHARES_REPORT. It imports and runs no SHARES Case.
// No report, an incomplete report, a Case that did not execute successfully, or an absent or UNKNOWN Case is UNKNOWN (skipped), never GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const supplier = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('TC16 verifies BLK1: the SHARES exit codes, envelope and help Cases are GREEN', (t) => {
  const path = process.env.KAAL_SHARES_REPORT;
  if (!path || !existsSync(path)) return t.skip('UNKNOWN: no SHARES Observer report was passed');
  let report: any;
  try { report = JSON.parse(readFileSync(path, 'utf8')); } catch { return t.skip('UNKNOWN: the SHARES Observer report is unreadable'); }
  if (report?.schema !== 'kaal-tests/observer@1') return t.skip('UNKNOWN: not an Observer report');
  // Missing, incomplete or unexecuted evidence is UNKNOWN, decided before any RED or GREEN is read.
  if (report.complete !== true) return t.skip('UNKNOWN: the SHARES report is not complete');
  for (const guid of supplier) {
    if (report.execution?.[guid] !== 'succeeded') return t.skip(`UNKNOWN: the execution of SHARES Case ${guid} did not succeed or is absent`);
    if (!['GREEN', 'RED'].includes(report.cases?.[guid])) return t.skip(`UNKNOWN: SHARES Case ${guid} is absent or UNKNOWN`);
  }
  for (const guid of supplier) assert.equal(report.cases[guid], 'GREEN', `SHARES Case ${guid} is not GREEN`);
});
