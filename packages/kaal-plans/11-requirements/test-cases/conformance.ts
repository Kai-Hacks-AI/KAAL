// Fixture beside the Cases P1 to P6: the checks they share. Each check returns violations; no violation means conformant.
// The target package is KAAL_PLANS_TARGET (a package directory), by default this package.
// Declares and reads only: it never runs Git or GitHub and imports nothing outside node:*.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const own = join(import.meta.dirname, '..', '..');
export const target = process.env.KAAL_PLANS_TARGET ?? own;
export const standard = join(own, '13-source', 'skill', 'references', 'change.md');

export type Meta = Record<string, string | string[]>;
export interface Element { path: string; rel: string; meta: Meta; body: string; kind: 'gap' | 'block' | 'plan' | 'case' | 'solution' | 'change-other' }

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SOLUTION = ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations', '15-defects'];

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

export function read(path: string, rel: string): Element {
  const text = readFileSync(path, 'utf8');
  let meta: Meta = {}; let body = text;
  const md = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  const ts = /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\/\r?\n?([\s\S]*)$/.exec(text);
  if (path.endsWith('.test.ts') && ts) { meta = parseMeta(ts[1]); body = ts[2]; }
  else if (path.endsWith('.md') && md) { meta = parseMeta(md[1]); body = md[2]; }
  const parts = rel.split('/');
  const inChange = parts[0] === '02-changes';
  const kind = !inChange ? 'solution'
    : parts[2] === 'gaps' ? 'gap' : parts[2] === 'blocks' && path.endsWith('.md') ? 'block'
    : path.endsWith('.test.ts') ? 'case' : parts[2] === 'plan.md' ? 'plan' : 'change-other';
  return { path, rel, meta, body, kind: path.endsWith('.test.ts') && parts[0] !== '02-changes' ? 'case' : kind };
}

/** Elements: md and .test.ts files of the Change and the solution folders (not READMEs, not rehearsals). */
export function elements(pkg = target): Element[] {
  return walk(pkg)
    .map((p) => ({ p, rel: relative(pkg, p).split('\\').join('/') }))
    .filter(({ rel }) => (rel.startsWith('02-changes/') || SOLUTION.some((d) => rel.startsWith(d + '/'))) && /\.(md|test\.ts)$/.test(rel) && !/(^|\/)README\.md$/.test(rel))
    .map(({ p, rel }) => read(p, rel));
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []);
const isCase = (e: Element) => e.rel.endsWith('.test.ts');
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

/** P2: the Case of every gap is RED on the current state, or the gap says \`regression: true\`. */
export function p2(pkg = target): string[] {
  const els = elements(pkg); const cases = caseByGuid(els);
  return els.filter((e) => e.kind === 'gap' && e.meta.regression !== 'true').flatMap((g) =>
    list(g.meta.case).filter((c) => cases.has(c)).flatMap((c) => {
      const run = spawnSync(process.execPath, ['--test', cases.get(c)!.path], { encoding: 'utf8' });
      return run.status === 0 ? [`${g.rel}: its Case is GREEN on the current state and the gap is not labelled regression`] : [];
    }));
}

/** P3: every block has need, why and met-when; it names no solution or owner; it links a Case that verifies it. */
export function p3(pkg = target): string[] {
  const els = elements(pkg);
  return els.filter((e) => e.kind === 'block').flatMap((b) => {
    const out: string[] = [];
    for (const f of ['Need', 'Why', 'Met when']) if (!new RegExp(`^\\*\\*${f}:\\*\\*\\s*\\S`, 'm').test(b.body)) out.push(`${b.rel}: missing **${f}:**`);
    for (const f of ['Solution', 'Owner', 'Owned by', 'How', 'Assignee']) if (new RegExp(`^\\*\\*${f}:\\*\\*`, 'mi').test(b.body)) out.push(`${b.rel}: names **${f}:** (a block is a need, not a solution)`);
    const verifying = els.filter((c) => isCase(c) && list(c.meta.verifies).includes(String(b.meta.guid)));
    if (!verifying.length) out.push(`${b.rel}: no Case verifies this block`);
    return out;
  });
}

/** P4: no Change content outside 02-changes; no change talk in the solution folders. */
export function p4(pkg = target): string[] {
  const out: string[] = [];
  for (const p of walk(pkg)) {
    const rel = relative(pkg, p).split('\\').join('/');
    if (rel.startsWith('02-changes/') || rel.startsWith('20-learnings/')) continue;
    if (/(^|\/)(gaps|blocks)\//.test(rel) || /(^|\/)plan\.md$/.test(rel)) out.push(`${rel}: Change content outside 02-changes`);
    else if (SOLUTION.some((d) => rel.startsWith(d + '/')) && rel.endsWith('.md')) {
      const talk = /\bC\d+\b|\bBLOCKED\b|\bthis Change\b|\bPLAN\b/.exec(readFileSync(p, 'utf8').replace(/^---[\s\S]*?\n---\n/, ''));
      if (talk) out.push(`${rel}: change talk ("${talk[0]}") in a solution folder`);
    }
  }
  return out;
}

/** P5: target Cases live in the solution's test-cases; change-only Cases live in the Change and verify only blocks and gaps. */
export function p5(pkg = target): string[] {
  const els = elements(pkg); const kindOf = new Map(els.map((e) => [String(e.meta.guid), e.kind]));
  return els.filter(isCase).flatMap((c) => {
    const verified = list(c.meta.verifies).map((g) => kindOf.get(g));
    if (c.rel.startsWith('02-changes/')) return verified.some((k) => k === 'solution') ? [`${c.rel}: a Case inside the Change verifies a solution element (a target Case belongs in test-cases)`] : [];
    return verified.some((k) => k === 'block' || k === 'gap') ? [`${c.rel}: a Case inside the solution verifies a block or gap (a change-only Case belongs in the Change)`] : [];
  });
}

/** P6: every element has id and a v4 guid; guids are unique. */
export function p6(pkg = target): string[] {
  const els = elements(pkg); const seen = new Map<string, string>(); const out: string[] = [];
  for (const e of els) {
    if (!e.meta.id) out.push(`${e.rel}: no id`);
    const g = String(e.meta.guid ?? '');
    if (!GUID.test(g)) out.push(`${e.rel}: ${g ? 'guid is not a random UUID' : 'no guid'}`);
    else if (seen.has(g)) out.push(`${e.rel}: guid repeats ${seen.get(g)}`); else seen.set(g, e.rel);
  }
  return out;
}
