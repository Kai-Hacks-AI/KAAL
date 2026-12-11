// The documented public listing of the Changes of a package (REQ9) and its filter of the open ones. Delivery is derived, never declared:
// it comes from the Observer report (`kaal-tests/observer@1`) the consumer passes in, and the listing reads files only, never Git,
// GitHub or a Test Case, and imports no TESTS code. `id`, `guid` and `release` come from the record reader (a legacy Change from its plan).
import { existsSync, readFileSync } from 'node:fs';
import { elements, target, type Element } from './conformance.ts';
import { records } from './record.ts';

export type Delivered = 'GREEN' | 'RED' | 'UNKNOWN';
export interface ChangeFact { id: string; guid: string; folder: string; release: string | null; gaps: string[]; cases: string[]; delivered: Delivered }

interface Report { complete: boolean; cases: Record<string, string>; execution: Record<string, string> }

/** The report named by `report` or by KAAL_CHANGES_REPORT; undefined when missing, unreadable, of another schema or malformed. */
function readReport(report: string | undefined): Report | undefined {
  const path = report ?? process.env.KAAL_CHANGES_REPORT;
  if (!path || !existsSync(path)) return undefined;
  try {
    const json = JSON.parse(readFileSync(path, 'utf8'));
    if (json?.schema !== 'kaal-tests/observer@1' || typeof json.cases !== 'object' || json.cases === null) return undefined;
    return { complete: json.complete === true, cases: json.cases, execution: typeof json.execution === 'object' && json.execution !== null ? json.execution : {} };
  } catch { return undefined; }
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? [v] : []);

/** Delivery derives from the Test Cases of the Gaps alone: GREEN needs at least one Gap, every Gap verified by a Test Case that names it, and those Test Cases all GREEN with valid, complete and successful evidence. RED is an observed failure. All else, a Change with no Gap included, is UNKNOWN. */
function derive(cases: string[], covered: boolean, report: Report | undefined): Delivered {
  if (!report || cases.length === 0) return 'UNKNOWN';
  const observed = (g: string) => (report.execution[g] === 'succeeded' ? report.cases[g] : undefined);
  if (cases.some((g) => observed(g) === 'RED')) return 'RED'; // an observed failure stays RED, covered or not
  if (!covered) return 'UNKNOWN';
  return report.complete && cases.every((g) => observed(g) === 'GREEN') ? 'GREEN' : 'UNKNOWN';
}

/** Every Change of a package (default: KAAL_CHANGES_TARGET), sorted by id, with its derived delivery. */
export function changes(pkg = target, report?: string): ChangeFact[] {
  const els: Element[] = elements(pkg);
  const observed = readReport(report);
  return records(pkg).map((r) => {
    const gapEls = els.filter((e) => e.rel.startsWith(r.folder + '/gaps/') && e.rel.endsWith('.md'));
    const gapGuids = gapEls.map((e) => String(e.meta.guid));
    const testCases = els.filter((e) => e.rel.endsWith('.test.ts'));
    // The Test Cases of a Change are those that name one of its Gaps: not a Test Case of a target (a requirement), not a Test Case of a Block, and none names the Change.
    const ofGap = (g: string) => testCases.filter((t) => list(t.meta.verifies).includes(g));
    const covered = gapGuids.length > 0 && gapGuids.every((g) => ofGap(g).length > 0);
    const cases = [...new Set(gapGuids.flatMap((g) => ofGap(g).map((t) => String(t.meta.guid))))];
    return { id: r.id, guid: r.guid, folder: r.folder, release: r.release, gaps: gapGuids, cases, delivered: derive(cases, covered, observed) };
  });
}

/** The Changes whose delivery is not GREEN: RED and UNKNOWN both keep a Change open. */
export function openChanges(pkg = target, report?: string): ChangeFact[] {
  return changes(pkg, report).filter((c) => c.delivered !== 'GREEN');
}
