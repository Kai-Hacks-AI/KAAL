import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Target Cases reach CONTROLS only through the built, packaged command.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
const command = join(pkg, 'dist', 'skills', 'kaal-controls', 'scripts', 'kaal-controls.js');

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
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', cwd: options.cwd, env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result };
}

export function shipped(): string[] {
  const dir = join(pkg, 'dist', 'skills', 'kaal-controls');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(js|mjs)$/.test(f))
    .map((f) => readFileSync(join(dir, f), 'utf8'));
}
