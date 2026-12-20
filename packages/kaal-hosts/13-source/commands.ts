// Programs by argument list, without a shell (HOSTS CHG20, REQ16). Observes and reports; judges nothing about the program.
// Erasable TypeScript syntax, Node 24 or later.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HostsError } from './files.ts';
import type { Done } from './result.ts';

export type RunOptions = { cwd?: string; env?: Record<string, string | undefined>; input?: Uint8Array | string };
export type RunDetail = { started: boolean; status: number | null; signal: string | null; stdout: Buffer; stderr: Buffer };

const code = (e: unknown): string | undefined => (e as { code?: string }).code;
const GIB = 1024 * 1024 * 1024;

// Runs `program` with `args` exactly as given: no shell, so a space or a shell character in an argument arrives unchanged.
// The parent environment is passed unchanged unless `env` is given, which then is the whole environment.
// stdout and stderr come back as bytes. A program that cannot be found is told apart from one that ran and failed:
// not found is PASS with `started: false`; a program that ran is PASS with its exit status (the caller judges it); a program that exists but could not be started is UNKNOWN.
export function runArgv(program: string, args: readonly string[] = [], options: RunOptions = {}): Done {
  if (typeof program !== 'string' || program === '') throw new HostsError('USAGE', 'a program is required');
  if (!Array.isArray(args) || args.some((a) => typeof a !== 'string')) throw new HostsError('USAGE', 'arguments are a list of strings');
  const r = spawnSync(program, [...args], {
    cwd: options.cwd, shell: false, windowsHide: true, maxBuffer: GIB, encoding: 'buffer',
    ...(options.env ? { env: options.env as NodeJS.ProcessEnv } : {}),
    ...(options.input !== undefined ? { input: options.input } : {}),
  });
  if (r.error) {
    const c = code(r.error);
    if (c === 'ENOENT') return { outcome: 'PASS', diagnostics: [{ code: 'program-not-found', message: `${program} was not found` }], detail: { started: false, status: null, signal: null, stdout: Buffer.alloc(0), stderr: Buffer.alloc(0) } satisfies RunDetail };
    // A program that ran but whose output went past the limit or that was cut short is not a fact HOSTS can classify.
    return { outcome: 'UNKNOWN', diagnostics: [{ code: 'cannot-run', message: `${program} could not be run (${c ?? r.error.message})` }] };
  }
  return { outcome: 'PASS', diagnostics: [], detail: { started: true, status: r.status, signal: r.signal, stdout: r.stdout, stderr: r.stderr } satisfies RunDetail };
}

// Runs a Node script with the Node that is running this code.
export function runNode(script: string, args: readonly string[] = [], options: RunOptions = {}): Done {
  if (typeof script !== 'string' || script === '') throw new HostsError('USAGE', 'a script is required');
  return runArgv(process.execPath, [script, ...args], options);
}

// REQ16: Node's test runner on the given test files, with the Node that is running this code, through runArgv (no shell).
// The reporter is a built-in one by name, or a module by path, which is handed to Node as a file: URL: on Windows an absolute path is
// not a module specifier (GUIDES #5272). The run always reports on its own: NODE_TEST_CONTEXT is removed, otherwise a run started
// inside another test run reports to the outer runner and its standard output stays empty.
const REPORTERS = ['spec', 'tap', 'dot', 'junit', 'lcov'];
export type NodeTestOptions = RunOptions & { reporter?: string; reporterModule?: string };
export function runNodeTests(files: readonly string[], options: NodeTestOptions = {}): Done {
  if (!Array.isArray(files) || files.length === 0 || files.some((f) => typeof f !== 'string' || f === '')) throw new HostsError('USAGE', 'test files are a non-empty list of paths');
  const { reporter, reporterModule, ...run } = options;
  if (reporter !== undefined && reporterModule !== undefined) throw new HostsError('USAGE', 'give a reporter or a reporter module, not both');
  if (reporter !== undefined && !REPORTERS.includes(reporter)) throw new HostsError('USAGE', `unknown built-in reporter: ${reporter} (a module is given as reporterModule)`);
  if (reporterModule !== undefined && (typeof reporterModule !== 'string' || reporterModule === '')) throw new HostsError('USAGE', 'a reporter module is a path');
  const flag = reporter !== undefined ? [`--test-reporter=${reporter}`] : reporterModule !== undefined ? [`--test-reporter=${pathToFileURL(reporterModule).href}`] : [];
  const env = { ...(run.env ?? process.env) };
  delete env.NODE_TEST_CONTEXT;
  return runArgv(process.execPath, ['--test', ...flag, ...files], { ...run, env });
}

// npm's JavaScript entry, so npm runs through `runNode` with no shell and no `npm.cmd` on any OS.
// PASS with the entry when it is found; UNKNOWN when this layout does not show where npm is.
export function npmEntry(): Done {
  const fromEnv = process.env.npm_execpath;
  const candidates = [
    ...(fromEnv && /npm-cli\.js$/.test(fromEnv) ? [fromEnv] : []),
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ];
  const entry = candidates.find((c) => existsSync(c));
  if (entry === undefined) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'npm-not-found', message: 'npm\'s JavaScript entry was not found next to this Node' }] };
  return { outcome: 'PASS', diagnostics: [], detail: { entry } };
}
