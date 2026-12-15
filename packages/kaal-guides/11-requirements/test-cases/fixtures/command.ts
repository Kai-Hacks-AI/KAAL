// Drives the public `kaal-guides` command for requirement and change Cases. Permanent evidence: it stays when a Change closes.
// Conformance is judged by SHARES (`kaal-shares verify result`), never re-implemented here.
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, accessSync, constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { builtCommand } from './built.ts';


// The consumer's own list of approved licences (REQ21): the fixtures declare MIT and the consumer approves it. `verify skill` gets it unless the Case names its own.
let approvedList: string | undefined;
export function approvedLicences(): string {
  if (!approvedList) { approvedList = join(mkdtempSync(join(tmpdir(), 'guides-approved-')), 'approved.json'); writeFileSync(approvedList, JSON.stringify({ approved: ['MIT'] })); }
  return approvedList;
}

export function run(args: string[], env: Record<string, string> = {}): SpawnSyncReturns<string> {
  const e: NodeJS.ProcessEnv = { ...process.env, ...env };
  delete e.NODE_TEST_CONTEXT;
  const supplied = args[0] === 'verify' && args.length > 1 && args[1] !== 'self' && args[1] !== 'eval' && !(args[1] === 'skill' && args.length === 2) && !args.includes('--approved-licences') ? [...args, '--approved-licences', approvedLicences()] : args;
  return spawnSync(process.execPath, [builtCommand(), ...supplied], { encoding: 'utf8', env: e });
}

export function skillDir(kind: 'valid' | 'invalid' | 'missing'): string {
  const root = mkdtempSync(join(tmpdir(), 'guides-'));
  if (kind === 'missing') return join(root, 'absent');
  const dir = join(root, 'demo');
  mkdirSync(dir);
  const head = kind === 'valid' ? 'name: demo\ndescription: A demo skill.\nlicense: MIT' : 'name: Wrong Name\nlicense: MIT';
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

// Asks SHARES whether a command run conforms: its last stdout line against the exit code it returned, through `verify result --exit <code>` on standard input.
// (CHG10 asked `check <file>` as a fallback while a SHARES without `verify result` was still possible; CHG6 removed it.)
export function conformance(r: { stdout: string; status: number | null }): { status: number | null; result: Result | undefined } | undefined {
  const bin = checker();
  if (!bin) return undefined;
  const line = r.stdout.trimEnd().split('\n').at(-1) ?? '';
  const verify = spawnSync(bin, ['verify', 'result', '--exit', String(r.status)], { encoding: 'utf8', input: line });
  return { status: verify.status, result: lastResult(verify.stdout) };
}

