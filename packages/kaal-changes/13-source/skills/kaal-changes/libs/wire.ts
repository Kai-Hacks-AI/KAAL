// The verifier of the standard change `wire` (REQ23, REQ24): it reads two checked-out trees and nothing else.
// It runs no Git, GitHub or Test Case and knows no branch. Imports only node:*.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, readlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';

export interface Entry { kind: 'file' | 'link'; digest: string; exec: boolean }
export type Tree = Map<string, Entry>;
export interface WireVerdict { outcome: 'PASS' | 'FAIL' | 'UNKNOWN'; copies: { path: string; source: string }[]; unwired: string[]; failed: string[]; unknown: string[] }

/** Reads a tree without following links; the `.git` of the root is not content. A path that cannot be read throws. */
export function readTree(root: string): Tree {
  const out: Tree = new Map();
  const visit = (rel: string): void => {
    for (const name of readdirSync(join(root, rel)).sort()) {
      const r = rel ? `${rel}/${name}` : name;
      if (r === '.git') continue;
      const st = lstatSync(join(root, r));
      if (st.isSymbolicLink()) out.set(r, { kind: 'link', digest: createHash('sha256').update(readlinkSync(join(root, r))).digest('hex'), exec: false });
      else if (st.isDirectory()) visit(r);
      else out.set(r, { kind: 'file', digest: createHash('sha256').update(readFileSync(join(root, r))).digest('hex'), exec: (st.mode & 0o111) !== 0 });
    }
  };
  visit('');
  return out;
}

/** The tokens of a changes.conf (REQ24): commas or newlines, `#` starts a comment. */
export const tokens = (text: string): string[] => text.split('\n').flatMap((l) => l.replace(/#.*/, '').split(',')).map((t) => t.trim()).filter(Boolean);

/** The tokens of the nearest changes.conf above a path, read from the tree `dir` (the base). */
function nearest(dir: string, base: Tree, rel: string): string[] {
  for (let d = dirname(rel); ; d = dirname(d)) {
    const conf = (d === '.' ? '' : d + '/') + '.kaal/config/changes.conf';
    if (base.get(conf)?.kind === 'file') return tokens(readFileSync(join(dir, conf), 'utf8'));
    if (d === '.') return [];
  }
}

/** Judges the delivery of a WIRE: `head` against `base`, the files of the base governing. May throw when a changes.conf cannot be read. */
export function verifyWire(baseDir: string, headDir: string): WireVerdict {
  const base = readTree(baseDir); const head = readTree(headDir);
  const same = (a: Entry | undefined, b: Entry | undefined) => !!a && !!b && a.kind === b.kind && a.digest === b.digest && a.exec === b.exec;
  const changed = [...new Set([...base.keys(), ...head.keys()])].sort().filter((p) => !same(base.get(p), head.get(p)));
  const sources = new Map<string, string>();
  for (const [p, e] of [...base].sort(([a], [b]) => (a < b ? -1 : 1))) if (e.kind === 'file') { const k = `${e.digest}:${e.exec}`; if (!sources.has(k)) sources.set(k, p); }
  const v: WireVerdict = { outcome: 'PASS', copies: [], unwired: [], failed: [], unknown: [] };
  for (const p of changed) {
    const h = head.get(p); const b = base.get(p);
    if (!nearest(baseDir, base, p).includes('standard:wire')) { v.failed.push(p); continue; }
    if (h?.kind === 'link' || b?.kind === 'link' || p.split('/').pop() === '.git') { v.unknown.push(p); continue; }
    if (!h) { v.unwired.push(p); continue; }
    const source = sources.get(`${h.digest}:${h.exec}`);
    if (source) v.copies.push({ path: p, source }); else v.failed.push(p);
  }
  v.outcome = v.failed.length > 0 ? 'FAIL' : v.unknown.length > 0 ? 'UNKNOWN' : 'PASS';
  return v;
}
