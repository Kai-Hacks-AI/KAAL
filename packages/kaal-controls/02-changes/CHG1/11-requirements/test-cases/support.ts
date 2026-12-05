import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Target Cases reach CONTROLS only through its public interface: the `kaal-controls` bin that package.json declares.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function binPath(): string | undefined {
  try {
    const bin = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin;
    const rel = typeof bin === 'string' ? bin : bin?.['kaal-controls'];
    return rel ? join(pkg, rel) : undefined;
  } catch { return undefined; }
}

let box: string | undefined;
export function tmp(): string {
  box ??= mkdtempSync(join(tmpdir(), 'kaal-controls-'));
  return mkdtempSync(join(box, 'd-'));
}

export function file(text: string): string {
  const path = join(tmp(), 'input.json');
  writeFileSync(path, text);
  return path;
}

export function rule(guids: string[]): string {
  return file(JSON.stringify({ schema: 'kaal-tests/observer@1', require: guids }));
}

export function report(body: object): string {
  return file(JSON.stringify({ schema: 'kaal-tests/observer@1', ...body }));
}

export function run(args: string[], options: { cwd?: string; env?: NodeJS.ProcessEnv } = {}) {
  const env = { ...process.env, ...options.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null, result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', cwd: options.cwd, env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result };
}

export function shipped(): string[] {
  const command = binPath();
  if (!command || !existsSync(command)) return [];
  const dir = join(command, '..');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(js|mjs)$/.test(f))
    .map((f) => readFileSync(join(dir, f), 'utf8'));
}

export function spawnHelp() {
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null, stdout: '' };
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [command, 'help'], { encoding: 'utf8', env });
  return { status: r.status, stdout: r.stdout ?? '' };
}

// The exit-code mapping is SHARES's: Cases ask its library, never a literal. A missing library is an assertion failure (RED), not a load error.
export async function exitCodeOf(result: object): Promise<number> {
  let shares: any;
  try { shares = await import('@kaihacksai/kaal-shares'); } catch { /* reported below */ }
  assert.equal(typeof shares?.exitCodeOf, 'function', 'the SHARES library is installed and exports exitCodeOf');
  return shares.exitCodeOf(result);
}
