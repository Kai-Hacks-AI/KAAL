import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Target Cases reach ENGINEERS only through its public interface: the `kaal-engineers` bin that package.json declares.
const pkg = join(import.meta.dirname, '..');
export function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
export function binPath(): string | undefined {
  const bin = manifest().bin;
  const rel = typeof bin === 'string' ? bin : bin?.['kaal-engineers'];
  return typeof rel === 'string' ? join(pkg, rel) : undefined;
}
export function tmp(): string { return mkdtempSync(join(tmpdir(), 'kaal-engineers-')); }
export function file(name: string, text: string): string {
  const path = join(tmp(), name);
  writeFileSync(path, text);
  return path;
}
export function run(args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null as number | null, stdout: '', result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, stdout: r.stdout ?? '', result };
}

// Fixture workflows. `good` follows the standard; each `bad` breaks exactly one rule.
const head = 'name: KAAL demo\non: [pull_request]\njobs:\n';
const identify = '  identify:\n    name: identify demo\n    runs-on: ubuntu-latest\n    outputs:\n      decision: ${{ steps.d.outputs.decision }}\n    steps:\n      - id: d\n        run: echo decision={} >> "$GITHUB_OUTPUT"\n';
const prepare = '  prepare:\n    name: prepare demo\n    needs: identify\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo pack\n';
const verify = (name: string, needs: string, out = true) => `  verify:\n    name: ${name}\n    needs: ${needs}\n    runs-on: ubuntu-latest\n${out ? '    outputs:\n      result: ${{ steps.r.outputs.result }}\n' : ''}    steps:\n      - id: r\n        run: echo result={} >> "$GITHUB_OUTPUT"\n`;
export const workflows = {
  good: head + identify + prepare + verify('verify demo', 'prepare'),
  matrixName: head + identify + prepare + verify('verify demo (${{ matrix.host }})', 'prepare'),
  noDecision: head + identify.replace('    outputs:\n      decision: ${{ steps.d.outputs.decision }}\n', '') + prepare + verify('verify demo', 'prepare'),
  noPrepareWait: head + identify + prepare + verify('verify demo', 'identify'),
  plannedNoResult: head + identify + prepare + verify('verify demo', 'prepare') + verify('planned demo changes', 'prepare', false).replace('  verify:', '  planned:'),
  noResult: head + identify + prepare + verify('verify demo', 'prepare', false),
};
export const tap = (o: Partial<Record<string, number>> = {}) => {
  const c = { tests: 5, suites: 0, pass: 5, fail: 0, cancelled: 0, skipped: 0, todo: 0, ...o };
  return Object.entries(c).map(([k, v]) => `# ${k} ${v}`).join('\n') + '\n';
};
