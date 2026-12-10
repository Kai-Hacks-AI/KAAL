#!/usr/bin/env node
import { run } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createResult, exitCodeOf, helpText, isHelpRequest, judgeCommand, problemsOf, serialize, type Diagnostic, type Result } from '../libs/index.ts';

// SHARES does no file handling (REQ14): it reads standard input and never a file, a path or the OS. The Cases of its own
// self-check are run by Node's own test runner, which finds them by the names listed here.
const USAGE = ['kaal-shares verify result [--exit <code>]   (one result on standard input)', 'kaal-shares verify command   (the captured help, result and misuse runs of any command, on standard input)', 'kaal-shares verify self'];
const TOP = { command: 'kaal-shares', purpose: 'the common KAAL command contract', usage: USAGE, examples: ['some-command | kaal-shares verify result --exit 1', 'kaal-shares verify self'], selfCheck: true };
const RESULT = { command: 'kaal-shares verify result', purpose: 'verify that one result, read from standard input, conforms to the contract', usage: 'kaal-shares verify result [--exit <code>] < result.json', examples: ['some-command | kaal-shares verify result', 'some-command | kaal-shares verify result --exit 2'] };
const COMMAND = { command: 'kaal-shares verify command', purpose: 'judge a command against the contract from its captured runs, read from standard input', usage: 'kaal-shares verify command < runs.json', examples: ['{"kind":"deterministic","help":{"exit":0,"stdout":"..."},"result":{"exit":0,"stdout":"<result line>"},"misuse":{"exit":3,"stdout":"<result line>"}}'] };
const SELF = { command: 'kaal-shares verify self', purpose: 'test the deployed SHARES by running the Cases it ships', usage: 'kaal-shares verify self', selfCheck: true };

// The exit code of a self-check comes from this table, not from the library under test: a damaged library must not be able to
// turn its own FAIL into a 0.
const EXIT = { PASS: 0, FAIL: 1, UNKNOWN: 2, ERROR: 3 } as const;

function emit(result: Result, exit: number = exitCodeOf(result)): never {
  process.stdout.write(serialize(result) + '\n');
  process.exit(exit);
}

const errored = (message: string, tool = 'kaal-shares'): never => emit(createResult({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));
const done = (outcome: string, diagnostics: Diagnostic[] = []): never => emit(createResult({ tool: 'kaal-shares verify result', kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics }));

async function readInput(): Promise<string> {
  const chunks: Buffer[] = [];
  try { for await (const chunk of process.stdin) chunks.push(chunk as Buffer); } catch { return ''; }
  return Buffer.concat(chunks).toString('utf8');
}

async function verifyResult(args: string[]): Promise<never> {
  const rest = [...args];
  let expected: number | undefined;
  const at = rest.indexOf('--exit');
  if (at >= 0) {
    const value = rest[at + 1];
    if (value === undefined || !/^-?\d+$/.test(value)) return errored('--exit needs an integer', 'kaal-shares verify result');
    expected = Number(value);
    rest.splice(at, 2);
  }
  if (rest.length !== 0) return errored('usage: kaal-shares verify result [--exit <code>], with one result on standard input; there is no file argument', 'kaal-shares verify result');
  const text = (await readInput()).trim();
  if (text === '') return done('UNKNOWN', [{ code: 'NO_INPUT', message: 'standard input is empty or unreadable, so nothing can be concluded' }]);
  let value: unknown;
  try { value = JSON.parse(text.split('\n').pop() ?? ''); } catch { return done('FAIL', [{ code: 'NOT_JSON', message: 'the last line is not JSON' }]); }
  const problems = problemsOf(value).map((message): Diagnostic => ({ code: 'NONCONFORMING', message }));
  if (problems.length > 0) return done('FAIL', problems);
  if (expected !== undefined && expected !== exitCodeOf(value)) return done('FAIL', [{ code: 'EXIT_MISMATCH', message: `the result requires exit code ${exitCodeOf(value)}, the command returned ${expected}` }]);
  return done('PASS');
}

async function verifyCommand(args: string[]): Promise<never> {
  if (args.length !== 0) return errored('verify command takes no argument; the captured runs are read from standard input', 'kaal-shares verify command');
  const text = (await readInput()).trim();
  if (text === '') return emit(createResult({ tool: 'kaal-shares verify command', kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code: 'NO_INPUT', message: 'standard input is empty or unreadable, so nothing can be concluded' }] }));
  let value: unknown;
  try { value = JSON.parse(text); } catch { return errored('standard input is not JSON', 'kaal-shares verify command'); }
  return emit(judgeCommand(value));
}

// The self-check Cases: each is identified by its own guid (the `guid` of its front matter), as in a `kaal-tests/observer@1` report, and
// names the requirement guid it verifies. Their file names are listed here so that nothing reads the folder: a Case that is missing
// cannot be observed and leaves the run incomplete.
const CASES: { guid: string; verifies: string; file: string }[] = [
  { guid: '7c1a3e55-5f0b-4a53-9e0e-0f6e0b8d4a01', verifies: '1d15b229-3917-447c-b202-b522618b2dcf', file: 'exit-codes.test.js' },
  { guid: '0a3f8b62-9d14-4c7e-8a11-6b5d2c9e7f02', verifies: '173f5b22-273c-4287-8654-4fe94c1f111a', file: 'result-envelope.test.js' },
  { guid: '5e9d2c14-3b7a-4f68-b0c3-8a1e6d4f9b03', verifies: 'd5406ef9-1b57-4d30-8b10-2f63c85fa737', file: 'inconclusive-evidence.test.js' },
  { guid: '9fa02611-fc94-4134-b1d6-b00fe4bed0a4', verifies: '13256c1f-1ab3-4651-a524-20c90fcf521e', file: 'command-standard.test.js' },
  { guid: 'b4c7e813-6a2d-4d95-a7f0-1c8e3b5d2a04', verifies: '35b84582-1272-4c62-a66e-80bfd5cb39c8', file: 'conformance.test.js' },
];

async function verifySelf(): Promise<never> {
  const here = (file: string) => fileURLToPath(new URL(`./self-check/${file}`, import.meta.url));
  const files = CASES.map((c) => here(c.file));
  const seen = new Map<string, { passed: number; red: number; broken: number }>(files.map((f) => [f, { passed: 0, red: 0, broken: 0 }]));
  try {
    for await (const event of run({ files })) {
      if (event.type !== 'test:pass' && event.type !== 'test:fail') continue;
      const data = event.data as { file?: string; name: string; nesting: number; details: { error?: { cause?: { code?: string } } } };
      const entry = data.file === undefined ? undefined : seen.get(data.file);
      if (!entry || data.nesting !== 0) continue;
      if (event.type === 'test:pass') entry.passed += 1;
      else if (data.name === data.file || data.details?.error?.cause?.code !== 'ERR_ASSERTION') entry.broken += 1;
      else entry.red += 1;
    }
  } catch {
    // a runner that fails mid-run leaves the Cases not yet observed UNKNOWN
  }
  const cases: Record<string, string> = {};
  const execution: Record<string, string> = {};
  for (const c of CASES) {
    const entry = seen.get(here(c.file))!;
    const observed = entry.broken === 0 && entry.passed + entry.red > 0;
    execution[c.guid] = observed ? 'succeeded' : entry.broken > 0 ? 'failed' : 'not-run';
    cases[c.guid] = !observed ? 'UNKNOWN' : entry.red > 0 ? 'RED' : 'GREEN';
  }
  const states = Object.values(cases);
  const complete = Object.values(execution).every((e) => e === 'succeeded');
  const verifies = Object.fromEntries(CASES.map((c) => [c.guid, [c.verifies]]));
  const outcome = states.includes('RED') ? 'FAIL' : complete && states.every((s) => s === 'GREEN') ? 'PASS' : 'UNKNOWN';
  const diagnostics: Diagnostic[] = outcome === 'PASS' ? [] : [{ code: outcome === 'FAIL' ? 'CASE_RED' : 'CASE_NOT_OBSERVED', message: outcome === 'FAIL' ? 'a self-check Case is RED: SHARES established that it is not operational' : 'a self-check Case could not be observed, so it cannot be established that SHARES is operational' }];
  const result = createResult({ tool: 'kaal-shares verify self', kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics, detail: { schema: 'kaal-tests/observer@1', cases, execution, complete, verifies } });
  return emit(result, EXIT[outcome as keyof typeof EXIT]);
}

const args = process.argv.slice(2);
if (isHelpRequest(args)) {
  process.stdout.write(helpText(args[0] === 'verify' && args[1] === 'result' ? RESULT : args[0] === 'verify' && args[1] === 'self' ? SELF : args[0] === 'verify' && args[1] === 'command' ? COMMAND : TOP));
  process.exit(0);
}
if (args[0] === 'verify' && args[1] === 'result') await verifyResult(args.slice(2));
else if (args[0] === 'verify' && args[1] === 'command') await verifyCommand(args.slice(2));
else if (args[0] === 'verify' && args[1] === 'self') {
  if (args.length > 2) errored('verify self takes no argument and no input', 'kaal-shares verify self');
  await verifySelf();
} else if (args[0] === 'verify') errored(args[1] === undefined ? 'verify needs a noun: result, command or self; try kaal-shares help' : `unknown verify noun ${args[1]}; try kaal-shares help`);
else errored(args.length === 0 ? 'no command given; try kaal-shares help' : `unknown command ${args[0]}; try kaal-shares help`);
