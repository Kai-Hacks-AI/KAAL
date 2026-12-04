// Fixture beside the Cases P1 to P3: the checks they share. Each check returns violations; none means conformant.
// The target package is KAAL_PLANS_TARGET (a package directory), by default this package.
// Interim assumption, pending the Change container's supplier (block B2): gaps are files under a `gaps/` folder, prerequisites
// (blocks) under a `blocks/` folder, Cases are `*.test.ts`, and each carries `id`, `guid` in frontmatter and links by guid.
// Reads only: it never runs Git or GitHub and imports nothing outside node:*.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const own = join(import.meta.dirname, '..', '..');
export const target = process.env.KAAL_PLANS_TARGET ?? own;
export const standard = join(own, '13-source', 'skill', 'references', 'plan.md');

export type Meta = Record<string, string | string[]>;
export interface Element { path: string; rel: string; meta: Meta; body: string; kind: 'gap' | 'block' | 'case' | 'other' }

export function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    if (n === 'node_modules' || n === 'dist') return [];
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
    if (!/\.(md|test\.ts)$/.test(rel) || /(^|\/)README\.md$/.test(rel)) return [];
    const text = readFileSync(path, 'utf8');
    const md = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
    const ts = /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\/\r?\n?([\s\S]*)$/.exec(text);
    const m = rel.endsWith('.test.ts') ? ts : md;
    const kind = rel.endsWith('.test.ts') ? 'case' : /(^|\/)gaps\//.test(rel) ? 'gap' : /(^|\/)blocks\//.test(rel) ? 'block' : 'other';
    return [{ path, rel, meta: m ? parseMeta(m[1]) : {}, body: m ? m[2] : text, kind } as Element];
  });
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []);
const isCase = (e: Element) => e.kind === 'case';

const inChange = (e: Element) => e.rel.startsWith('02-changes/');
/** Target Cases live in the solution and verify only targets; change Cases live in the Change and verify gaps and blocks. */
const targetCases = (els: Element[], guid: string) => els.filter((c) => isCase(c) && !inChange(c) && list(c.meta.verifies).includes(guid));
const changeCases = (els: Element[], guid: string) => els.filter((c) => isCase(c) && inChange(c) && list(c.meta.verifies).includes(guid));

/** P1: every gap declares `targets` that exist, and is checkable: each target has a target Case, or a change Case verifies the gap. */
export function p1(pkg = target): string[] {
  const els = elements(pkg); const guids = new Set(els.map((e) => String(e.meta.guid)));
  return els.filter((e) => e.kind === 'gap').flatMap((g) => {
    const t = list(g.meta.targets);
    if (!t.length) return [`${g.rel}: no \`targets\``];
    const out = t.filter((x) => !guids.has(x)).map((x) => `${g.rel}: target ${x} is not an element of this package`);
    if (!changeCases(els, String(g.meta.guid)).length && t.some((x) => !targetCases(els, x).length)) out.push(`${g.rel}: a target has no target Case and no change Case verifies the gap`);
    return out;
  });
}

/** P2: a gap is open: a target Case of its targets is RED, or a change Case on the gap is RED; Cases labelled `regression: true` do not count. */
export function p2(pkg = target): string[] {
  const els = elements(pkg);
  const red = (c: Element) => spawnSync(process.execPath, ['--test', c.path], { encoding: 'utf8' }).status !== 0;
  return els.filter((e) => e.kind === 'gap').flatMap((g) => {
    const cases = [...list(g.meta.targets).flatMap((t) => targetCases(els, t)), ...changeCases(els, String(g.meta.guid))].filter((c) => c.meta.regression !== 'true');
    return cases.some(red) ? [] : [`${g.rel}: no RED Case on the current state (every Case is GREEN, labelled regression or absent)`];
  });
}

/** P3: every prerequisite declares a need and the role it comes from, and no status, solution or owner; a Case verifies it. */
export function p3(pkg = target): string[] {
  const els = elements(pkg);
  return els.filter((e) => e.kind === 'block').flatMap((b) => {
    const out: string[] = [];
    for (const f of ['Need', 'From']) if (!new RegExp(`^\\*\\*${f}:\\*\\*\\s*\\S`, 'm').test(b.body)) out.push(`${b.rel}: missing **${f}:**`);
    for (const f of ['Solution', 'Owner', 'Owned by', 'How', 'Assignee', 'Status', 'Evidence', 'Met when']) if (new RegExp(`^\\*\\*${f}:\\*\\*`, 'mi').test(b.body)) out.push(`${b.rel}: names **${f}:** (a prerequisite only declares a need; its Case carries the evidence)`);
    if (!els.some((c) => isCase(c) && list(c.meta.verifies).includes(String(b.meta.guid)))) out.push(`${b.rel}: no Case verifies this prerequisite`);
    return out;
  });
}
