/*---
id: TC13
guid: fd4e1eca-2e36-4999-940f-9422878e9695
verifies: [0e3e9081-279c-40ec-b543-1b5b0b21ede3]
---*/
// Block Case of CHG3: reads the Observer report (kaal-tests/observer@1) of the SHARES Cases passed in KAAL_SHARES_REPORT. It imports and runs no SHARES Case.
// No report is UNKNOWN (skipped), never GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const supplier = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('TC13 verifies BLK1: the SHARES exit codes, envelope and help Cases are GREEN', (t) => {
  const path = process.env.KAAL_SHARES_REPORT;
  if (!path || !existsSync(path)) return t.skip('UNKNOWN: no SHARES Observer report was passed');
  let report: any;
  try { report = JSON.parse(readFileSync(path, 'utf8')); } catch { return t.skip('UNKNOWN: the SHARES Observer report is unreadable'); }
  if (report?.schema !== 'kaal-tests/observer@1') return t.skip('UNKNOWN: not an Observer report');
  for (const guid of supplier) assert.equal(report.cases?.[guid], 'GREEN', `SHARES Case ${guid} is not GREEN`);
});
