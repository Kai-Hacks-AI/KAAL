// The protection register: reads `guards.json` declarations and reports facts. It executes nothing and judges nothing.
// OS, Git and GitHub work is not done here; files are read through the runtime's own file API only.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

export const DECLARATION = 'guards.json';
export const SKIPPED_FOLDERS: readonly string[] = ['node_modules', '.git', 'dist'];

export type Check = { id: string; kind: string; ref: string };
export type Unknown = 'UNKNOWN';
export type Point = {
  id: string;
  subject: string;
  at: string;
  checks: Check[];
  declared: true;
  declaredActive: boolean;
  wired: boolean;
  wiring: { file: string; read: boolean; referenced: boolean }[];
  active: boolean | Unknown;
  demonstrated: boolean | Unknown;
  live: Unknown;
  source: string;
};
export type Problem = { file: string; message: string };
export type Register = {
  root: string;
  points: Point[];
  problems: Problem[];
  skipped: string[];
  declarations: string[];
  referencedUndeclared: { id: string; file: string }[];
};

const posix = (p: string) => p.split(sep).join('/');
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

function find(root: string, dir: string, out: { declarations: string[]; skipped: string[] }): void {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    let stat;
    try { stat = statSync(full); } catch { continue; }
    if (stat.isDirectory()) {
      if (SKIPPED_FOLDERS.includes(name)) out.skipped.push(posix(relative(root, full)));
      else find(root, full, out);
    } else if (name === DECLARATION) out.declarations.push(full);
  }
}

function readJson(file: string): { value?: unknown; error?: string } {
  let text: string;
  try { text = readFileSync(file, 'utf8'); } catch { return { error: 'cannot be read' }; }
  try { return { value: JSON.parse(text) }; } catch { return { error: 'is not valid JSON' }; }
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text: string, id: string) => new RegExp(`(?<![\\w.-])${escape(id)}(?![\\w.-])`).test(text);

// Evidence is a consumer record: an object or a list of objects, each naming a `point` and an `observed` fact.
function observed(file: string, id: string, facts: Record<string, boolean>, problems: Problem[], root: string): boolean | Unknown {
  const { value, error } = readJson(file);
  if (error) { problems.push({ file: posix(relative(root, file)), message: `evidence ${error}` }); return 'UNKNOWN'; }
  const records = (Array.isArray(value) ? value : [value]).filter((r): r is Record<string, unknown> => !!r && typeof r === 'object');
  const seen = new Set<boolean>();
  for (const r of records) {
    if (r.point === id && typeof r.observed === 'string' && r.observed in facts) seen.add(facts[r.observed]);
  }
  return seen.size === 1 ? [...seen][0] : 'UNKNOWN';
}

export function readRegister(rootInput: string): Register {
  const root = resolve(rootInput);
  const problems: Problem[] = [];
  const found = { declarations: [] as string[], skipped: [] as string[] };
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    problems.push({ file: '.', message: 'the folder to read does not exist' });
    return { root, points: [], problems, skipped: [], declarations: [], referencedUndeclared: [] };
  }
  find(root, root, found);
  const points: Point[] = [];
  const owners = new Map<string, string>();
  const references: { id: string; file: string }[] = [];
  const readWiring = new Map<string, string | undefined>();
  for (const decl of found.declarations) {
    const rel = posix(relative(root, decl));
    const { value, error } = readJson(decl);
    if (error) { problems.push({ file: rel, message: `the declaration ${error}` }); continue; }
    const list = (value as { points?: unknown } | null)?.points;
    if (!Array.isArray(list)) { problems.push({ file: rel, message: 'the declaration has no "points" list' }); continue; }
    list.forEach((raw, index) => {
      const p = raw as Record<string, unknown>;
      const where = `point ${index + 1}${typeof p?.id === 'string' ? ` (${p.id})` : ''}`;
      const bad = (m: string) => problems.push({ file: rel, message: `${where}: ${m}` });
      if (!p || typeof p !== 'object') return bad('is not an object');
      if (typeof p.id !== 'string' || p.id === '') return bad('has no id');
      if (typeof p.subject !== 'string' || p.subject === '') return bad('has no subject');
      if (typeof p.at !== 'string' || p.at === '') return bad('has no "at" (where it applies)');
      const checks = p.checks === undefined ? [] : p.checks;
      if (!Array.isArray(checks) || checks.some((c) => !c || typeof c.id !== 'string' || typeof c.kind !== 'string' || typeof c.ref !== 'string')) return bad('has a check without id, kind and ref');
      if (p.active !== undefined && typeof p.active !== 'boolean') return bad('"active" is not true or false');
      for (const key of ['wiring', 'activation', 'demonstration']) if (p[key] !== undefined && !isStrings(p[key])) return bad(`"${key}" is not a list of paths`);
      const earlier = owners.get(p.id);
      if (earlier) return bad(`duplicate id, already declared in ${earlier}`);
      owners.set(p.id, rel);
      const dir = dirname(decl);
      const wiring = ((p.wiring as string[] | undefined) ?? []).map((w) => {
        const file = resolve(dir, w);
        if (!readWiring.has(file)) {
          let text: string | undefined;
          try { text = readFileSync(file, 'utf8'); } catch { problems.push({ file: posix(relative(root, file)), message: `wiring file cannot be read (declared by ${p.id})` }); }
          readWiring.set(file, text);
          if (text !== undefined) for (const m of text.matchAll(/protection\s+([\w.-]+)/g)) references.push({ id: m[1], file: posix(relative(root, file)) });
        }
        const text = readWiring.get(file);
        return { file: posix(relative(root, file)), read: text !== undefined, referenced: text !== undefined && mentions(text, p.id as string) };
      });
      const evidence = (key: string, facts: Record<string, boolean>): boolean | Unknown => {
        const results = ((p[key] as string[] | undefined) ?? []).map((f) => observed(resolve(dir, f), p.id as string, facts, problems, root));
        const known = new Set(results.filter((r) => r !== 'UNKNOWN'));
        return known.size === 1 ? ([...known][0] as boolean) : 'UNKNOWN';
      };
      points.push({
        id: p.id, subject: p.subject, at: p.at,
        checks: (checks as Check[]).map((c) => ({ id: c.id, kind: c.kind, ref: c.ref })),
        declared: true,
        declaredActive: p.active === true,
        wired: wiring.some((w) => w.referenced),
        wiring,
        active: evidence('activation', { active: true, inactive: false }),
        demonstrated: evidence('demonstration', { protected: true, unprotected: false }),
        live: 'UNKNOWN',
        source: rel,
      });
    });
  }
  points.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const referencedUndeclared = references
    .filter((r) => !owners.has(r.id))
    .filter((r, i, all) => all.findIndex((x) => x.id === r.id && x.file === r.file) === i)
    .sort((a, b) => (a.id + a.file < b.id + b.file ? -1 : 1));
  problems.sort((a, b) => (a.file + a.message < b.file + b.message ? -1 : 1));
  return { root, points, problems, skipped: found.skipped.sort(), declarations: found.declarations.map((d) => posix(relative(root, d))), referencedUndeclared };
}

export function tracePoints(register: Register, check: string): Point[] {
  return register.points.filter((p) => p.checks.some((c) => c.id === check));
}
