// Fixture beside the change Cases of C3's gaps; it dies with the Change.
// A gap is open while a target Case for its targets is not GREEN in the Observer's report, while a target has no Case, or while the report is incomplete.
// It declares and reads only: it executes no Case. The Observer report is `kaal-tests/observer@1` (`cases` maps a Case guid to GREEN, RED or UNKNOWN),
// supplied by the consumer's Observer through KAAL_OBSERVER_REPORT. Imports nothing outside node:*.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const solution = ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations', '15-defects'];
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

export interface ObserverReport { schema?: string; cases?: Record<string, string>; complete?: boolean }

/** The Observer's report, from the path in KAAL_OBSERVER_REPORT; undefined when none was supplied (the gap is then UNKNOWN, not closed). */
export function observerReport(): ObserverReport | undefined {
  const file = process.env.KAAL_OBSERVER_REPORT;
  return file ? (JSON.parse(readFileSync(file, 'utf8')) as ObserverReport) : undefined;
}

/** Guids of the target Cases in the solution folders (read structurally, never run). */
export function targetCaseGuids(): string[] {
  return solution.flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts')).map((f) => field(head(f), 'guid') ?? '');
}

/** Violations that keep the gap open; none means the delta is closed. */
export function openGap(gapFile: string, report: ObserverReport): string[] {
  const targets = list(field(head(gapFile), 'targets'));
  const targetCases = solution.flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts'));
  const out: string[] = targets.length ? [] : [`${gapFile}: the gap declares no targets`];
  if (report.complete !== true) out.push('the Observer report is not complete');
  for (const t of targets) {
    const mine = targetCases.filter((c) => list(field(head(c), 'verifies')).includes(t));
    if (mine.length === 0) out.push(`target ${t} has no target Case`);
    for (const c of mine) {
      const outcome = report.cases?.[field(head(c), 'guid') ?? ''] ?? 'UNKNOWN';
      if (outcome !== 'GREEN') out.push(`target Case ${c} is ${outcome}`);
    }
  }
  return out;
}
