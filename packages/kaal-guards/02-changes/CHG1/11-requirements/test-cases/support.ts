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
  return join(pkg, Object.values(JSON.parse(readFileSync(manifest, 'utf8')).bin ?? {})[0] as string);
}

// Placeholder shape, fixed by the DO inside the behavior the requirements state:
// guards.json = { "safeguards": [ { "subject", "name", "command", "kind": "deterministic" | "judgement" } ] };
// result.detail = { subject, subjects: [ subject ],
//            safeguards: [ { folder, name, command, ran, exitCode, stdout, stderr, output? } ],
//            skipped: [ folder ], unknown?: reason }
// GUARDS prints one `kaal-shares/result@1` as the last stdout line and exits with the SHARES exit code for it.
// Its own report travels in `detail`. Cases take every code from SHARES; none is defined here.
export function declare(name: string, command: string, subject = 'promotion', kind: string | undefined = 'deterministic') {
  return JSON.stringify({ safeguards: [{ subject, name, command, ...(kind ? { kind } : {}) }] });
}

export function run(files: Record<string, string>, subject = 'promotion', env: Record<string, string> = {}, root?: string): { status: number | null; result: any; report: any; dir: string } {
  const dir = root ?? mkdtempSync(join(tmpdir(), 'kaal-guards-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  const entry = bin();
  if (!entry || !existsSync(entry)) return { status: null, result: undefined, report: undefined, dir };
  const full = { ...process.env, ...env };
  delete full.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, 'protect', subject, dir], { encoding: 'utf8', env: full });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = undefined; }
  return { status: r.status, result, report: result?.detail, dir };
}

export const exit = (code: number) => `node -e "process.exit(${code})"`;

// The SHARES contract is consumed, never copied: every word and exit code comes from its library.
export async function codes() {
  const shares: any = await import('@kaihacksai/kaal-shares');
  const det = (code: number) => shares.outcomeOfExit(code, 'deterministic');
  const word = { PASS: det(0), FAIL: det(1), UNKNOWN: det(2), ERROR: det(3 + 1000), COMPLETED: shares.outcomeOfExit(0, 'judgement') };
  const exit = (outcome: string) => shares.exitCodeOf(shares.createResult({ tool: 't', kind: 'deterministic', execution: word.COMPLETED, outcome, evidence: { valid: true, complete: true } }));
  const error = shares.exitCodeOf(shares.createResult({ tool: 't', kind: 'deterministic', execution: word.ERROR }));
  return { PASS: exit(word.PASS), FAIL: exit(word.FAIL), UNKNOWN: exit(word.UNKNOWN), ERROR: error, word };
}
