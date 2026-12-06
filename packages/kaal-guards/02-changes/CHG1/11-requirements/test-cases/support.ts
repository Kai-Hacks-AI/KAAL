import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const here = import.meta.dirname;
// The package root is four folders up from <folder>/test-cases inside 02-changes/CHG1.
export const pkg = join(here, '..', '..', '..', '..');

export function bin(): string | undefined {
  const manifest = join(pkg, 'package.json');
  if (!existsSync(manifest)) return undefined;
  const entry = Object.values(JSON.parse(readFileSync(manifest, 'utf8')).bin ?? {})[0] as string | undefined;
  return entry ? join(pkg, entry) : undefined;
}

// Placeholder shape, fixed by the DO inside the behavior the requirements state:
// guards.json = { "points": [ { "id", "subject", "at", "active": true|false,
//                 "checks": [ { "id", "kind": "tests" | "controls" | "custom", "ref" } ], "wiring": [ "<path>" ], "activation": [ "<path>" ], "demonstration": [ "<path>" ] } ] }
// Every command prints one SHARES result as the last stdout line; its facts are in result.detail.
export type Point = { id: string; subject: string; at: string; active?: boolean; checks?: { id: string; kind: string; ref: string }[]; wiring?: string[]; activation?: string[]; demonstration?: string[] };
export const point = (id: string, subject: string, at: string, checks: string[] = [], extra: Partial<Point> = {}): Point =>
  ({ id, subject, at, active: true, checks: checks.map((c) => ({ id: c, kind: 'custom', ref: `run-${c}` })), ...extra });
export const declare = (...points: Point[]) => JSON.stringify({ points });

export function workspace(files: Record<string, string>, root?: string): string {
  const dir = root ?? mkdtempSync(join(tmpdir(), 'kaal-guards-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

export function guards(args: string[], cwd?: string): { status: number | null; result: any; detail: any; stdout: string } {
  const entry = bin();
  if (!entry || !existsSync(entry)) return { status: null, result: undefined, detail: undefined, stdout: '' };
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8', env, cwd });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = undefined; }
  return { status: r.status, result, detail: result?.detail, stdout: r.stdout ?? '' };
}

// The SHARES contract is consumed, never copied: every word and exit code comes from its library.
export async function codes() {
  const shares: any = await import('@kaihacksai/kaal-shares');
  const det = (code: number) => shares.outcomeOfExit(code, 'deterministic');
  const word = { PASS: det(0), FAIL: det(1), UNKNOWN: det(2) };
  const exit = (outcome: string) => shares.exitCodeOf(shares.createResult({ tool: 't', kind: 'deterministic', execution: shares.outcomeOfExit(0, 'judgement'), outcome, evidence: { valid: true, complete: true } }));
  return { PASS: exit(word.PASS), FAIL: exit(word.FAIL), UNKNOWN: exit(word.UNKNOWN), word };
}
