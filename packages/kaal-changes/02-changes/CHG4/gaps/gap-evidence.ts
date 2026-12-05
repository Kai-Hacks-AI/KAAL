// Fixture beside the change Cases of CHG4's gap; it dies with the Change.
// It executes no Case: it reads the Observer's report (`kaal-tests/observer@1`, the path in KAAL_OBSERVER_REPORT) for the target Cases of a gap's targets.
// Outcomes are never defaulted. GREEN: every target has a Case and the report is complete and shows each GREEN and executed. RED: a target has no Case, or the report
// shows a target Case RED. UNKNOWN: no report, an incomplete report, or a target Case that is UNKNOWN, missing from the report, or did not execute successfully.
// Imports nothing outside node:*.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const solution = ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations', '15-defects'];
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

export interface ObserverReport { schema?: string; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean }
export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';

/** The Observer's report, from the path in KAAL_OBSERVER_REPORT; undefined when none was supplied. */
export function observerReport(): ObserverReport | undefined {
  const file = process.env.KAAL_OBSERVER_REPORT;
  return file ? (JSON.parse(readFileSync(file, 'utf8')) as ObserverReport) : undefined;
}

/** Guids of the target Cases in the solution folders (read structurally, never run). */
export function targetCaseGuids(): string[] {
  return solution.flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts')).map((f) => field(head(f), 'guid') ?? '');
}

/** The outcome of a gap from the Observer's report, with the reasons. */
export function gapOutcome(gapFile: string, report: ObserverReport | undefined): { outcome: Outcome; reasons: string[] } {
  const targets = list(field(head(gapFile), 'targets'));
  const targetCases = solution.flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts'));
  const red: string[] = targets.length ? [] : [`${gapFile}: the gap declares no targets`];
  const unknown: string[] = [];
  if (!report) unknown.push('no Observer report (KAAL_OBSERVER_REPORT)');
  else if (report.complete !== true) unknown.push('the Observer report is not complete');
  for (const t of targets) {
    const mine = targetCases.filter((c) => list(field(head(c), 'verifies')).includes(t));
    if (mine.length === 0) red.push(`target ${t} has no target Case`);
    for (const c of mine) {
      const guid = field(head(c), 'guid') ?? '';
      const seen = report?.cases?.[guid];
      if (seen === 'RED') red.push(`target Case ${c} is RED`);
      else if (report && seen !== 'GREEN') unknown.push(`target Case ${c} is ${seen ?? 'missing from the report'}`);
      else if (report && report.execution?.[guid] !== 'succeeded') unknown.push(`target Case ${c} did not execute successfully`);
    }
  }
  if (red.length) return { outcome: 'RED', reasons: red };
  if (unknown.length) return { outcome: 'UNKNOWN', reasons: unknown };
  return { outcome: 'GREEN', reasons: [] };
}
