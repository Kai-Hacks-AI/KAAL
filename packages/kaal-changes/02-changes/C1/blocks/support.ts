import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// A block is a need on a supplier. The supplier shows it with a Case of its own, never with kaal-changes' output, and kaal-changes executes no Case:
// a block Case reads the Observer's report (`kaal-tests/observer@1`, the path in KAAL_OBSERVER_REPORT) and the outcome it gives for the supplier's Case.
// The supplier Case is found by its guid, which the supplier confirmed: file names and T-ids are local to the supplier.
// Outcomes are never defaulted. GREEN: the report is complete and the supplier Case is GREEN and executed. RED: the report says the Case is RED.
// UNKNOWN: no report, an incomplete report, a Case that is UNKNOWN or missing, a failed or not-run execution, or a supplier guid not confirmed yet.
// A Case cannot print UNKNOWN, so it is skipped, which an Observer reads as UNKNOWN.
export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
export interface ObserverReport { schema?: string; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean }

/** The Observer's report, from the path in KAAL_OBSERVER_REPORT; undefined when none was supplied. */
export function observerReport(): ObserverReport | undefined {
  const file = process.env.KAAL_OBSERVER_REPORT;
  return file ? (JSON.parse(readFileSync(file, 'utf8')) as ObserverReport) : undefined;
}

export function supplierOutcome(report: ObserverReport | undefined, guid: string | null): { outcome: Outcome; reason: string } {
  if (!guid) return { outcome: 'UNKNOWN', reason: 'the supplier has not confirmed the guid of its Case' };
  if (!report) return { outcome: 'UNKNOWN', reason: 'no Observer report (KAAL_OBSERVER_REPORT)' };
  if (report.complete !== true) return { outcome: 'UNKNOWN', reason: 'the Observer report is not complete' };
  const seen = report.cases?.[guid];
  if (seen === 'RED') return { outcome: 'RED', reason: `the supplier Case ${guid} is RED` };
  if (seen !== 'GREEN') return { outcome: 'UNKNOWN', reason: `the supplier Case ${guid} is ${seen ?? 'missing from the report'}` };
  if (report.execution?.[guid] !== 'succeeded') return { outcome: 'UNKNOWN', reason: `the supplier Case ${guid} did not execute successfully` };
  return { outcome: 'GREEN', reason: `the supplier Case ${guid} is GREEN` };
}

/** One block Case: GREEN when the supplier's Case is GREEN in the report, RED when it is RED, skipped (UNKNOWN) otherwise. */
export function blockCase(title: string, guid: string | null): void {
  const { outcome, reason } = supplierOutcome(observerReport(), guid);
  test(title, { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reason}` : false }, () => {
    assert.equal(outcome, 'GREEN', reason);
  });
}
