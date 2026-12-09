import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Target Cases reach SHARES only through its public interface: the `exports` entry and the `kaal-shares` bin that package.json declares.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
// The built root is the tarball root: the package folder when installed, its `dist` where Pick prepared the pack.
export function builtRoot(): string {
  const bin = manifest().bin;
  const rel = typeof bin === 'string' ? bin : bin?.['kaal-shares'];
  return [pkg, join(pkg, 'dist')].find((r) => typeof rel === 'string' && existsSync(join(r, rel))) ?? pkg;
}
function entry(rel: unknown): string | undefined {
  return typeof rel === 'string' ? join(builtRoot(), rel) : undefined;
}
export function binPath(): string | undefined {
  const bin = manifest().bin;
  return entry(typeof bin === 'string' ? bin : bin?.['kaal-shares']);
}
export async function library(): Promise<any> {
  const e = manifest().exports;
  const path = entry(typeof e === 'string' ? e : e?.['.']?.default ?? e?.['.']);
  if (!path || !existsSync(path)) return undefined;
  return import(pathToFileURL(path).href);
}

let box: string | undefined;
export function tmp(): string {
  box ??= mkdtempSync(join(tmpdir(), 'kaal-shares-'));
  return mkdtempSync(join(box, 'd-'));
}
export function file(text: string): string {
  const path = join(tmp(), 'input.json');
  writeFileSync(path, text);
  return path;
}

export function run(args: string[], input?: string) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null, result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env, ...(input === undefined ? {} : { input }) });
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
