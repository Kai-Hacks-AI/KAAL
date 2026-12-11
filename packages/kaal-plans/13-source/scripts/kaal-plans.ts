#!/usr/bin/env node
// kaal-plans ready <change-dir> --results <results.json> [--json]
// Judges one thing: whether a plan is ready to go, from the Case outcomes an Observer reported.
// Exit 0 ready, 1 not ready (including UNKNOWN), 2 the tool failed. Reads only; writes no status anywhere.
// Results file: { cases, execution, complete } as an Observer reports them; a missing or failed fact is UNKNOWN.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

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
  kaal-plans ready <change-dir> --results <results.json> [--json]
  kaal-plans help | --help | -h

ready   Judges the plan of one Change folder from the Case outcomes an Observer reported
        in <results.json> (cases, execution, complete). A missing or failed fact is UNKNOWN.
        Prints the structure findings, one outcome per block and the verdict, or the same
        as JSON with --json. Reads only; it writes no status anywhere.
help    Prints this text and exits 0.

Exit codes and the result contract are SHARES': run \`kaal-shares help\`.
`;

function main(args: string[]): number {
  if (args.length === 1 && ['help', '--help', '-h'].includes(args[0])) {
    process.stdout.write(HELP);
    return 0;
  }
  const [command, changeDir, ...rest] = args;
  const json = rest.includes('--json');
  const at = rest.indexOf('--results');
  const resultsFile = at >= 0 ? rest[at + 1] : undefined;
  if (command !== 'ready' || !changeDir || !resultsFile || rest.some((a, i) => a !== '--json' && a !== '--results' && i !== at + 1)) {
    console.error('Usage: kaal-plans ready <change-dir> --results <results.json> [--json]');
    return 2;
  }
  if (!existsSync(changeDir) || !statSync(changeDir).isDirectory()) {
    console.error(`kaal-plans: ${changeDir} is not a directory`);
    return 2;
  }
  let results: Record<string, unknown>;
  try {
    const parsed = JSON.parse(readFileSync(resultsFile, 'utf8'));
    if (!parsed || typeof parsed.cases !== 'object' || parsed.cases === null) throw new Error('no "cases" object');
    results = parsed;
  } catch (error) {
    console.error(`kaal-plans: cannot read results ${resultsFile}: ${(error as Error).message}`);
    return 2;
  }
  const report = judge(changeDir, results);
  if (json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`structure: ${report.structure}`);
    for (const finding of report.findings) console.log(`  ${finding}`);
    for (const block of report.blocks) console.log(`${block.id} (${block.role}): ${block.outcome}`);
    console.log(`verdict: ${report.verdict}`);
  }
  return report.exit;
}

process.exitCode = main(process.argv.slice(2));
