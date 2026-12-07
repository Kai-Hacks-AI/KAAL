// Fixture beside the block Cases of C1; it dies with the Change.
// A block is a need on a supplier. Its Case executes nothing: it reads the TESTS Observer report (`kaal-tests/observer@1`, a file path in
// KAAL_OBSERVER_REPORT) and finds the supplier Case in it by the supplier's confirmed guid. Reads files only; imports nothing outside node:*.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
export interface Evidence { outcome: Outcome; reasons: string[] }

/** The outcome of one supplier Case from the Observer report. GREEN and RED alike need the schema `kaal-tests/observer@1`, a complete report and a succeeded execution of that Case. Anything else is UNKNOWN, never RED and never GREEN by default. */
export function supplierOutcome(guid: string | null, reportPath: string | undefined = process.env.KAAL_OBSERVER_REPORT): Evidence {
  if (!guid) return { outcome: 'UNKNOWN', reasons: ['the supplier has not confirmed the guid of its Case'] };
  if (!reportPath) return { outcome: 'UNKNOWN', reasons: ['no Observer report was passed in (KAAL_OBSERVER_REPORT)'] };
  let report: { schema?: string; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean };
  try { report = JSON.parse(readFileSync(reportPath, 'utf8')); } catch { return { outcome: 'UNKNOWN', reasons: ['the Observer report cannot be read'] }; }
  const reasons: string[] = [];
  if (report.schema !== 'kaal-tests/observer@1') reasons.push('the Observer report is not of schema kaal-tests/observer@1');
  if (report.complete !== true) reasons.push('the Observer report is not complete');
  const o = report.cases?.[guid];
  if (o === undefined) reasons.push(`the Observer report has no entry for ${guid}`);
  else if (o !== 'GREEN' && o !== 'RED') reasons.push(`the Observer reports ${guid} as ${o}`);
  if (report.execution?.[guid] !== 'succeeded') reasons.push(`the execution of ${guid} did not succeed`);
  if (reasons.length) return { outcome: 'UNKNOWN', reasons };
  return o === 'RED' ? { outcome: 'RED', reasons: [`the Observer reports ${guid} RED`] } : { outcome: 'GREEN', reasons: [] };
}

/** Asserts the block's need is met. An UNKNOWN is skipped (a Case cannot print UNKNOWN; a skip is read as UNKNOWN), never failed. */
export function assertSupplierGreen(t: { skip: (m?: string) => void }, guid: string | null, what: string): void {
  const e = supplierOutcome(guid);
  if (e.outcome === 'UNKNOWN') return t.skip(`UNKNOWN: ${what}: ${e.reasons.join('; ')}`);
  assert.equal(e.outcome, 'GREEN', `the supplier Case for ${what} is GREEN`);
}
