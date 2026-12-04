// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// A gap is open while a target Case for its targets is RED or a target has no Case. Reads files and runs the target Cases with node:test.
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const folders = ['10-intent', '11-requirements', '12-architecture'].map((d) => join(pkg, d, 'test-cases'));
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

/** Violations that keep the gap open; none means the delta is closed. */
export function openGap(gapFile: string): string[] {
  const targets = list(field(head(gapFile), 'targets'));
  const targetCases = folders.flatMap((d) => { try { return readdirSync(d).filter((n) => n.endsWith('.test.ts')).map((n) => join(d, n)); } catch { return []; } });
  const out: string[] = targets.length ? [] : [`${gapFile}: the gap declares no targets`];
  for (const t of targets) {
    const mine = targetCases.filter((c) => list(field(head(c), 'verifies')).includes(t));
    if (mine.length === 0) out.push(`target ${t} has no target Case`);
    for (const c of mine) {
      const env = { ...process.env } as Record<string, string | undefined>; delete env.NODE_TEST_CONTEXT;
      if (spawnSync(process.execPath, ['--test', c], { encoding: 'utf8', env }).status !== 0) out.push(`target Case ${c} is RED`);
    }
  }
  return out;
}
