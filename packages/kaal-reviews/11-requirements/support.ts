import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// The package root is one folder up from 11-requirements, where the Cases and this fixture sit beside their requirements.
export const pkg = join(import.meta.dirname, '..');
// The command shape is a placeholder: kaal-reviews validate <definition.json> [--observed <file> --baseline <file>], kaal-reviews run <definition.json> --arms P,A,B | --config <file> --selection <name>.
export const bin = join(pkg, 'dist', 'kaal-reviews.js');

export function work(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-reviews-'));
  for (const [name, text] of Object.entries(files)) { mkdirSync(join(dir, name, '..'), { recursive: true }); writeFileSync(join(dir, name), text); }
  return dir;
}

/** Runs the built command in a folder and returns the parsed JSON it printed (undefined if none). */
export function cli(args: string[], cwd: string, env: Record<string, string> = {}): any {
  if (!existsSync(bin)) return undefined;
  const e = { ...process.env, ...env } as Record<string, string | undefined>;
  delete e.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', env: e, cwd });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}
/**
 * Whether a result conforms to the SHARES contract, asked of SHARES itself (`kaal-shares check <result.json>`), never restated here.
 * undefined = UNKNOWN: SHARES is not installed, so the caller skips. The bin path is a placeholder until the SHARES DO fixes it (amendment #4006).
 */
export function conformsToShares(result: unknown, cwd: string): boolean | undefined {
  const sharesBin = join(pkg, 'node_modules', '@kaihacksai', 'kaal-shares', 'dist', 'kaal-shares.js');
  if (!existsSync(sharesBin)) return undefined;
  const file = join(cwd, 'result.json');
  writeFileSync(file, JSON.stringify(result));
  const e = { ...process.env } as Record<string, string | undefined>;
  delete e.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [sharesBin, 'check', file], { encoding: 'utf8', env: e, cwd }).status === 0;
}
export { readFileSync };
