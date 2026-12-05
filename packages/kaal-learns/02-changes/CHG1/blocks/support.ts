import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// A block is a need on a supplier. The Case reads the evidence an Observer reported and never runs a supplier's Case.
// The report is `{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }`, found at KAAL_OBSERVER_REPORT.
// A missing report, a Case missing from it, or one that is not GREEN leaves the need open; nothing observed is UNKNOWN, never met.
// A null guid means the supplier has not confirmed a Case guid for the need yet.
export function assertSupplierOutcomeGreen(capability: string, guid: string | null, what: string): void {
  assert.ok(guid, `${capability} has not confirmed the guid of its Case for ${what}`);
  const path = process.env.KAAL_OBSERVER_REPORT;
  assert.ok(path && existsSync(path), `no Observer report was passed: ${what} of ${capability} is UNKNOWN`);
  const outcome = (JSON.parse(readFileSync(path, 'utf8')) as { cases?: Record<string, string> }).cases?.[guid] ?? 'UNKNOWN';
  assert.equal(outcome, 'GREEN', `the ${capability} Case ${guid} for ${what} reported ${outcome}`);
}
