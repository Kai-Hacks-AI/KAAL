// The verifier of the standard change `sync` (REQ25), the mirror of `wire`: it reads the trees it is given and nothing else.
// It runs no Git, GitHub or Test Case and knows no branch. Imports only node:* and the tree reader beside it.
import { readTree, type Entry } from './wire.ts';

export interface SyncVerdict { outcome: 'PASS' | 'FAIL' | 'UNKNOWN'; mirrored: string[]; failed: string[]; unknown: string[] }

/** Judges a SYNC: `head` against `base`, every changed path having to end up exactly as on `main`. May throw when a tree cannot be read. */
export function verifySync(baseDir: string, headDir: string, mainDir: string, ancestorDir?: string): SyncVerdict {
  const base = readTree(baseDir); const head = readTree(headDir); const main = readTree(mainDir);
  const ancestor = ancestorDir === undefined ? undefined : readTree(ancestorDir);
  const same = (a: Entry | undefined, b: Entry | undefined) => (a === undefined && b === undefined) || (!!a && !!b && a.kind === b.kind && a.digest === b.digest && a.exec === b.exec);
  const v: SyncVerdict = { outcome: 'PASS', mirrored: [], failed: [], unknown: [] };
  for (const p of [...new Set([...base.keys(), ...head.keys()])].sort()) {
    const b = base.get(p); const h = head.get(p); const m = main.get(p);
    if (same(b, h)) continue;
    if (b?.kind === 'link' || h?.kind === 'link' || m?.kind === 'link' || p.split('/').pop() === '.git') { v.unknown.push(p); continue; }
    if (h !== undefined) { (same(h, m) ? v.mirrored : v.failed).push(p); continue; }
    // A removal: main must have no such path, and only the incoming deletion of main is a SYNC, which the common ancestor tells from independent work.
    if (m !== undefined) v.failed.push(p);
    else if (ancestor === undefined) v.unknown.push(p);
    else (ancestor.has(p) ? v.mirrored : v.failed).push(p);
  }
  v.outcome = v.failed.length > 0 ? 'FAIL' : v.unknown.length > 0 ? 'UNKNOWN' : 'PASS';
  return v;
}
