import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Cases reach the built package only through its manifest. The built root is the tarball root: the package folder when installed,
// its `dist` where Pick prepared the pack.
export const pkg = join(import.meta.dirname, '..', '..', '..', '..');
export function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
export function binRel(): string | undefined {
  const bin = manifest().bin;
  const rel = typeof bin === 'string' ? bin : bin?.['kaal-guards'];
  return typeof rel === 'string' ? rel : undefined;
}
export function libRel(): string | undefined {
  const e = manifest().exports;
  const rel = typeof e === 'string' ? e : e?.['.']?.default ?? e?.['.'];
  return typeof rel === 'string' ? rel : undefined;
}
/** The built root: the first candidate that holds the command the manifest names. */
export function builtRoot(): string | undefined {
  const rel = binRel();
  return rel ? [pkg, join(pkg, 'dist')].find((r) => existsSync(join(r, rel))) : undefined;
}
export function run(root: string, args: string[], cwd?: string) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), ...args], { encoding: 'utf8', env, cwd });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result, stdout: r.stdout ?? '' };
}
export async function library(root: string): Promise<any> {
  const rel = libRel();
  const path = rel && join(root, rel);
  return path && existsSync(path) ? import(pathToFileURL(path).href) : undefined;
}
/** A copy of the Skill folder, the manifest and the bundled SHARES dependency alone: nothing else of the built package. */
export function skillOnly(root: string): string {
  const out = mkdtempSync(join(tmpdir(), 'kaal-guards-skill-'));
  cpSync(join(root, 'package.json'), join(out, 'package.json'));
  cpSync(join(root, 'skills'), join(out, 'skills'), { recursive: true });
  const shares = ['@kaihacksai', 'kaal-shares'];
  const from = [root, pkg].map((r) => join(r, 'node_modules', ...shares)).find((d) => existsSync(d));
  if (from) cpSync(from, join(out, 'node_modules', ...shares), { recursive: true });
  return out;
}
export function topLevel(root: string): string[] {
  return readdirSync(root);
}
export function declaration(): string {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-guards-decl-'));
  const file = join(dir, 'guards.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ points: [{ id: 'P1', subject: 'admission', at: 'into hotfixing', active: true, checks: [{ id: 'c', kind: 'custom', ref: 'run-c' }] }] }));
  return dir;
}
