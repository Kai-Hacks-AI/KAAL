import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import type { TestContext } from 'node:test';

// A block is a need on a supplier. The Case reads the evidence an Observer reported and never runs a supplier's Case.
// The report is TESTS' `kaal-tests/observer@1`: { schema, cases: { <case guid>: outcome }, execution: { <case guid>: outcome }, complete },
// found at KAAL_OBSERVER_REPORT. Anything short of a complete, successfully executed observation is UNKNOWN (a skipped Case), never RED:
// no report, an unreadable, malformed or foreign report, an invalid outcome, an incomplete report, a missing Case, a failed execution,
// a supplier outcome of UNKNOWN, or a supplier guid not yet confirmed. GREEN meets the need; RED is observed open.
const outcomes = ['GREEN', 'RED', 'UNKNOWN'];

export function assertSupplierOutcomeGreen(capability: string, guid: string | null, what: string, t: TestContext): void {
  const unknown = (why: string) => t.skip(`UNKNOWN: ${why}`);
  if (!guid) return unknown(`${capability} has not confirmed the guid of its Case for ${what}`);
  const path = process.env.KAAL_OBSERVER_REPORT;
  if (!path || !existsSync(path)) return unknown('no Observer report was passed');
  let report: { schema?: unknown; cases?: Record<string, unknown>; execution?: Record<string, unknown>; complete?: unknown };
  try { report = JSON.parse(readFileSync(path, 'utf8')); } catch { return unknown('the Observer report is unreadable or malformed'); }
  if (report?.schema !== 'kaal-tests/observer@1') return unknown('the report is not a kaal-tests/observer@1 report');
  if (report.complete !== true) return unknown('the Observer report is incomplete');
  const outcome = report.cases?.[guid];
  if (typeof outcome !== 'string' || !outcomes.includes(outcome)) return unknown(`the report holds no valid outcome for the ${capability} Case ${guid}`);
  if (report.execution?.[guid] !== 'succeeded') return unknown(`the ${capability} Case ${guid} did not execute successfully`);
  if (outcome === 'UNKNOWN') return unknown(`the ${capability} Case ${guid} reported UNKNOWN`);
  assert.equal(outcome, 'GREEN', `the ${capability} Case ${guid} for ${what} reported ${outcome}`);
}
