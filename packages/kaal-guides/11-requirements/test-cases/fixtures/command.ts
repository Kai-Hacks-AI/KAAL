// Drives the public `kaal-guides` command for requirement and change Cases. Permanent evidence: it stays when a Change closes.
// Conformance is judged by SHARES (`kaal-shares check`), never re-implemented here.
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, accessSync, constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { builtCommand } from './built.ts';


export function run(args: string[], env: Record<string, string> = {}): SpawnSyncReturns<string> {
  const e: NodeJS.ProcessEnv = { ...process.env, ...env };
  delete e.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [builtCommand(), ...args], { encoding: 'utf8', env: e });
}

export function skillDir(kind: 'valid' | 'invalid' | 'missing'): string {
  const root = mkdtempSync(join(tmpdir(), 'guides-'));
  if (kind === 'missing') return join(root, 'absent');
  const dir = join(root, 'demo');
  mkdirSync(dir);
  const head = kind === 'valid' ? 'name: demo\ndescription: A demo skill.' : 'name: Wrong Name';
  writeFileSync(join(dir, 'SKILL.md'), `---\n${head}\n---\n# Demo\n`);
  return dir;
}

export type Result = { execution?: string; outcome?: string; diagnostics?: { code: string; message: string }[] };
export function lastResult(stdout: string): Result | undefined {
  const line = stdout.trimEnd().split('\n').at(-1) ?? '';
  try { return JSON.parse(line); } catch { return undefined; }
}

// The authoritative checker: KAAL_SHARES_BIN, else the bundled SHARES of this package, else `kaal-shares` on PATH. undefined when unavailable (the Case is then UNKNOWN).
export function checker(): string | undefined {
  const bundled = new URL('../../../node_modules/.bin/kaal-shares', import.meta.url).pathname;
  const candidates = [process.env.KAAL_SHARES_BIN, bundled, ...(process.env.PATH ?? '').split(':').map((d) => d && join(d, 'kaal-shares'))];
  for (const c of candidates) {
    if (!c) continue;
    try { accessSync(c, constants.X_OK); return c; } catch { /* next */ }
  }
  return undefined;
}

// Asks SHARES whether a command run conforms: its last stdout line against the exit code it returned.
// Expand-and-contract (CHG10): ask `verify result --exit <code>` with that line on standard input first; a verdict (an
// outcome) from it is final, even a FAIL. Only when it gives none (an unknown command is an ERROR execution) is the older
// `check <file> --exit <code>` asked. CHG6 removes the fallback once SHARES no longer has `check`.
export function conformance(r: { stdout: string; status: number | null }): { status: number | null; result: Result | undefined } | undefined {
  const bin = checker();
  if (!bin) return undefined;
  const exit = String(r.status);
  const line = r.stdout.trimEnd().split('\n').at(-1) ?? '';
  const verify = spawnSync(bin, ['verify', 'result', '--exit', exit], { encoding: 'utf8', input: line });
  const verdict = lastResult(verify.stdout);
  if (verdict?.outcome) return { status: verify.status, result: verdict };
  const dir = mkdtempSync(join(tmpdir(), 'guides-result-'));
  const file = join(dir, 'result.json');
  writeFileSync(file, r.stdout);
  const check = spawnSync(bin, ['check', file, '--exit', exit], { encoding: 'utf8' });
  return { status: check.status, result: lastResult(check.stdout) };
}

