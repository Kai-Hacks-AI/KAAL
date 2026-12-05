import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// A block is a need on a supplier. Its Case consumes the Observer report that the Runner and the Observer
// supply from outside, in the file named by KAAL_OBSERVER_REPORT. It never launches the Observer, runs a
// supplier Case or reads a supplier's output. The report has the shape `kaal-tests/observer@1`:
// `cases` and `execution` keyed by Case guid, and `complete`.
//
// The need is met only when the supplier Case is GREEN, its execution succeeded and the report is complete.
// Execution and completeness are checked first, for RED as well as GREEN: an incomplete or unsuccessful
// observation is UNKNOWN even when it holds a RED. A complete, successful RED fails this Case, so the
// Observer reports it RED. Evidence that is not there is marked todo, and TESTS owns what a todo means:
// its Observer contract (REQ14) reads a Case that is skipped or todo as UNKNOWN, and this Case follows
// that contract and defines no reading of its own. UNKNOWN never meets the need.
export function consume(context, needs) {
  const open = [];
  let report;
  const file = process.env.KAAL_OBSERVER_REPORT;
  if (file) { try { report = JSON.parse(readFileSync(file, 'utf8')); } catch { report = undefined; } }
  for (const [guid, what] of needs) {
    if (!guid) { open.push(`the supplier has not confirmed the guid of its Case for ${what}`); continue; }
    if (!file) { open.push('no Observer report was supplied (KAAL_OBSERVER_REPORT)'); continue; }
    if (!report) { open.push('the supplied Observer report cannot be read'); continue; }
    if (report.schema !== 'kaal-tests/observer@1') { open.push('the supplied report is not a kaal-tests/observer@1 report'); continue; }
    const outcome = report.cases?.[guid];
    if (outcome === undefined) { open.push(`the report holds no outcome for the Case for ${what}`); continue; }
    if (report.execution?.[guid] !== 'succeeded' || report.complete !== true) { open.push(`the observation of the Case for ${what} is not a complete, successful run`); continue; }
    if (outcome === 'RED') assert.fail(`the supplier Case for ${what} is RED`);
    if (outcome !== 'GREEN') open.push(`the supplier Case for ${what} is ${outcome}`);
  }
  if (open.length > 0) context.todo(`UNKNOWN: ${open.join('; ')}`);
}
