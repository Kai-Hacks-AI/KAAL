#!/usr/bin/env node
// The command of CHANGES (REQ10): `help`, `check [pkg]` and `verify self`, speaking the SHARES contract.
// It reads files and runs nothing but the Cases this Skill ships. Facts only: `check` never carries a verdict (REQ11).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';
import { check } from '../libs/check.ts';

const TOP = {
  command: 'kaal-changes',
  purpose: 'where a Change lives and how its elements are identified: reports conformance facts, never a verdict',
  usage: 'kaal-changes check [package]\n  kaal-changes verify self\n  kaal-changes help',
  examples: ['kaal-changes check', 'kaal-changes check packages/kaal-hosts', 'kaal-changes verify self'],
};
const EXTRA = `
Commands:
  check [package]  Reports the conformance facts of the package (default: the current folder) as { rule, element, found, expected }
                   in detail.facts. A fact whose found differs from expected is a fact, not a failure. A package in which no Change
                   was found is UNKNOWN (exit 2): nothing was observed.
  verify self      Runs the self-check Cases this Skill ships, on the deployed Skill alone, with Node's test runner. PASS when they all
                   passed, FAIL when one failed, UNKNOWN when none was found or not all ran. It does not judge a package: use check.
`;

function emit(result: ReturnType<typeof createResult>): never {
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
}
const usage = (message: string): never => emit(createResult({ tool: 'kaal-changes', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));

function verifySelf(): never {
  const dir = join(dirname(import.meta.dirname), 'cases');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /\.test\.(js|ts)$/.test(f)).map((f) => join(dir, f)) : [];
  if (files.length === 0) {
    return emit(createResult({ tool: 'kaal-changes verify self', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', evidence: { complete: false }, diagnostics: [{ code: 'NO_CASES', message: `no shipped Case found in ${dir}` }], detail: { cases: 0, passed: 0, failed: 0, skipped: 0 } }));
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // a nested run must report on its own
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { encoding: 'utf8', env });
  const n = (name: string) => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(run.stdout)?.[1] ?? 0);
  const [cases, passed, failed, skipped, cancelled] = [n('tests'), n('pass'), n('fail'), n('skipped'), n('cancelled')];
  const complete = cases > 0 && skipped === 0 && cancelled === 0 && run.error === undefined;
  emit(createResult({
    tool: 'kaal-changes verify self', kind: 'deterministic', execution: 'COMPLETED', outcome: failed > 0 ? 'FAIL' : 'PASS', evidence: { complete: failed > 0 ? true : complete },
    diagnostics: failed > 0 ? [{ code: 'CASE_FAILED', message: `${failed} shipped Case(s) failed` }] : complete ? [] : [{ code: 'NOT_ALL_RAN', message: 'the shipped Cases did not all run' }],
    detail: { cases, passed, failed, skipped, cancelled },
  }));
}

const args = process.argv.slice(2);
if (args.length === 0 || isHelpRequest(args) || args[0] === 'help') {
  process.stdout.write(helpText(TOP) + EXTRA);
  process.exit(0);
}
const [command, ...rest] = args;
if (command === 'check') {
  if (rest.length > 1) usage('usage: kaal-changes check [package]');
  const pkg = resolve(rest[0] ?? '.');
  if (!existsSync(pkg)) usage(`no such folder: ${pkg}`);
  const facts = check(pkg);
  const found = !facts.some((f) => f.rule === 'REQ6' && f.found.startsWith('no Change found'));
  emit(createResult({
    tool: 'kaal-changes check', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', evidence: { complete: found },
    diagnostics: found ? [] : [{ code: 'NO_CHANGE', message: 'no Change was found, so nothing was observed' }],
    detail: { package: pkg, facts },
  }));
} else if (command === 'verify' && rest.length === 1 && rest[0] === 'self') {
  verifySelf();
} else if (command === 'verify') {
  usage('usage: kaal-changes verify self');
} else {
  usage(`unknown command ${command}; run kaal-changes help`);
}
