#!/usr/bin/env node
// kaal-plans ready <change-dir> --results <results.json>
// Judges one thing: whether a plan is ready to go, from the Case outcomes an Observer reported.
// One kaal-shares/result@1 on the last line: PASS 0 ready, FAIL 1 a finding, UNKNOWN 2 unobserved evidence, ERROR 3 wrong usage or unreadable input. Reads only; writes no status anywhere.
// Results file: { cases, execution, complete } as an Observer reports them; a missing or failed fact is UNKNOWN.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResult, exitCodeOf, serialize, type Result } from '@kaihacksai/kaal-shares';

type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
type Meta = Record<string, string | string[]>;
interface Element { path: string; rel: string; meta: Meta; body: string }
interface Report { structure: 'ok' | 'not ok'; findings: string[]; blocks: { id: string; role: string; outcome: Outcome }[]; verdict: 'ready' | 'not ready' | 'UNKNOWN'; exit: 0 | 1 }

const list = (value: unknown): string[] => (Array.isArray(value) ? value : typeof value === 'string' && value ? [value] : []);

function parseMeta(text: string): Meta {
  const meta: Meta = {};
  for (const line of text.split(/\r?\n/)) {
    const found = /^([\w-]+):\s*(.*)$/.exec(line.trim());
    if (!found) continue;
    const value = found[2].trim();
    meta[found[1]] = value.startsWith('[') ? value.slice(1, -1).split(',').map((part) => part.trim()).filter(Boolean) : value;
  }
  return meta;
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === 'dist') return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function read(root: string, path: string): Element | undefined {
  const rel = path.slice(root.length + 1).split('\\').join('/');
  const isCase = /\.test\.(ts|mjs|js)$/.test(rel);
  if (!isCase && !rel.endsWith('.md')) return undefined;
  const text = readFileSync(path, 'utf8');
  const front = (isCase ? /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\/\r?\n?([\s\S]*)$/ : /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/).exec(text);
  return { path, rel, meta: front ? parseMeta(front[1]) : {}, body: front ? front[2] : text };
}

function judge(changeDir: string, report: Record<string, unknown>): Report {
  const results = (report.cases ?? {}) as Record<string, unknown>;
  const execution = (report.execution ?? {}) as Record<string, unknown>;
  const whole = report.complete === true;
  const change = resolve(changeDir);
  const root = dirname(dirname(change));
  const elements = walk(root).flatMap((path) => read(root, path) ?? []);
  const inside = (e: Element) => resolve(e.path).startsWith(change + '/') || resolve(e.path).startsWith(change + '\\');
  const guids = new Set(elements.map((e) => String(e.meta.guid ?? '')).filter(Boolean));
  const gaps = elements.filter((e) => inside(e) && /(^|\/)gaps\/[^/]+\.md$/.test(e.rel));
  const blocks = elements.filter((e) => inside(e) && /(^|\/)blocks\/[^/]+\.md$/.test(e.rel));
  const cases = elements.filter((e) => /\.test\.(ts|mjs|js)$/.test(e.rel));
  const findings: string[] = [];

  const changeFile = join(change, 'change.md');
  const planFile = join(change, 'plan.md');
  if (existsSync(changeFile) && existsSync(planFile)) {
    const own = read(root, changeFile)?.meta ?? {};
    const plan = read(root, planFile)?.meta ?? {};
    if (!plan.id || !plan.guid) findings.push('plan.md: no id and guid of its own');
    if (plan.id && plan.id === own.id) findings.push('plan.md: carries the id of the Change');
    if (plan.guid && plan.guid === own.guid) findings.push('plan.md: carries the guid of the Change');
    for (const key of ['status', 'release']) if (key in plan) findings.push(`plan.md: holds ${key}, which belongs to the Change or is derived`);
  }

  for (const gap of gaps) {
    if (!gap.meta.guid) findings.push(`${gap.rel}: no guid`);
    const targets = list(gap.meta.targets);
    if (!targets.length) findings.push(`${gap.rel}: no targets`);
    for (const target of targets) {
      if (!guids.has(target)) findings.push(`${gap.rel}: target ${target} is not an element of this package`);
      // Coverage is existence only: the outcome of a target or gap Case is never consulted, it is RED before the DO.
      else if (!cases.some((c) => list(c.meta.verifies).includes(target))) findings.push(`${gap.rel}: no Case verifies target ${target}`);
    }
    if (!cases.some((c) => inside(c) && list(c.meta.verifies).includes(String(gap.meta.guid ?? '')))) findings.push(`${gap.rel}: no change Case verifies this gap`);
  }

  const reported = blocks.map((block) => {
    if (!block.meta.guid) findings.push(`${block.rel}: no guid`);
    const need = /^\*\*Need:\*\*\s*(\S.*)$/m.exec(block.body);
    const from = /^\*\*From:\*\*\s*(\S.*)$/m.exec(block.body);
    if (!need) findings.push(`${block.rel}: missing **Need:**`);
    if (!from) findings.push(`${block.rel}: missing **From:**`);
    const verifying = cases.filter((c) => list(c.meta.verifies).includes(String(block.meta.guid ?? '')));
    // Evidence is only what the Observer reported: no Case, a missing result or an unknown word is UNKNOWN, never GREEN.
    const seen = verifying.map((c): Outcome => {
      const guid = String(c.meta.guid ?? '');
      const outcome = results[guid];
      // GREEN or RED only as the Observer reported it whole: the Case executed successfully and the report is complete.
      return (outcome === 'GREEN' || outcome === 'RED') && execution[guid] === 'succeeded' && whole ? outcome : 'UNKNOWN';
    });
    const outcome: Outcome = !seen.length || seen.includes('UNKNOWN') && !seen.includes('RED') ? 'UNKNOWN' : seen.includes('RED') ? 'RED' : 'GREEN';
    return { id: String(block.meta.id ?? basename(block.rel, '.md')), role: from ? from[1].trim() : '', outcome };
  });

  const structure = findings.length ? 'not ok' : 'ok';
  const nothingToJudge = !gaps.length && !reported.length;
  const verdict = nothingToJudge ? 'UNKNOWN' : structure === 'ok' && reported.every((b) => b.outcome === 'GREEN') ? 'ready' : 'not ready';
  return { structure, findings, blocks: reported, verdict, exit: verdict === 'ready' ? 0 : 1 };
}

const HELP = `kaal-plans - declare planning content and judge whether a plan is ready.

Usage:
  kaal-plans ready <change-dir> --results <results.json>
  kaal-plans verify <plan.md>
  kaal-plans verify self
  kaal-plans verify standard <template>
  kaal-plans help | --help | -h

ready   Judges the plan of one Change folder from the Case outcomes an Observer reported
        in <results.json> (cases, execution, complete). A missing or failed fact is UNKNOWN.
        Prints one kaal-shares/result@1 as its last line; the structure findings, one outcome
        per block and the verdict are its detail.report. Reads only; it writes no status anywhere.
verify  Judges one plan file on its own, with no Change beside it: its frontmatter has kind: plan and an id and
        a guid of its own, the id is not the id of a Change, and it holds no status and no release. Structure only,
        never readiness. Prints one kaal-shares/result@1: PASS well formed, FAIL with a finding per field.
verify self
        Runs the self-check Cases the Skill ships in cases/ beside scripts/: PASS every expected Case ran and
        passed, FAIL a Case failed, UNKNOWN the Cases are missing or did not all run, ERROR wrong use.
verify standard <template>
        The verifier of a predefined plan. PLANS defines no standard plan yet: UNKNOWN with NO_VERIFIER.
help    Prints this text and exits 0.

Exit codes and the result contract are SHARES': run \`kaal-shares help\`.
`;

// The command speaks the common command contract of SHARES: one result as the last line of stdout, the exit code SHARES gives its outcome.
const TOOL = 'kaal-plans';
const say = (result: Result): number => {
  console.log(serialize(result));
  return exitCodeOf(result);
};
const failed = (code: string, message: string): number => say(createResult({ tool: TOOL, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code, message }] }));
const USAGE = 'Usage: kaal-plans ready <change-dir> --results <results.json> | kaal-plans verify <plan.md|self|standard <template>>';

// The self-check (REQ21): the Cases shipped beside the script, run with Node's test runner on the deployed Skill alone.
const SELF_CASES = ['kaal-plans self: help prints and exits 0', 'kaal-plans self: a well formed plan file is PASS', 'kaal-plans self: an unknown command is ERROR and exits 3'];
function verifySelf(): number {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'cases');
  const file = ['self.test.js', 'self.test.ts'].map((name) => join(dir, name)).find((path) => existsSync(path));
  const expected = SELF_CASES.length;
  const report = (outcome: 'PASS' | 'FAIL' | 'UNKNOWN', diagnostics: { code: string; message: string }[], detail: Record<string, unknown>) =>
    say(createResult({ tool: TOOL, kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics, detail: { expected, ...detail } }));
  if (!file) return report('UNKNOWN', [{ code: 'CASES_MISSING', message: `no self-check Case in ${dir}` }], { passed: 0, failed: 0, skipped: 0, cancelled: 0, missing: SELF_CASES });
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', file], { encoding: 'utf8', env });
  const seen = new Map<string, string>();
  for (const line of run.stdout.split(/\r?\n/)) {
    const found = /^(not )?ok \d+ - (.*?)(?: # (SKIP|TODO)\b.*)?$/.exec(line);
    if (found) seen.set(found[2], found[3] ? 'skipped' : found[1] ? 'failed' : 'passed');
  }
  const count = (state: string) => [...seen.values()].filter((v) => v === state).length;
  const missing = SELF_CASES.filter((title) => !seen.has(title));
  const detail = { passed: count('passed'), failed: count('failed'), skipped: count('skipped'), cancelled: Number(/^# cancelled (\d+)/m.exec(run.stdout)?.[1] ?? 0), missing };
  if (detail.failed > 0 || (run.status !== 0 && seen.size > 0 && detail.skipped === 0 && missing.length === 0)) return report('FAIL', [{ code: 'CASE_FAILED', message: 'a self-check Case failed' }], detail);
  if (missing.length || detail.skipped || detail.cancelled || detail.passed !== expected) return report('UNKNOWN', [{ code: 'CASES_INCOMPLETE', message: `expected ${expected} Cases to pass, ${detail.passed} did` }], detail);
  return report('PASS', [], detail);
}

// A plan file judged alone (REQ20): structure of its frontmatter, never readiness.
function verifyPlan(file: string): number {
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch (error) {
    return failed('PLAN_UNREADABLE', `cannot read ${file}: ${(error as Error).message}`);
  }
  const front = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  const meta = front ? parseMeta(front[1]) : {};
  const findings: string[] = [];
  if (!front) findings.push('no frontmatter');
  else {
    if (meta.kind !== 'plan') findings.push('kind: expected "plan"');
    if (!meta.id) findings.push('no id of its own');
    else if (/^CHG\d+$/.test(String(meta.id))) findings.push(`id ${meta.id} is the id of a Change`);
    if (!meta.guid) findings.push('no guid of its own');
    for (const key of ['status', 'release']) if (key in meta) findings.push(`holds ${key}, which belongs to a Change or is derived`);
  }
  return say(createResult({
    tool: TOOL, kind: 'deterministic', execution: 'COMPLETED', outcome: findings.length === 0 ? 'PASS' : 'FAIL',
    diagnostics: findings.map((message) => ({ code: 'STRUCTURE', message })),
    detail: { file, id: meta.id ?? null, guid: meta.guid ?? null, kind: meta.kind ?? null },
  }));
}

function main(args: string[]): number {
  if (args.length === 1 && ['help', '--help', '-h'].includes(args[0])) {
    process.stdout.write(HELP);
    return 0;
  }
  if (args[0] === 'verify' && args[1] === 'self') return args.length === 2 ? verifySelf() : failed('USAGE', 'Usage: kaal-plans verify self');
  if (args[0] === 'verify' && args[1] === 'standard') {
    if (args.length !== 3) return failed('USAGE', 'Usage: kaal-plans verify standard <template>');
    return say(createResult({ tool: TOOL, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code: 'NO_VERIFIER', message: `PLANS defines no standard plan, so ${args[2]} cannot be verified` }], detail: { template: args[2] } }));
  }
  if (args[0] === 'verify') return args.length === 2 ? verifyPlan(args[1]) : failed('USAGE', 'Usage: kaal-plans verify <plan.md>');
  const [command, changeDir, ...rest] = args;
  const at = rest.indexOf('--results');
  const resultsFile = at >= 0 ? rest[at + 1] : undefined;
  if (command !== 'ready' || !changeDir || !resultsFile || rest.length !== 2 || at !== 0) return failed('USAGE', USAGE);
  if (!existsSync(changeDir) || !statSync(changeDir).isDirectory()) return failed('CHANGE_UNREADABLE', `${changeDir} is not a directory`);
  let results: Record<string, unknown>;
  try {
    const parsed = JSON.parse(readFileSync(resultsFile, 'utf8'));
    if (!parsed || typeof parsed.cases !== 'object' || parsed.cases === null) throw new Error('no "cases" object');
    results = parsed;
  } catch (error) {
    return failed('RESULTS_UNREADABLE', `cannot read results ${resultsFile}: ${(error as Error).message}`);
  }
  const report = judge(changeDir, results);
  // PASS ready; FAIL a finding (the structure is not ok, or a block is RED); UNKNOWN the evidence does not show either way.
  const outcome = report.verdict === 'ready' ? 'PASS' : report.structure !== 'ok' || report.blocks.some((block) => block.outcome === 'RED') ? 'FAIL' : 'UNKNOWN';
  return say(createResult({ tool: TOOL, kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics: report.findings.map((message) => ({ code: 'STRUCTURE', message })), detail: { report } }));
}

process.exitCode = main(process.argv.slice(2));
