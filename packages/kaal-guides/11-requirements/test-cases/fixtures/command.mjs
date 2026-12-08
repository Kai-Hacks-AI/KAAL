// Drives the public `kaal-guides` command for requirement and change Cases. Permanent evidence: it stays when a Change closes.
// Conformance is judged by SHARES (`kaal-shares verify result`), never re-implemented here.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, accessSync, constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const bin = new URL('../../../skills/kaal-guides/scripts/kaal-guides.mjs', import.meta.url).pathname;

export function run(args, env = {}) {
  const e = { ...process.env, ...env };
  delete e.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', env: e });
}

export function skillDir(kind) {
  const root = mkdtempSync(join(tmpdir(), 'guides-'));
  if (kind === 'missing') return join(root, 'absent');
  const dir = join(root, 'demo');
  mkdirSync(dir);
  const head = kind === 'valid' ? 'name: demo\ndescription: A demo skill.' : 'name: Wrong Name';
  writeFileSync(join(dir, 'SKILL.md'), `---\n${head}\n---\n# Demo\n`);
  return dir;
}

export function lastResult(stdout) {
  const line = stdout.trimEnd().split('\n').at(-1) ?? '';
  try { return JSON.parse(line); } catch { return undefined; }
}

// The authoritative checker: KAAL_SHARES_BIN, else the bundled SHARES of this package, else `kaal-shares` on PATH. undefined when unavailable (the Case is then UNKNOWN).
export function checker() {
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
export function conformance(r) {
  const bin = checker();
  if (!bin) return undefined;
  const line = r.stdout.trimEnd().split('\n').at(-1) ?? '';
  const verify = spawnSync(bin, ['verify', 'result', '--exit', String(r.status)], { encoding: 'utf8', input: line });
  return { status: verify.status, result: lastResult(verify.stdout) };
}

// The upstream validator is an external prerequisite (`agentskills`, skills-ref 0.1.1). Without it nothing can be said
// about a Skill's format, so the Case is UNKNOWN, never RED and never GREEN.
export function validatorAvailable() {
  return spawnSync('agentskills', ['--help'], { stdio: 'ignore' }).error === undefined;
}
