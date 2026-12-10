/*---
id: TC9
guid: 4543706f-bc5f-4fa1-b62e-394883c959f4
verifies: [6412a970-3854-40d9-a455-21d301a6064b]
---*/
// Block Test Case of CHG1: it dies with the Change. It executes no other Test Case: it reads the Observer report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`)
// for the supplier's Confirm Test Case of the published SHARES artifact. The supplier has not named that Test Case yet (null), so the block stays UNKNOWN (skipped), never satisfied.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER_CASE: string | null = null;

type Report = { schema?: unknown; complete?: unknown; cases?: Record<string, string>; execution?: Record<string, string> };
function read(): Report | undefined {
  const file = process.env.KAAL_OBSERVER_REPORT;
  if (!file) return undefined;
  try { return JSON.parse(readFileSync(file, 'utf8')) as Report; } catch { return undefined; }
}
const report = read();
const valid = report?.schema === 'kaal-tests/observer@1' && typeof report.complete === 'boolean' && typeof report.cases === 'object' && report.cases !== null && typeof report.execution === 'object' && report.execution !== null;
const seen = SUPPLIER_CASE && valid ? report?.cases?.[SUPPLIER_CASE] : undefined;
const executed = SUPPLIER_CASE && valid ? report?.execution?.[SUPPLIER_CASE] === 'succeeded' : false;
const unknown = !SUPPLIER_CASE || !valid || !executed || seen !== 'GREEN' || report?.complete !== true;

test('BLK1: the published SHARES artifact is confirmed on npmjs', { skip: unknown ? 'UNKNOWN: no valid complete Observer report with a succeeded Confirm Test Case of the published SHARES (supplier Test Case not named yet)' : false }, () => {
  assert.equal(seen, 'GREEN');
});
