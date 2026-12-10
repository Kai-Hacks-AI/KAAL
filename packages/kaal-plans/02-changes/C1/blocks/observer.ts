// What a block Case reads: an Observer report supplied from outside (KAAL_OBSERVER_REPORT, a file), never a run of the supplier's Case.
// The report follows the TESTS contract `kaal-tests/observer@1`: { schema, cases, execution, complete }.
// GREEN and RED count only from a whole report: the supplier Case's execution is `succeeded` and `complete` is true.
// Missing, malformed, invalid, incomplete or failed evidence, or a supplier Case guid not yet confirmed, is UNKNOWN: the Case is marked
// todo and asserts nothing, so it never fails as an assertion and never passes as GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import type { TestContext } from 'node:test';

export function assertObserved(t: TestContext, supplierCase: string | null, what: string): void {
  const unknown = (reason: string) => t.todo(`UNKNOWN: ${reason}`);
  if (!supplierCase) return unknown(`the supplier has not confirmed the guid of its Case for ${what}`);
  const file = process.env.KAAL_OBSERVER_REPORT;
  if (!file || !existsSync(file)) return unknown('no Observer report was supplied');
  let report: { schema?: unknown; cases?: Record<string, unknown>; execution?: Record<string, unknown>; complete?: unknown };
  try { report = JSON.parse(readFileSync(file, 'utf8')); } catch { return unknown('the Observer report is malformed'); }
  if (!report || report.schema !== 'kaal-tests/observer@1' || typeof report.cases !== 'object' || report.cases === null
    || typeof report.execution !== 'object' || report.execution === null || typeof report.complete !== 'boolean') return unknown('the Observer report does not follow kaal-tests/observer@1');
  if (report.complete !== true) return unknown('the Observer report is incomplete');
  if (report.execution[supplierCase] !== 'succeeded') return unknown('the supplier Case did not execute successfully');
  const outcome = report.cases[supplierCase];
  if (outcome !== 'GREEN' && outcome !== 'RED') return unknown('the Observer reported no verification outcome for the supplier Case');
  assert.equal(outcome, 'GREEN', `the Observer reported the supplier Case for ${what} RED`);
}
