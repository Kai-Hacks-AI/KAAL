import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const packages = join(import.meta.dirname, '..', '..', '..', '..');
const observer = join(packages, 'kaal-tests', 'skills', 'kaal-tests', 'scripts', 'kaal-tests.mjs');

// A block is a need on a supplier. This Case reads the supplier Case's Observer report from TESTS and never
// the supplier's output. The need is met only when the report says the Case is GREEN, its execution
// succeeded and the report is complete. A Case with no confirmed guid, a missing supplier or Observer,
// or a report that cannot be read is UNKNOWN, and UNKNOWN never meets the need.
export function assertSupplierObserved(capability, guid, what) {
  assert.ok(guid, `UNKNOWN: ${capability} has not confirmed the guid of its Case for ${what}`);
  assert.ok(existsSync(join(packages, capability)), `UNKNOWN: ${capability} has no package here`);
  assert.ok(existsSync(observer), 'UNKNOWN: the TESTS Observer is not available');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [observer, 'observe', guid, join(packages, capability)], { encoding: 'utf8', env });
  let report;
  try { report = JSON.parse(run.stdout); } catch { assert.fail(`UNKNOWN: the Observer gave no report for the ${capability} Case for ${what}`); }
  assert.equal(report.schema, 'kaal-tests/observer@1', 'the Observer report has the expected schema');
  assert.equal(report.cases?.[guid], 'GREEN', `the ${capability} Case for ${what} is GREEN (observed ${report.cases?.[guid] ?? 'nothing'})`);
  assert.equal(report.execution?.[guid], 'succeeded', `the ${capability} Case for ${what} ran to completion`);
  assert.equal(report.complete, true, `the ${capability} observation of ${what} is complete`);
}
