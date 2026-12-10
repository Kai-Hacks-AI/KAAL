// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// A gap is open while a target Case for its targets is RED, or missing, or not observed GREEN. The gap Case executes nothing:
// it reads the Observer report (`kaal-tests/observer@1`, a path in KAAL_OBSERVER_REPORT) and the leading frontmatter of this package's Cases.
// Imports nothing outside node:*.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
export interface Evidence { outcome: Outcome; reasons: string[] }

const pkg = join(import.meta.dirname, '..', '..', '..');
const folders = ['10-intent', '11-requirements', '12-architecture'].map((d) => join(pkg, d));
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

/** The outcome of a gap: GREEN when every target has a Case and each is GREEN and succeeded in a valid complete report; RED needs the same validity and a succeeded RED Case; otherwise UNKNOWN. */
export function gapOutcome(gapFile: string, reportPath: string | undefined = process.env.KAAL_OBSERVER_REPORT, root: string[] = folders): Evidence {
  const targets = list(field(head(gapFile), 'targets'));
  if (targets.length === 0) return { outcome: 'UNKNOWN', reasons: ['the gap declares no targets'] };
  if (!reportPath) return { outcome: 'UNKNOWN', reasons: ['no Observer report was passed in (KAAL_OBSERVER_REPORT)'] };
  let report: { schema?: string; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean };
  try { report = JSON.parse(readFileSync(reportPath, 'utf8')); } catch { return { outcome: 'UNKNOWN', reasons: ['the Observer report cannot be read'] }; }
  const cases = root.flatMap((d) => { try { return readdirSync(d).filter((n) => n.endsWith('.test.ts')).map((n) => join(d, n)); } catch { return []; } });
  const reasons: string[] = []; let red = false;
  for (const t of targets) {
    const mine = cases.filter((c) => list(field(head(c), 'verifies')).includes(t)).map((c) => field(head(c), 'guid') ?? '');
    if (mine.length === 0) reasons.push(`target ${t} has no target Case`);
    for (const g of mine) {
      const o = report.cases?.[g];
      if (o === undefined) reasons.push(`the Observer report has no entry for ${g}`);
      else if (o !== 'GREEN' && o !== 'RED') reasons.push(`the Observer reports ${g} as ${o}`);
      else if (report.execution?.[g] !== 'succeeded') reasons.push(`the execution of ${g} did not succeed`);
      else if (o === 'RED') red = true;
    }
  }
  if (report.schema !== 'kaal-tests/observer@1') reasons.push('the Observer report is not of schema kaal-tests/observer@1');
  if (report.complete !== true) reasons.push('the Observer report is not complete');
  if (red && reasons.length === 0) return { outcome: 'RED', reasons: ['a target Case is RED in a valid, complete Observer report'] };
  return reasons.length ? { outcome: 'UNKNOWN', reasons } : { outcome: 'GREEN', reasons: [] };
}
