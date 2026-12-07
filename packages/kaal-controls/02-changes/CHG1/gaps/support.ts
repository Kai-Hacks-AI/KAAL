import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// A gap Case verifies the delta on its own fixture. It never runs a target Case.
const pkg = join(import.meta.dirname, '..', '..', '..');

export function binDir(): string | undefined {
  try {
    const bin = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin;
    const rel = typeof bin === 'string' ? bin : bin?.['kaal-controls'];
    const path = rel ? join(pkg, rel) : undefined;
    return path && existsSync(path) ? dirname(path) : undefined;
  } catch { return undefined; }
}

function binFile(): string | undefined {
  try {
    const bin = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin;
    const rel = typeof bin === 'string' ? bin : bin?.['kaal-controls'];
    const path = rel ? join(pkg, rel) : undefined;
    return path && existsSync(path) ? path : undefined;
  } catch { return undefined; }
}

function spawn(args: string[], env: NodeJS.ProcessEnv = {}) {
  const file = binFile();
  if (!file) return { status: null as number | null, stdout: '' };
  const clean = { ...process.env, ...env };
  delete clean.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [file, ...args], { encoding: 'utf8', env: clean });
  return { status: r.status, stdout: r.stdout ?? '' };
}

export function check(required: string[], report: object, env: NodeJS.ProcessEnv = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-controls-gap-'));
  const rule = join(dir, 'rule.json');
  const evidence = join(dir, 'report.json');
  writeFileSync(rule, JSON.stringify({ schema: 'kaal-tests/observer@1', require: required }));
  writeFileSync(evidence, JSON.stringify({ schema: 'kaal-tests/observer@1', ...report }));
  const r = spawn(['detect', 'required', rule, evidence], env);
  let last: any = {};
  try { last = JSON.parse(r.stdout.trim().split('\n').pop() ?? ''); } catch { /* no result */ }
  return { status: r.status, last, result: last };
}

export function help() { return spawn(['help']); }

export function sources(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(js|mjs)$/.test(f))
    .map((f) => readFileSync(join(dir, f), 'utf8'));
}

// The exit-code mapping is SHARES's: Cases ask its library, never a literal. A missing library is an assertion failure (RED), not a load error.
export async function exitCodeOf(result: object): Promise<number> {
  let shares: any;
  try { shares = await import('@kaihacksai/kaal-shares'); } catch { /* reported below */ }
  assert.equal(typeof shares?.exitCodeOf, 'function', 'the SHARES library is installed and exports exitCodeOf');
  return shares.exitCodeOf(result);
}
