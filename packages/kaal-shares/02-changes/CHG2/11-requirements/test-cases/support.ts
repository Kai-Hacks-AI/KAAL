import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

// Cases reach SHARES only through its built output: the `exports` entry and the `kaal-shares` bin that package.json declares.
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
/** The built Skill folder: `skills/kaal-shares` of the built root. The command and the library live inside it (REQ12). Undefined when nothing is built. */
export function skillDir(): string | undefined {
  const dir = join(builtRoot(), 'skills', 'kaal-shares');
  return existsSync(dir) ? dir : undefined;
}
export function run(args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null as number | null, stdout: '' };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env });
  return { status: r.status, stdout: r.stdout ?? '' };
}
