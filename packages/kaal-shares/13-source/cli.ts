#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createResult, exitCodeOf, helpText, isHelpRequest, problemsOf, serialize, type Diagnostic, type Result } from './index.js';

const TOP = { command: 'kaal-shares', purpose: 'the common KAAL command contract', usage: 'kaal-shares check <result.json> [--exit <code>]', examples: ['kaal-shares check result.json --exit 1'] };
const CHECK = { command: 'kaal-shares check', purpose: 'check that a result conforms to the contract', usage: 'kaal-shares check <result.json> [--exit <code>]', examples: ['kaal-shares check result.json', 'kaal-shares check result.json --exit 2'] };

function emit(result: Result): never {
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
}

const errored = (message: string): never => emit(createResult({ tool: 'kaal-shares', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));
const done = (outcome: string, diagnostics: Diagnostic[] = []): never => emit(createResult({ tool: 'kaal-shares check', kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics }));

function check(args: string[]): never {
  const rest = [...args];
  let expected: number | undefined;
  const at = rest.indexOf('--exit');
  if (at >= 0) {
    const value = rest[at + 1];
    if (value === undefined || !/^-?\d+$/.test(value)) return errored('--exit needs an integer');
    expected = Number(value);
    rest.splice(at, 2);
  }
  if (rest.length !== 1) return errored('usage: kaal-shares check <result.json> [--exit <code>]');
  let text: string;
  try { text = readFileSync(rest[0], 'utf8'); } catch { return done('UNKNOWN', [{ code: 'UNREADABLE', message: 'the result file is missing or unreadable, so nothing can be concluded' }]); }
  let value: unknown;
  try { value = JSON.parse(text.trim().split('\n').pop() ?? ''); } catch { return done('FAIL', [{ code: 'NOT_JSON', message: 'the last line is not JSON' }]); }
  const problems = problemsOf(value).map((message): Diagnostic => ({ code: 'NONCONFORMING', message }));
  if (problems.length > 0) return done('FAIL', problems);
  if (expected !== undefined && expected !== exitCodeOf(value)) return done('FAIL', [{ code: 'EXIT_MISMATCH', message: `the result requires exit code ${exitCodeOf(value)}, the command returned ${expected}` }]);
  return done('PASS');
}

const args = process.argv.slice(2);
if (isHelpRequest(args)) {
  process.stdout.write(helpText(args[0] === 'check' ? CHECK : TOP));
  process.exit(0);
}
if (args[0] === 'check') check(args.slice(1));
else errored(args.length === 0 ? 'no command given; try kaal-shares help' : `unknown command ${args[0]}; try kaal-shares help`);
