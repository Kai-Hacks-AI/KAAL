import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// A block is a need on a supplier. The Case reads the evidence an Observer reported and never runs a supplier's Case.
// The report is the Observer's `{ schema, cases: { <case guid>: outcome }, execution: { <case guid>: outcome }, complete }`, found at KAAL_OBSERVER_REPORT.
// The need is met only when the supplier's Case is GREEN, its execution succeeded and the report is complete.
// Missing evidence (no report, no confirmed guid, the Case absent, an incomplete report) throws a plain Error: that is a crash,
// which the Observer reports as UNKNOWN. It is not an assertion failure, which would report RED, a finding that is not true here.
// Evidence that is present but not GREEN fails an assertion: RED, the need is observed open.
type Report = { cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean };

export function assertSupplierOutcomeGreen(capability: string, guid: string | null, what: string): void {
  if (!guid) throw new Error(`${capability} has not confirmed the guid of its Case for ${what}: no evidence`);
  const path = process.env.KAAL_OBSERVER_REPORT;
  if (!path || !existsSync(path)) throw new Error(`no Observer report was passed: ${what} of ${capability} has no evidence`);
  const report = JSON.parse(readFileSync(path, 'utf8')) as Report;
  if (report.complete !== true) throw new Error(`the Observer report is incomplete: ${what} of ${capability} has no complete evidence`);
  if (!report.cases || !(guid in report.cases)) throw new Error(`the Observer report holds no outcome for the ${capability} Case ${guid}`);
  assert.equal(report.execution?.[guid], 'succeeded', `the ${capability} Case ${guid} for ${what} did not execute successfully`);
  assert.equal(report.cases[guid], 'GREEN', `the ${capability} Case ${guid} for ${what} reported ${report.cases[guid]}`);
}
