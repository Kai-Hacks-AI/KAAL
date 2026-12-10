// verifySelf: the self test of HOSTS (REQ13). It runs the Cases the package ships, compiled to JavaScript, against the installed copy with plain `node --test`.
// A Case that did not run is not a pass: skipped Cases, no Cases and a run that could not finish are UNKNOWN. HOSTS defines these words itself and imports no other KAAL package.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Done } from './result.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
// dist/13-source/self.js sits beside dist/11-requirements, the Cases the package ships: the ones that touch the operating system.
const cases = fileURLToPath(new URL('../11-requirements/', import.meta.url));

export type SelfDetail = { node: string; cases: number; pass: number; fail: number; skipped: number; output: string };

const count = (tap: string, name: string): number => Number(new RegExp(`^# ${name} (\\d+)$`, 'm').exec(tap)?.[1] ?? 0);

export const abstractions = ['os', 'github', 'npmjs'] as const;
export type Abstraction = (typeof abstractions)[number];

// A shipped Case says which abstraction it touches in its own front matter (REQ12), and the compiler keeps it.
const labelOf = (file: string): string | undefined => /^hosts:\r?\n  abstraction: (\S+?)\r?$/m.exec(readFileSync(`${cases}${file}`, 'utf8'))?.[1];

// With an abstraction, only the shipped Cases that carry that label run. A selection that finds no Case, or a value HOSTS does not have, is UNKNOWN, never a pass.
export async function verifySelf(options: { abstraction?: string } = {}): Promise<Done> {
  const node = process.version;
  if (Number(process.versions.node.split('.')[0]) < 24) {
    return { outcome: 'UNKNOWN', diagnostics: [{ code: 'node-too-old', message: `HOSTS requires Node 24 or later; observed ${node}` }] };
  }
  const wanted = options.abstraction;
  if (wanted !== undefined && !(abstractions as readonly string[]).includes(wanted)) {
    return { outcome: 'UNKNOWN', diagnostics: [{ code: 'unknown-abstraction', message: `HOSTS has no abstraction ${wanted}; it has ${abstractions.join(' and ')}` }] };
  }
  const shipped = existsSync(cases) ? readdirSync(cases).map(String).filter((f) => /^TC\d+\.test\.js$/.test(f)).sort() : [];
  const files = wanted === undefined ? shipped : shipped.filter((f) => labelOf(f) === wanted);
  if (files.length === 0) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'no-cases', message: wanted === undefined ? `no shipped Cases were found in ${cases}` : `no shipped Case carries the abstraction ${wanted}` }] };

  // The run is the caller of the Cases: it chooses the GitHub and npmjs targets. A self test needs nothing but this machine, so they are the fake.
  const { NODE_TEST_CONTEXT, ...inherited } = process.env;
  const env = { ...inherited, HOSTS_TARGET_GITHUB: inherited.HOSTS_TARGET_GITHUB ?? 'fake', HOSTS_TARGET_NPMJS: inherited.HOSTS_TARGET_NPMJS ?? 'fake' };
  const done = await new Promise<{ status: number | null; stdout: string; stderr: string; error?: string }>((resolve) => {
    let stdout = '';
    let stderr = '';
    const child = spawn(process.execPath, ['--test', '--test-reporter=tap', ...files.map((f) => `dist/11-requirements/${f}`)], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => child.kill(), 300_000);
    child.stdout.on('data', (c) => { stdout += c; });
    child.stderr.on('data', (c) => { stderr += c; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ status: null, stdout, stderr, error: e.message }); });
    child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
  });

  const detail: SelfDetail = { node, cases: files.length, pass: count(done.stdout, 'pass'), fail: count(done.stdout, 'fail'), skipped: count(done.stdout, 'skipped') + count(done.stdout, 'todo'), output: done.stdout + done.stderr };
  if (done.error !== undefined) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'cannot-run', message: done.error }], detail };
  if (!/^# tests \d+$/m.test(done.stdout)) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'no-summary', message: 'the run did not finish with a summary' }], detail };
  if (detail.fail > 0 || count(done.stdout, 'cancelled') > 0) return { outcome: 'FAIL', diagnostics: [{ code: 'case-failed', message: `${detail.fail} shipped Case(s) failed` }], detail };
  if (detail.skipped > 0) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'case-skipped', message: `${detail.skipped} shipped Case(s) did not run` }], detail };
  // The runner's own exit status is evidence too: positive counts from a runner that was interrupted or did not succeed are not a pass.
  if (done.status !== 0) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'runner-unsuccessful', message: `the test runner did not exit successfully (exit status ${done.status ?? 'none, it was interrupted'})` }], detail };
  if (detail.pass === 0) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'no-cases-ran', message: 'no shipped Case ran' }], detail };
  return { outcome: 'PASS', diagnostics: [], detail };
}
