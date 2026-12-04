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
const caseByGuid = (els: Element[]) => new Map(els.filter(isCase).map((e) => [String(e.meta.guid), e]));

/** P1: every gap links by guid a Case that resolves it. */
export function p1(pkg = target): string[] {
  const els = elements(pkg); const cases = caseByGuid(els);
  return els.filter((e) => e.kind === 'gap').flatMap((g) => {
    const link = list(g.meta.case);
    if (!link.length) return [`${g.rel}: no \`case\` guid`];
    return link.filter((c) => !cases.has(c)).map((c) => `${g.rel}: case ${c} is not a Case of this package`);
  });
}

/** P2: the Case of every gap is RED on the current state, or the gap says `regression: true`. */
export function p2(pkg = target): string[] {
  const els = elements(pkg); const cases = caseByGuid(els);
  return els.filter((e) => e.kind === 'gap' && e.meta.regression !== 'true').flatMap((g) =>
    list(g.meta.case).filter((c) => cases.has(c)).flatMap((c) => {
      const run = spawnSync(process.execPath, ['--test', cases.get(c)!.path], { encoding: 'utf8' });
      return run.status === 0 ? [`${g.rel}: its Case is GREEN on the current state and the gap is not labelled regression`] : [];
    }));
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
