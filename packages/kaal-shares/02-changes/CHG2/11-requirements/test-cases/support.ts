import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

// Cases reach SHARES only through its built output: the `exports` entry and the `kaal-shares` bin that package.json declares.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
function entry(rel: unknown): string | undefined {
  return typeof rel === 'string' ? join(pkg, rel) : undefined;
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
/** The built Skill folder, beside the built command: `<dist>/skills/kaal-shares`. Undefined when nothing is built. */
export function skillDir(): string | undefined {
  const command = binPath();
  return command && existsSync(command) ? join(command, '..', 'skills', 'kaal-shares') : undefined;
}
export function run(args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null as number | null, stdout: '' };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env });
  return { status: r.status, stdout: r.stdout ?? '' };
}
