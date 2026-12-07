#!/usr/bin/env node
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize, type Diagnostic, type Result } from '@kaihacksai/kaal-shares';
import { DECLARATION, readRegister, tracePoints } from './index.js';

const TOP = {
  command: 'kaal-guards',
  purpose: 'a register of protection points: where protection applies, what it protects, which checks it uses and whether it is active',
  usage: 'kaal-guards register [--subject <s>] [--at <where>] [folder]\n  kaal-guards trace <check> [folder]',
  examples: ['kaal-guards register', 'kaal-guards register --subject promotion', 'kaal-guards trace tests-bug2'],
};

const EXTRA = `
Declaration:
  A protection point is a place where something is protected. A folder declares its protection points in ${DECLARATION}:
  { "points": [ { "id", "subject", "at", "active": true|false,
                  "checks": [ { "id", "kind", "ref" } ],
                  "wiring": [ "<path>" ], "activation": [ "<path>" ], "demonstration": [ "<path>" ] } ] }

Commands:
  register  Lists every protection point with where it applies (at), what it protects (subject), the checks it uses and
            whether it is declared active. Each point also reports four separate facts: declared, wired (a reference to
            the point is found in the wiring files you name), active and demonstrated (UNKNOWN unless an evidence file
            you name records an observed fact for the point). The live state on the platform is UNKNOWN.
  trace     Lists the protection points that use a check, derived from the declarations without opening any workflow.
            A check no point uses is UNKNOWN.

GUARDS reports facts without interpreting them: it never judges, never classifies a check and never executes one. A
check reference is opaque. node_modules, .git and dist are not scanned and are listed as skipped.
`;

function emit(result: Result): never {
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
}

function usage(message: string): never {
  return emit(createResult({ tool: 'kaal-guards', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));
}

function option(args: string[], name: string): string | undefined {
  const at = args.indexOf(name);
  if (at < 0) return undefined;
  const value = args[at + 1];
  if (value === undefined || value.startsWith('--')) usage(`${name} needs a value`);
  args.splice(at, 2);
  return value;
}

const args = process.argv.slice(2);
if (args.length === 0 || isHelpRequest(args)) {
  process.stdout.write(helpText(TOP) + EXTRA);
  process.exit(0);
}

const [command, ...rest] = args;
if (command === 'register') {
  const subject = option(rest, '--subject');
  const at = option(rest, '--at');
  if (rest.length > 1) usage('usage: kaal-guards register [--subject <s>] [--at <where>] [folder]');
  const register = readRegister(rest[0] ?? '.');
  const points = register.points.filter((p) => (subject === undefined || p.subject === subject) && (at === undefined || p.at === at));
  const diagnostics: Diagnostic[] = register.problems.map((p) => ({ code: 'PROBLEM', message: `${p.file}: ${p.message}` }));
  const complete = register.problems.length === 0 && register.declarations.length > 0;
  if (register.declarations.length === 0) diagnostics.push({ code: 'NO_DECLARATION', message: `no ${DECLARATION} found, so nothing can be reported` });
  emit(createResult({
    tool: 'kaal-guards register', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', evidence: { complete }, diagnostics,
    detail: { root: register.root, filter: { subject, at }, points, problems: register.problems, skipped: register.skipped, declarations: register.declarations, referencedUndeclared: register.referencedUndeclared },
  }));
} else if (command === 'trace') {
  const [check, folder, ...extra] = rest;
  if (!check || extra.length > 0) usage('usage: kaal-guards trace <check> [folder]');
  const register = readRegister(folder ?? '.');
  const points = tracePoints(register, check);
  const diagnostics: Diagnostic[] = register.problems.map((p) => ({ code: 'PROBLEM', message: `${p.file}: ${p.message}` }));
  if (points.length === 0) diagnostics.push({ code: 'CHECK_NOT_USED', message: `no declared protection point uses the check ${check}` });
  emit(createResult({
    tool: 'kaal-guards trace', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS',
    evidence: { complete: points.length > 0 && register.problems.length === 0 }, diagnostics,
    detail: { root: register.root, check, points, problems: register.problems, skipped: register.skipped },
  }));
} else {
  usage(`unknown command ${command}; run kaal-guards help`);
}
