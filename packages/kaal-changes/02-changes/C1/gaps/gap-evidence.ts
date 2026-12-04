// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// A gap is open while a target Case for its targets is RED, while a target has no Case. Declares and reads only,
// and runs the target Cases with node:test. Imports nothing outside node:*.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const solution = ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations', '15-defects'];
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

/** Violations that keep the gap open; none means the delta is closed. */
export function openGap(gapFile: string): string[] {
  const targets = list(field(head(gapFile), 'targets'));
  const targetCases = solution.flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts'));
  const out: string[] = targets.length ? [] : [`${gapFile}: the gap declares no targets`];
  for (const t of targets) {
    const mine = targetCases.filter((c) => list(field(head(c), 'verifies')).includes(t));
    if (mine.length === 0) out.push(`target ${t} has no target Case`);
    for (const c of mine) if (spawnSync(process.execPath, ['--test', c], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } }).status !== 0) out.push(`target Case ${c} is RED`);
  }
  return out;
}
