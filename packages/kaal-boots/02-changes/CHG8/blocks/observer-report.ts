import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// A block is met only by a supplier Case that its own Observer report shows GREEN, succeeded and complete.
// The consumer runs `kaal-tests observe <guid>` and passes the report in through an environment variable.
// Missing guid, missing, malformed or unsupported report, invalid outcome, incomplete report or failed execution
// are UNKNOWN (the Case is skipped), never GREEN. RED is only an observed verification failure.
export function observedGreen(t: { skip: (reason: string) => void }, guid: string | null, variable: string): void {
  if (!guid) return t.skip('UNKNOWN: the supplier has not confirmed the guid of its Case');
  const path = process.env[variable];
  if (!path || !existsSync(path)) return t.skip(`UNKNOWN: no Observer report was passed in through ${variable}`);
  let report: { schema?: unknown; complete?: unknown; cases?: Record<string, unknown>; execution?: Record<string, unknown> };
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return t.skip('UNKNOWN: the supplier report is malformed or unreadable');
  }
  if (report?.schema !== 'kaal-tests/observer@1') return t.skip('UNKNOWN: the supplier report has an unsupported schema');
  const outcome = report.cases?.[guid];
  if (outcome !== 'GREEN' && outcome !== 'RED' && outcome !== 'UNKNOWN') return t.skip('UNKNOWN: the supplier report holds no valid outcome for the Case');
  if (report.complete !== true || report.execution?.[guid] !== 'succeeded' || outcome === 'UNKNOWN') return t.skip('UNKNOWN: the supplier report is incomplete, its execution did not succeed or its outcome is UNKNOWN');
  assert.equal(outcome, 'GREEN');
}
