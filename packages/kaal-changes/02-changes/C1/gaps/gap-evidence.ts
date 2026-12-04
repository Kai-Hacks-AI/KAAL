// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// A gap is open while a target Case for its targets is RED, while a target has no Case. Declares and reads only,
// and runs the target Cases with node:test. Imports nothing outside node:*.
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const cases = join(pkg, '11-requirements', 'test-cases');
const list = (v: string | undefined) => (v ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
const head = (f: string) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
const field = (h: string, k: string) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];

/** Violations that keep the gap open; none means the delta is closed. */
export function openGap(gapFile: string): string[] {
  const targets = list(field(head(gapFile), 'targets'));
  const targetCases = readdirSync(cases).filter((n) => n.endsWith('.test.ts')).map((n) => join(cases, n));
  const out: string[] = targets.length ? [] : [`${gapFile}: the gap declares no targets`];
  for (const t of targets) {
    const mine = targetCases.filter((c) => list(field(head(c), 'verifies')).includes(t));
    if (mine.length === 0) out.push(`target ${t} has no target Case`);
    for (const c of mine) if (spawnSync(process.execPath, ['--test', c], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } }).status !== 0) out.push(`target Case ${c} is RED`);
  }
  return out;
}
