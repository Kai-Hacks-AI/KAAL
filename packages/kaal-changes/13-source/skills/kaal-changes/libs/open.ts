// The documented public listing of the Changes of a package (REQ9) and its filter of the open ones. Delivery is derived, never declared:
// it comes from the Observer report (`kaal-tests/observer@1`) the consumer passes in, and the listing reads files only, never Git,
// GitHub or a Test Case, and imports no TESTS code. `id`, `guid` and `release` come from the record reader (a legacy Change from its plan).
import { existsSync, readFileSync } from 'node:fs';
import { elements, target, type Element } from './conformance.ts';
import { records } from './record.ts';

export type Delivered = 'GREEN' | 'RED' | 'UNKNOWN';
export interface ChangeFact { id: string; guid: string; folder: string; release: string | null; gaps: string[]; blocks: string[]; cases: string[]; delivered: Delivered }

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

/** GREEN needs every gap and block covered by a verifying Test Case, and the verifying Test Cases all GREEN with valid, complete and successful evidence. RED is an observed failure. All else, an uncovered gap or block included, is UNKNOWN. */
function derive(cases: string[], covered: boolean, report: Report | undefined): Delivered {
  if (!report || cases.length === 0) return 'UNKNOWN';
  const observed = (g: string) => (report.execution[g] === 'succeeded' ? report.cases[g] : undefined);
  if (cases.some((g) => observed(g) === 'RED')) return 'RED';
  return covered && report.complete && cases.every((g) => observed(g) === 'GREEN') ? 'GREEN' : 'UNKNOWN';
}

/** Every Change of a package (default: KAAL_CHANGES_TARGET), sorted by id, with its derived delivery. */
export function changes(pkg = target, report?: string): ChangeFact[] {
  const els: Element[] = elements(pkg);
  const observed = readReport(report);
  return records(pkg).map((r) => {
    const inside = (kind: string) => els.filter((e) => e.rel.startsWith(r.folder + '/' + kind + '/') && e.rel.endsWith('.md'));
    const gapEls = inside('gaps'); const blockEls = inside('blocks');
    const verified = new Set([...gapEls, ...blockEls].map((e) => String(e.meta.guid)));
    for (const g of gapEls) for (const t of list(g.meta.targets)) verified.add(t);
    const verifiesOf = (e: Element) => list(e.meta.verifies);
    const testCases = els.filter((e) => e.rel.endsWith('.test.ts'));
    const coveredBy = (guids: string[]) => testCases.some((t) => verifiesOf(t).some((v) => guids.includes(v)));
    const covered = gapEls.every((g) => coveredBy([String(g.meta.guid), ...list(g.meta.targets)])) && blockEls.every((b) => coveredBy([String(b.meta.guid)]));
    const cases = els.filter((e) => e.rel.endsWith('.test.ts') && list(e.meta.verifies).some((v) => verified.has(v))).map((e) => String(e.meta.guid));
    return { id: r.id, guid: r.guid, folder: r.folder, release: r.release, gaps: gapEls.map((e) => String(e.meta.guid)), blocks: blockEls.map((e) => String(e.meta.guid)), cases, delivered: derive(cases, covered, observed) };
  });
}

/** The Changes whose delivery is not GREEN: RED and UNKNOWN both keep a Change open. */
export function openChanges(pkg = target, report?: string): ChangeFact[] {
  return changes(pkg, report).filter((c) => c.delivered !== 'GREEN');
}
