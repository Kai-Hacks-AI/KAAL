// The documented reader of the Change record (REQ14, REQ15): one { id, guid, folder, release } per Change folder of `02-changes`.
// `release` is the opaque value of `change.md` as written, or null: it is never validated, resolved or interpreted, and no release
// capability is imported. A legacy Change with no `change.md` is read from its `plan.md` (id and guid only). Files only: never Git,
// GitHub or a Case.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { target } from './conformance.ts';

export interface ChangeRecord { id: string; guid: string; folder: string; release: string | null; kind: string }

function front(path: string): Record<string, string> {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(path, 'utf8'));
  const out: Record<string, string> = {};
  for (const line of (m?.[1] ?? '').split(/\r?\n/)) {
    const kv = /^([\w-]+):\s*(.*)$/.exec(line.trim());
    if (kv) out[kv[1]!] = kv[2]!.trim();
  }
  return out;
}

/** The records of a package (default: the package named by KAAL_CHANGES_TARGET), sorted by id. */
export function records(pkg = target): ChangeRecord[] {
  const root = join(pkg, '02-changes');
  if (!existsSync(root)) return [];
  const out: ChangeRecord[] = [];
  for (const folder of readdirSync(root)) {
    const dir = join(root, folder);
    if (!statSync(dir).isDirectory()) continue;
    const record = join(dir, 'change.md');
    const source = existsSync(record) ? record : join(dir, 'plan.md');
    if (!existsSync(source)) continue;
    const meta = front(source);
    out.push({ id: meta.id ?? '', guid: meta.guid ?? '', folder: `02-changes/${folder}`, release: source === record && meta.release ? meta.release : null, kind: meta.kind || 'change' });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
}
