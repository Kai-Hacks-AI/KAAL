#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgeEval } from './eval-rules.ts';
import { SPDX_EXCEPTIONS, SPDX_LICENSES, SPDX_LIST_VERSION } from './spdx.ts';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

// The licence verdict (REQ21). The check holds no default and no policy: the consumer supplies the list of licences it approves.
// FAIL: the licence is absent, not valid, or not approved. UNKNOWN: it is valid but approval cannot be established. Never a warning, never a PASS by default.
// Validity is SPDX's, apart from approval: the declared text must parse as an SPDX license expression made of listed identifiers and
// exceptions (spdx.ts, a pinned snapshot of the SPDX lists), or name a license file inside the Skill. Approval follows the expression.
type Expression = { term: string } | { op: 'AND' | 'OR'; left: Expression; right: Expression };
const USER_REF = /^(?:DocumentRef-[A-Za-z0-9.-]+:)?LicenseRef-[A-Za-z0-9.-]+$/;
function parseExpression(text: string): Expression | undefined {
  const tokens = [...text.matchAll(/\(|\)|[^\s()]+/g)].map((m) => m[0]);
  let at = 0;
  const simple = (): Expression | undefined => {
    const word = tokens[at++];
    if (word === undefined || word === '(' || word === ')' || word === 'AND' || word === 'OR' || word === 'WITH') return undefined;
    const plus = word.endsWith('+');
    const id = plus ? word.slice(0, -1) : word;
    if (!SPDX_LICENSES.has(id) && !(USER_REF.test(word) && !plus)) return undefined;
    if (tokens[at] !== 'WITH') return { term: word };
    at += 1;
    const exception = tokens[at++];
    return exception !== undefined && SPDX_EXCEPTIONS.has(exception) ? { term: `${word} WITH ${exception}` } : undefined;
  };
  const primary = (): Expression | undefined => {
    if (tokens[at] !== '(') return simple();
    at += 1;
    const inner = or();
    if (!inner || tokens[at++] !== ')') return undefined;
    return inner;
  };
  const and = (): Expression | undefined => {
    let left = primary();
    while (left && tokens[at] === 'AND') { at += 1; const right = primary(); if (!right) return undefined; left = { op: 'AND', left, right }; }
    return left;
  };
  const or = (): Expression | undefined => {
    let left = and();
    while (left && tokens[at] === 'OR') { at += 1; const right = and(); if (!right) return undefined; left = { op: 'OR', left, right }; }
    return left;
  };
  const expression = or();
  return expression && at === tokens.length ? expression : undefined;
}
const approvedBy = (expression: Expression, list: string[]): boolean =>
  'term' in expression ? list.includes(expression.term) : expression.op === 'AND' ? approvedBy(expression.left, list) && approvedBy(expression.right, list) : approvedBy(expression.left, list) || approvedBy(expression.right, list);
function readApproved(file: string | undefined): { list?: string[]; unknown?: Diagnostic } {
  if (file === undefined) return { unknown: { code: 'LICENSE_APPROVAL_UNAVAILABLE', message: 'no list of approved licences was supplied (--approved-licences <file>); approval cannot be established' } };
  try {
    const { approved } = JSON.parse(readFileSync(resolve(file), 'utf8'));
    if (!Array.isArray(approved) || !approved.every((item) => typeof item === 'string')) throw new Error('the file needs {"approved": ["<licence>", ...]}');
    return { list: approved };
  } catch (error) {
    return { unknown: { code: 'LICENSE_APPROVAL_UNREADABLE', message: `the list of approved licences cannot be read: ${(error as Error).message}` } };
  }
}
function judgeLicense(path: string, approved: { list?: string[]; unknown?: Diagnostic }): { fail?: Diagnostic; unknown?: Diagnostic } {
  // The declared license is read from the frontmatter of SKILL.md itself, so a Skill the upstream tool rejects still gets its licence judged.
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(existsSync(join(path, 'SKILL.md')) ? readFileSync(join(path, 'SKILL.md'), 'utf8') : '')?.[1] ?? '';
  const declared = /^license:[ \t]*(.*)$/m.exec(front)?.[1]?.trim().replace(/^(["'])(.*)\1$/, '$2');
  const license = declared;
  if (typeof license !== 'string' || !license.trim()) return { fail: { code: 'LICENSE_MISSING', message: 'the skill declares no license: declare an explicit license in the frontmatter' } };
  const expression = parseExpression(license);
  const named = [...license.matchAll(/[\w.-]*LICENSE[\w.-]*|[\w.-]+\.(?:txt|md)\b/gi)].map((m) => m[0]);
  const file = (name: string): boolean => { const target = resolve(path, name); return !relative(path, target).startsWith('..') && statSync(target, { throwIfNoEntry: false })?.isFile() === true; };
  if (!expression && !named.some(file)) return { fail: { code: 'LICENSE_INVALID', message: `the declared license ${JSON.stringify(license)} is neither a valid SPDX license expression (listed identifiers and exceptions, SPDX list ${SPDX_LIST_VERSION}) nor a text naming a license file inside the skill` } };
  if (!approved.list) return { unknown: approved.unknown };
  const ok = approved.list.includes(license.trim()) || (expression !== undefined && approvedBy(expression, approved.list));
  return ok ? {} : { fail: { code: 'LICENSE_NOT_APPROVED', message: `the declared license ${JSON.stringify(license)} is not in the list of approved licences` } };
}

const TOOL = 'kaal-guides';
type Diagnostic = { code: string; message: string };
const HELP = {
  command: TOOL,
  purpose: 'verify that the Agent Skill in a folder is valid: the agentskills.io format plus the KAAL LASER rules, that an eval folder conforms to the GUIDES eval standard (structure and consistency of its evidence, not the evaluator\'s judgement), or that the installed GUIDES works (verify self)',
  usage: [
    'kaal-guides verify skill <location>... [--approved-licences <file>]  for a Skill folder: use it whenever you write or change a Skill and before you call it done. PASS: done. FAIL: fix each finding and run it again. The license must be declared, valid and in the list of approved licences you supply ({"approved": ["MIT"]}); without the list the answer is UNKNOWN.',
    '  kaal-guides verify eval <location> [--definition]  for an eval folder: use --definition before any run (is the definition complete: BASS arms, outcome tasks, pinned digests, piloted); use it without --definition before publishing (is the latest run complete and consistent). UNKNOWN: evidence is missing, it is not a pass.',
    '  kaal-guides verify self  for the installed package: use it to learn whether this installation works. PASS: its own shipped Test Cases ran and passed. UNKNOWN: they did not all run, so nothing is shown to work.',
  ].join('\n'),
  examples: ['kaal-guides verify skill skills/my-skill', 'kaal-guides verify skill skills/a skills/b', 'kaal-guides verify eval 20-learnings/rehearsals/RH1 --definition', 'kaal-guides verify eval 20-learnings/rehearsals/RH1', 'kaal-guides verify self'],
};

// The result is the last stdout line. The command contract (envelope, exit codes, help) belongs to SHARES.
function emit(execution: 'COMPLETED' | 'ERROR', outcome?: string, diagnostics: Diagnostic[] = [], detail?: unknown): number {
  const result = createResult({ tool: TOOL, kind: 'deterministic', execution, ...(outcome ? { outcome } : {}), diagnostics, ...(detail ? { detail } : {}) });
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

const failed = (code: string, message: string): number => emit('ERROR', undefined, [{ code, message }]);

// The rules are a node:test suite (skill-rules, run by path); this adapter runs it on the location and maps the lines
// of skill-reporter to the SHARES result: a failed rule is a diagnostic, any other failure is an ERROR execution.
type Line = { event: string; name?: string; rule?: boolean; message: string };
function checkRules(path: string): { error?: string; diagnostics?: Diagnostic[] } {
  // The suite and its reporter sit beside this file, with the extension this file has: .ts from source, .js once built.
  const extension = extname(fileURLToPath(import.meta.url));
  const here = (name: string): string => fileURLToPath(new URL(`${name}${extension}`, import.meta.url));
  const run = spawnSync(process.execPath, ['--test', `--test-reporter=${here('skill-reporter')}`, here('skill-rules')], {
    encoding: 'utf8',
    env: { ...process.env, KAAL_SKILL_LOCATION: path },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const lines = (run.stdout ?? '').split('\n').filter(Boolean).map((line): Line | undefined => {
    try { return JSON.parse(line) as Line; } catch { return undefined; }
  });
  if (run.error || lines.includes(undefined)) return { error: `the rule suite did not run${run.error ? ': ' + run.error.message : ''}` };
  for (const l of lines as Line[]) if (l.event === 'stderr') process.stderr.write(l.message);
  const results = (lines as Line[]).filter((l) => l.event === 'pass' || l.event === 'fail');
  const crashed = results.find((l) => l.event === 'fail' && !l.rule);
  if (crashed) return { error: crashed.message };
  if (results.length === 0) return { error: 'the rule suite reported no results' };
  return { diagnostics: results.filter((l) => l.event === 'fail').map((l) => ({ code: l.name ?? 'UNNAMED', message: l.message })) };
}

// The Test Cases this Skill must ship and run. `verify self` is PASS only when every one of them is present and ran ok; a missing file,
// a missing title, a skip or a cancel is incomplete evidence (UNKNOWN, exit 2), never PASS.
const EXPECTED: Record<string, string[]> = {
  'self.test': [
    'SELF1: the command starts and prints its help',
    'SELF1: a valid Skill is judged PASS with a conforming result',
    'SELF1: an invalid Skill is judged FAIL',
    'SELF1: a location that does not exist is an ERROR result, never PASS',
  ],
};

function verifySelf(): number {
  const directory = join(dirname(dirname(fileURLToPath(import.meta.url))), 'cases');
  const present = existsSync(directory) ? readdirSync(directory).filter((f) => /\.test\.(js|ts)$/.test(f)) : [];
  const files = present.filter((f) => f.replace(/\.test\.(js|ts)$/, '.test') in EXPECTED).map((f) => join(directory, f));
  const missingFiles = Object.keys(EXPECTED).filter((k) => !present.some((f) => f.startsWith(k + '.')));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // a nested run reports on its own
  const run = files.length > 0 ? spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { encoding: 'utf8', env }) : undefined;
  const out = run?.stdout ?? '';
  const n = (name: string): number => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(out)?.[1] ?? 0);
  const [cases, passed, skipped, cancelled, todo] = [n('tests'), n('pass'), n('skipped'), n('cancelled'), n('todo')];
  // The runner also reports a file whose process ended with a non-zero exit as a failed entry named by its path. That is an abnormal end,
  // not an observed failure of a Test Case: only a failed Test Case counts as failed.
  const notOk = [...out.matchAll(/^not ok \d+ - (.+?)(?: # .*)?$/gm)].map((m) => m[1]!);
  const failed = notOk.filter((title) => !/\.test\.(js|ts)$/.test(title)).length;
  const fileFailed = notOk.length - failed;
  // A title counts as having run ok only when it carries no TODO or SKIP directive.
  const okTitles = new Set([...out.matchAll(/^ok \d+ - (.+?)(?: # (.*))?$/gm)].filter((m) => !/^(TODO|SKIP)/i.test(m[2] ?? '')).map((m) => m[1]!));
  const missingCases = Object.values(EXPECTED).flat().filter((t) => !okTitles.has(t));
  // The runner must have ended normally: exit 0, no signal. An abnormal end with no observed failure is missing evidence, never PASS.
  const abnormal = run !== undefined && (run.error !== undefined || run.signal !== null || run.status !== 0 || fileFailed > 0) && failed === 0;
  const complete = missingFiles.length === 0 && missingCases.length === 0 && cases > 0 && skipped === 0 && cancelled === 0 && todo === 0 && !abnormal;
  const diagnostics: Diagnostic[] = [
    ...(failed > 0 ? [{ code: 'CASE_FAILED', message: `${failed} shipped Test Case(s) failed` }] : []),
    ...missingFiles.map((f) => ({ code: 'CASE_MISSING', message: `expected shipped Test Case file ${f} is not present` })),
    ...(todo > 0 ? [{ code: 'CASE_TODO', message: `${todo} shipped Test Case(s) are marked todo` }] : []),
    ...(abnormal ? [{ code: 'RUNNER_ABNORMAL', message: `the Test Case runner did not end normally (${run?.signal ?? `exit ${run?.status}`})` }] : []),
    ...missingCases.map((t) => ({ code: 'CASE_NOT_RUN_OK', message: `expected Test Case did not run ok: ${t}` })),
  ];
  const result = createResult({
    tool: `${TOOL} verify self`, kind: 'deterministic', execution: 'COMPLETED', outcome: failed > 0 ? 'FAIL' : 'PASS',
    evidence: { complete: failed > 0 ? true : complete }, diagnostics,
    detail: { cases, passed, failed, skipped, cancelled, todo, expected: Object.values(EXPECTED).flat().length, missing: missingFiles.length + missingCases.length },
  });
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

function verify(args: string[]): number {
  if (isHelpRequest(args)) {
    process.stdout.write(helpText(HELP));
    return 0;
  }
  const [command, ...all] = args;
  const flagAt = all.indexOf('--approved-licences');
  if (flagAt !== -1 && (flagAt + 1 >= all.length || all[flagAt + 1].startsWith('--'))) return failed('USAGE', 'usage: kaal-guides verify skill <location>... [--approved-licences <file>]; try kaal-guides help');
  const approvedFile = flagAt === -1 ? undefined : all[flagAt + 1];
  const rest = flagAt === -1 ? all : [...all.slice(0, flagAt), ...all.slice(flagAt + 2)];
  if (command === 'verify' && rest.length === 1 && rest[0] === 'self') return verifySelf();
  if (command === 'verify' && rest[0] === 'eval') {
    const definitionOnly = rest.includes('--definition');
    const operands = rest.slice(1).filter((word) => word !== '--definition');
    if (operands.length !== 1 || rest.length - 1 - operands.length > 1) return failed('USAGE', 'usage: kaal-guides verify eval <location> [--definition]; try kaal-guides help');
    const folder = resolve(operands[0]);
    if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) return failed('NO_DIRECTORY', `eval location does not exist: ${folder}`);
    const judged = judgeEval(folder, { definitionOnly });
    const detail = { id: judged.id, guid: judged.guid };
    if (judged.fail.length) return emit('COMPLETED', 'FAIL', [...judged.fail, ...judged.notes], detail);
    if (judged.unknown.length) return emit('COMPLETED', 'UNKNOWN', [...judged.unknown, ...judged.notes], detail);
    return emit('COMPLETED', 'PASS', judged.notes, detail);
  }
  const locations = rest[0] === 'skill' ? rest.slice(1) : rest.length === 1 ? rest : [];
  if (command !== 'verify' || locations.length === 0) return failed('USAGE', 'usage: kaal-guides verify skill <location>...; try kaal-guides help');
  // Each location is judged on its own; the command knows no target and reads no configuration. A location that cannot be judged
  // makes the answer an ERROR, so a Skill that was not looked at is never reported as a PASS. With one location the messages are unchanged.
  const named = locations.length > 1;
  const errors: Diagnostic[] = [];
  const failures: Diagnostic[] = [];
  const unknowns: Diagnostic[] = [];
  const approved = readApproved(approvedFile);
  for (const location of locations) {
    const path = resolve(location);
    const label = (message: string): string => (named ? `${path}: ${message}` : message);
    if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) { errors.push({ code: 'NO_DIRECTORY', message: label(`skill location does not exist: ${path}`) }); continue; }
    const { error, diagnostics } = checkRules(path);
    if (error) { errors.push({ code: 'VALIDATOR_UNAVAILABLE', message: label(error) }); continue; }
    if (diagnostics && diagnostics.length) failures.push(...diagnostics.map((d) => ({ code: d.code, message: label(d.message) })));
    const licence = judgeLicense(path, approved);
    if (licence.fail) failures.push({ code: licence.fail.code, message: label(licence.fail.message) });
    if (licence.unknown) unknowns.push({ code: licence.unknown.code, message: label(licence.unknown.message) });
  }
  if (errors.length) return emit('ERROR', undefined, [...errors, ...failures]);
  if (failures.length) return emit('COMPLETED', 'FAIL', failures);
  if (unknowns.length) return emit('COMPLETED', 'UNKNOWN', unknowns);
  return emit('COMPLETED', 'PASS');
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  process.exitCode = failed('UNEXPECTED', (error as Error).message);
}
