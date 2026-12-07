// The concept of a Defect: record, ids, known-red list, declared elements and a read-only listing.
// DETECTS executes no Case, judges nothing and runs no Git, GitHub or OS operation.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Defect = { id: string; guid: string; side: 'content' | 'machinery'; declares: string[] };
export type KnownRed = { defect: string; cases: string[] };

const ID = /^BUG[1-9][0-9]*$/;
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORBIDDEN_KEYS = ['status', 'owner', 'solution', 'verifiedBy'];

// One explicit repository-relative path, optionally `path#element`. No wildcard, no absolute path, no escape.
function validEntry(entry: string): boolean {
  if (!entry || /[*?\\\u0000-\u001f]/.test(entry)) return false;
  const [path, ...rest] = entry.split('#');
  if (!path || rest.length > 1 || (rest.length === 1 && !rest[0])) return false;
  if (path.startsWith('/') || /^[a-zA-Z]:/.test(path)) return false;
  return !path.split('/').some((part) => part === '' || part === '.' || part === '..');
}

export function readDefect(text: string): Defect | undefined {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!m) return undefined;
  const fields: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/.exec(line);
    if (!kv) return undefined;
    fields[kv[1]] = kv[2].trim();
  }
  if (FORBIDDEN_KEYS.some((k) => k in fields)) return undefined;
  const { id, guid, side, declares } = fields;
  if (!id || !ID.test(id) || !guid || !GUID.test(guid)) return undefined;
  if (side !== 'content' && side !== 'machinery') return undefined;
  const list = /^\[(.*)\]$/.exec(declares ?? '');
  if (!list) return undefined;
  const entries = list[1].split(',').map((e) => e.trim());
  if (entries.length === 0 || !entries.every(validEntry)) return undefined;
  return { id, guid, side, declares: entries };
}

export function readKnownRed(text: string): KnownRed | undefined {
  let value: any;
  try { value = JSON.parse(text); } catch { return undefined; }
  if (!value || typeof value !== 'object' || typeof value.defect !== 'string' || !GUID.test(value.defect)) return undefined;
  if (!Array.isArray(value.cases) || !value.cases.every((c: unknown) => typeof c === 'string' && GUID.test(c))) return undefined;
  return { defect: value.defect, cases: [...value.cases] };
}

// The lowest BUG<n> above every given id; ids of another shape are ignored.
export function nextId(ids: readonly string[]): string {
  let max = 0;
  for (const id of ids) if (ID.test(id)) max = Math.max(max, Number(id.slice(3)));
  return `BUG${max + 1}`;
}

export type Listed = { id: string; guid: string; side: string; declares: string[]; knownRed: string[] };
export type Unreadable = { id: string; reason: string };

// Reads every BUG<n> folder under a 15-defects folder. A Defect that cannot be read is named, never skipped.
export function listDefects(folder: string): { defects: Listed[]; unreadable: Unreadable[] } {
  const names = readdirSync(folder, { withFileTypes: true }).filter((e) => e.isDirectory() && ID.test(e.name)).map((e) => e.name);
  names.sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)));
  const defects: Listed[] = [];
  const unreadable: Unreadable[] = [];
  for (const name of names) {
    const dir = join(folder, name);
    let defect: Defect | undefined;
    let red: KnownRed | undefined;
    try {
      const file = readdirSync(dir).filter((f) => f.startsWith(`${name}-`) && f.endsWith('.md')).sort()[0];
      defect = file ? readDefect(readFileSync(join(dir, file), 'utf8')) : undefined;
    } catch { defect = undefined; }
    if (!defect || defect.id !== name) { unreadable.push({ id: name, reason: 'the record is missing or not conforming' }); continue; }
    try { red = readKnownRed(readFileSync(join(dir, 'known-red.json'), 'utf8')); } catch { red = undefined; }
    if (!red || red.defect !== defect.guid) { unreadable.push({ id: name, reason: 'the known-red list is missing or not conforming' }); continue; }
    defects.push({ id: defect.id, guid: defect.guid, side: defect.side, declares: defect.declares, knownRed: red.cases });
  }
  return { defects, unreadable };
}
