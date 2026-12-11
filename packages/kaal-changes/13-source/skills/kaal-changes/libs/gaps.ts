// The Gaps of a package (REQ20): found by the `kind: gap` of their frontmatter wherever the package keeps them, and, for a Gap that predates the
// kind, by its place (`02-changes/<Change>/gaps/`). `change` is the id of the Change whose folder holds the Gap, or null when no Change holds it.
// Files only: never Git, GitHub or a Case.
import { relative } from 'node:path';
import { read, target, walk } from './conformance.ts';
import { records } from './record.ts';

export interface GapFact { id: string; guid: string; kind: string; change: string | null; folder: string; targets: string[] }

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? [v] : []);

/** Every Gap of a package (default: KAAL_CHANGES_TARGET), sorted by id. */
export function gaps(pkg = target): GapFact[] {
  const owner = new Map(records(pkg).map((r) => [r.folder, r.id]));
  const out: GapFact[] = [];
  for (const path of walk(pkg)) {
    const rel = relative(pkg, path).split('\\').join('/');
    if (!rel.endsWith('.md') || /(^|\/)README\.md$/.test(rel)) continue;
    const e = read(path, rel);
    const inGaps = rel.startsWith('02-changes/') && rel.split('/')[2] === 'gaps';
    if (e.meta.kind !== 'gap' && !(inGaps && e.meta.kind === undefined)) continue;
    const folder = rel.startsWith('02-changes/') ? rel.split('/').slice(0, 2).join('/') : '';
    out.push({ id: String(e.meta.id ?? ''), guid: String(e.meta.guid ?? ''), kind: 'gap', change: owner.get(folder) ?? null, folder: rel.split('/').slice(0, -1).join('/'), targets: list(e.meta.targets) });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
}
