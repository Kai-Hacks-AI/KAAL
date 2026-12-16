// Fixture beside the Cases P1 to P5: the checks they share. Each check returns violations; none means conformant.
// The target package is KAAL_PLANS_TARGET (a package directory), by default this package.
// Interim assumption, pending the Change container's supplier (block B2): gaps are files under a `gaps/` folder, prerequisites
// (blocks) under a `blocks/` folder, Cases are `*.test.ts`, `*.test.mjs` or `*.test.js`, and each carries `id`, `guid` in frontmatter and links by guid.
// Reads only: it never runs Git or GitHub and imports nothing outside node:*.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// The report PLANS gives as the detail of the one result it prints: the last line of standard output (SHARES result@1).
export const reported = (stdout: string) => JSON.parse(stdout.trim().split('\n').at(-1)!).detail.report;
export const own = join(import.meta.dirname, '..');
export const target = process.env.KAAL_PLANS_TARGET ?? own;
export const standard = join(own, '13-source', 'skills', 'kaal-plans', 'references', 'plan.md');

export type Meta = Record<string, string | string[]>;
export interface Element { path: string; rel: string; meta: Meta; body: string; kind: 'gap' | 'block' | 'case' | 'other' }

export function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    if (n === 'node_modules' || n === 'dist' || n === 'fixtures') return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function parseMeta(text: string): Meta {
  const meta: Meta = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^([\w-]+):\s*(.*)$/.exec(line.trim());
    if (!m) continue;
    const v = m[2].trim();
    meta[m[1]] = v.startsWith('[') ? v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : v;
  }
  return meta;
}

export function elements(pkg = target): Element[] {
  return walk(pkg).flatMap((path) => {
    const rel = relative(pkg, path).split('\\').join('/');
    if (!/\.(md|test\.(ts|mjs|js))$/.test(rel) || /(^|\/)README\.md$/.test(rel)) return [];
    const text = readFileSync(path, 'utf8');
    const md = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
    const ts = /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\/\r?\n?([\s\S]*)$/.exec(text);
    const caseFile = /\.test\.(ts|mjs|js)$/.test(rel);
    const m = caseFile ? ts : md;
    const kind = caseFile ? 'case' : /(^|\/)gaps\//.test(rel) ? 'gap' : /(^|\/)blocks\//.test(rel) ? 'block' : 'other';
    return [{ path, rel, meta: m ? parseMeta(m[1]) : {}, body: m ? m[2] : text, kind } as Element];
  });
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []);
const isCase = (e: Element) => e.kind === 'case';

const inChange = (e: Element) => e.rel.startsWith('02-changes/');
/** Target Cases live in the solution and verify only targets; change Cases live in the Change and verify gaps and blocks. */
const targetCases = (els: Element[], guid: string) => els.filter((c) => isCase(c) && !inChange(c) && list(c.meta.verifies).includes(guid));
const changeCases = (els: Element[], guid: string) => els.filter((c) => isCase(c) && inChange(c) && list(c.meta.verifies).includes(guid));
// A Case runs in a fresh test run: the parent's NODE_TEST_CONTEXT would make `--test` behave as a child and hide failures.
const outcome = (c: Element) => {
  const { NODE_TEST_CONTEXT: _drop, ...env } = process.env;
  return spawnSync(process.execPath, ['--test', c.path], { encoding: 'utf8', env: { ...env, KAAL_PLANS_NESTED: '1' } }).status;
};
const runs = (c: Element) => outcome(c) === 0;

/** Why a gap is open (empty: closed). For use by a gap's change Case: it is RED while a target has no target Case or a target Case is RED. */
export function gapOpen(gapGuid: string, pkg = target): string[] {
  const els = elements(pkg); const gap = els.find((e) => e.kind === 'gap' && e.meta.guid === gapGuid);
  if (!gap) return [`no gap ${gapGuid}`];
  return list(gap.meta.targets).flatMap((t) => {
    const cases = targetCases(els, t);
    if (!cases.length) return [`target ${t} has no target Case`];
    return cases.filter((c) => !runs(c)).map((c) => `target Case ${c.rel} is RED`);
  });
}

/** P1: every gap declares targets that exist and has its own change Case in the Change (a Case beside it, verifies the gap). */
export function p1(pkg = target): string[] {
  const els = elements(pkg); const guids = new Set(els.map((e) => String(e.meta.guid)));
  return els.filter((e) => e.kind === 'gap').flatMap((g) => {
    const t = list(g.meta.targets);
    const out = t.length ? t.filter((x) => !guids.has(x)).map((x) => `${g.rel}: target ${x} is not an element of this package`) : [g.rel + ': no targets'];
    if (!changeCases(els, String(g.meta.guid)).length) out.push(`${g.rel}: no change Case verifies this gap`);
    return out;
  });
}

/** P2: PLANS reads the outcome of every gap's change Case as evidence. GREEN or RED is read, never a finding: what closing a gap means is CHANGES'. A change Case that reports no outcome (crash or no run) is a finding. */
export function p2(pkg = target): string[] {
  if (process.env.KAAL_PLANS_NESTED) return []; // a gap Case runs target Cases, among them P2: do not recurse
  const els = elements(pkg);
  return els.filter((e) => e.kind === 'gap').flatMap((g) =>
    changeCases(els, String(g.meta.guid)).filter((c) => ![0, 1].includes(outcome(c) ?? -1)).map((c) => `${c.rel}: reports no outcome, so ${g.rel} has no evidence to read`));
}

/** P3: every prerequisite declares a need and the role it comes from, and no status, solution or owner; a Case verifies it. */
export function p3(pkg = target): string[] {
  const els = elements(pkg);
  return els.filter((e) => e.kind === 'block').flatMap((b) => {
    const out: string[] = [];
    for (const f of ['Need', 'From']) if (!new RegExp(`^\\*\\*${f}:\\*\\*\\s*\\S`, 'm').test(b.body)) out.push(`${b.rel}: missing **${f}:**`);
    for (const f of ['status', 'owner', 'solution', 'evidence', 'verifiedBy']) if (f in b.meta) out.push(`${b.rel}: names ${f} in its frontmatter (a prerequisite declares only a need and knows nothing about Cases)`);
    for (const f of ['Solution', 'Owner', 'Owned by', 'How', 'Assignee', 'Status', 'Evidence', 'Met when']) if (new RegExp(`^\\*\\*${f}:\\*\\*`, 'mi').test(b.body)) out.push(`${b.rel}: names **${f}:** (a prerequisite only declares a need; its Case carries the evidence)`);
    if (!els.some((c) => isCase(c) && list(c.meta.verifies).includes(String(b.meta.guid)))) out.push(`${b.rel}: no Case verifies this prerequisite`);
    return out;
  });
}

/** The context of an element: why (intent), what (requirements), where (architecture) or change (a gap or a block). */
const contextOf = (e: Element): string => e.kind === 'gap' || e.kind === 'block' ? 'change'
  : e.rel.startsWith('10-intent/') ? 'why' : e.rel.startsWith('11-requirements/') && !isCase(e) ? 'what' : e.rel.startsWith('12-architecture/') ? 'where' : 'other';

/** P9: a Case points at several targets only in one context and only in its own package. */
export function p9(pkg = target): string[] {
  const els = elements(pkg); const byGuid = new Map(els.map((e) => [String(e.meta.guid), e]));
  return els.filter(isCase).flatMap((c) => {
    const targets = list(c.meta.verifies);
    const foreign = targets.filter((g) => !byGuid.has(g)).map((g) => `${c.rel}: verifies ${g}, which is not an element of this package`);
    const contexts = new Set(targets.filter((g) => byGuid.has(g)).map((g) => contextOf(byGuid.get(g) as Element)));
    return contexts.size > 1 ? [...foreign, `${c.rel}: verifies targets of more than one context (${[...contexts].join(', ')})`] : foreign;
  });
}
