#!/usr/bin/env node
// kaal-releases composition <release-dir>: is the declared composition of a Release well formed? Reads only release.md.
// kaal-releases route --root <main-checkout> --from <branch> --into <branch> [--sync] <path>...: does a delivery fit the routes its paths declare? Reads only the release.conf files under the root.
// kaal-releases next --root <package>: which versions may the next release have? Derived from the `version` fields of the release records under <package>/02-releases; reads files only.
// kaal-releases status --root <package> --report <file>: where does each release stand? Derived from the observed results (a supplied Observer report) of the Cases that verify the release.
// kaal-releases check <tag|referenced|outstanding> --root <package> --release <guid> [--tags <file>|--report <file>]: one Release Case's verdict from its explicit evidence. Files only.
// The result, exit codes and help are the common KAAL command contract of SHARES; nothing else is imported.
import { lstatSync, readdirSync, readFileSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

type Diagnostic = { code: string; message: string };

const SPEC = {
  command: 'kaal-releases',
  purpose: 'declare a Release: its identity, version and composition',
  usage: 'kaal-releases composition <release-dir> | kaal-releases route --root <main-checkout> --from <branch> --into <branch> [--sync] <path>... | kaal-releases next --root <package> | kaal-releases status --root <package> --report <file> | kaal-releases check <tag|referenced|outstanding> --root <package> --release <guid> [--tags <file>] [--report <file>]',
  examples: ['kaal-releases composition release/', 'kaal-releases next --root .', 'kaal-releases route --root . --from wire/x --into main .github/workflows/a.yml'],
};

type Deliverable = { name: string; version: string };
type Problem = { deliverable: string; reason: string };

// Writes the whole text to stdout before returning: a pipe takes 64 KiB at a time, and exiting with output still buffered cuts the result (CHG14).
const writeAll = (text: string): void => {
  const bytes = Buffer.from(text);
  for (let done = 0; done < bytes.length; ) {
    try {
      done += writeSync(1, bytes, done);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EAGAIN') throw error;
    }
  }
};

const emit = (input: Parameters<typeof createResult>[0]): never => {
  const result = createResult(input);
  writeAll(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
};

function frontmatter(text: string): Record<string, string> {
  const head = /^(?:\/\*)?---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const out: Record<string, string> = {};
  for (const line of head.split(/\r?\n/)) {
    const m = /^([A-Za-z_-]+):\s*(.*)$/.exec(line);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function composition(dir: string): void {
  const tool = 'kaal-releases composition';
  let text: string;
  try {
    text = readFileSync(join(dir, 'release.md'), 'utf8');
  } catch {
    return unknown('RELEASE_UNREADABLE', 'release.md is missing or unreadable, so nothing can be concluded');
  }
  const fm = frontmatter(text);
  const version = fm.version ?? '';
  const raw = (fm.contents ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
  if (version === '') return unknown('VERSION_MISSING', 'the Release declares no version');
  if (raw.length === 0) return unknown('CONTENTS_MISSING', 'the Release declares no deliverables');

  const contents: Deliverable[] = [];
  const problems: Problem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    const at = entry.lastIndexOf('@');
    const name = at > 0 ? entry.slice(0, at) : entry;
    const v = at > 0 ? entry.slice(at + 1) : '';
    if (v === '') {
      problems.push({ deliverable: name, reason: 'the deliverable declares no version' });
      continue;
    }
    if (seen.has(name)) {
      problems.push({ deliverable: name, reason: 'the deliverable is listed more than once' });
      continue;
    }
    seen.add(name);
    contents.push({ name, version: v });
  }
  const diagnostics: Diagnostic[] = problems.map((p) => ({ code: 'COMPOSITION_PROBLEM', message: `${p.deliverable}: ${p.reason}` }));
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: problems.length === 0 ? 'PASS' : 'FAIL', diagnostics, detail: { version, contents, problems } });

  function unknown(code: string, message: string): never {
    return emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code, message }] });
  }
}

// ---- route: a delivery travels the route its paths declare (REQ3) ----

type Config = { dir: string; file: string; routes: string[][] };
type Verdict = { path: string; config: string | null; route: string[] | string[][] | null; verdict: 'fits' | 'ungoverned' | 'refused'; reason?: string };

/** A shipping route ends at main; a SYNC route starts at main (and does not end there). */
const kindOf = (steps: string[]): 'shipping' | 'sync' | 'invalid' =>
  steps[steps.length - 1] === 'main' ? 'shipping' : steps[0] === 'main' ? 'sync' : 'invalid';

/** A step matches a branch: `any` matches every branch, otherwise a glob where `*` is any run of characters. */
/** The step a folder's first route config rides (Owner): it has no config yet to name a route. */
const FIRST_CONFIG_STEP = 'wire/*';

/** Exactly `<folder>/.kaal/config/release.conf`, and not yet on main. */
function isFirstConfig(root: string, path: string): boolean {
  if (!/(^|\/)\.kaal\/config\/release\.conf$/.test(path)) return false;
  try {
    lstatSync(join(root, path));
    return false;
  } catch {
    return true;
  }
}

function stepMatches(step: string, branch: string): boolean {
  if (step === 'any') return true;
  const re = new RegExp('^' + step.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  return re.test(branch);
}

/**
 * Every route config under the main checkout, as folder (posix, '' for the root) and its steps; problems name what cannot be read.
 * Fail closed: a symlink anywhere on the config location (`.kaal`, `.kaal/config`, `release.conf`) is a problem, whatever it points to,
 * so a config can never be read from outside the authoritative checkout. Other symlinks are never followed.
 */
function readConfigs(root: string): { configs: Config[]; problems: string[] } {
  const configs: Config[] = [];
  const problems: string[] = [];
  const walk = (dir: string): void => {
    let entries;
    try {
      entries = readdirSync(join(root, dir), { withFileTypes: true });
    } catch {
      problems.push(`${dir || '.'}: the main checkout is unreadable`);
      return;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const here = dir === '' ? entry.name : `${dir}/${entry.name}`;
      if (entry.name === '.kaal') {
        readConfig(here, dir);
        // A folder below a .kaal folder (for example .kaal/changes/<cap>) may carry its own config: real directories are walked, never symlinks, and never the config folder itself.
        if (entry.isDirectory()) {
          try {
            for (const inner of readdirSync(join(root, here), { withFileTypes: true })) if (inner.isDirectory() && inner.name !== 'config') walk(`${here}/${inner.name}`);
          } catch {
            problems.push(`${here}: cannot be listed`);
          }
        }
        continue;
      }
      if (entry.isDirectory()) walk(here);
    }
  };
  const readConfig = (kaal: string, folder: string): void => {
    const config = `${kaal}/config`;
    const file = `${config}/release.conf`;
    for (const part of [kaal, config, file]) {
      let stat;
      try {
        stat = lstatSync(join(root, part));
      } catch {
        return; // nothing declared here (a .kaal folder without a route config)
      }
      if (stat.isSymbolicLink()) {
        problems.push(`${part}: a symlink on the route config location, refused so a config is never read from outside the checkout`);
        return;
      }
    }
    let text: string;
    try {
      text = readFileSync(join(root, file), 'utf8');
    } catch {
      problems.push(`${file}: the route config is unreadable`);
      return;
    }
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l !== '' && !l.startsWith('#'));
    const routes = lines.map((line) => line.split('->').map((x) => x.trim()));
    // A route is a shipping route (ends at main, names main nowhere else) or a SYNC route (starts at main, names main nowhere else).
    const valid = (steps: string[]): boolean =>
      steps.length >= 2 && steps.every((x) => x !== '') && (kindOf(steps) === 'shipping' ? !steps.slice(0, -1).includes('main') : kindOf(steps) === 'sync' && !steps.slice(1).includes('main'));
    if (routes.length === 0 || !routes.every(valid)) {
      problems.push(`${file}: every route is one line of steps that ends at main (a shipping route) or starts at main (a SYNC route)`);
      return;
    }
    configs.push({ dir: folder, file, routes });
  };
  try {
    if (!lstatSync(root).isDirectory()) throw new Error('not a directory');
  } catch {
    return { configs, problems: [`${root}: the main checkout is unreadable`] };
  }
  walk('');
  return { configs, problems };
}

/** The nearest config at or above a folder, or none. */
function nearest(configs: Config[], dir: string, strictlyAbove = false): Config | undefined {
  let d = strictlyAbove ? parentOf(dir) : dir;
  for (;;) {
    const hit = configs.find((c) => c.dir === d);
    if (hit) return hit;
    if (d === '') return undefined;
    d = parentOf(d);
  }
}
const parentOf = (d: string): string => (d.includes('/') ? d.slice(0, d.lastIndexOf('/')) : '');

/** `inner` keeps every step of `outer`, in order: it only tightens. */
function tightens(outer: string[], inner: string[]): boolean {
  let at = 0;
  for (const step of inner) if (step === outer[at]) at++;
  return at === outer.length;
}

/** A nested config only tightens: each ancestor route is tightened by a route of the nested config, and each nested route tightens a route of the ancestor, so an added route can never be more permissive. */
const tightensAll = (outer: string[][], inner: string[][]): boolean => outer.every((o) => inner.some((i) => tightens(o, i))) && inner.every((i) => outer.some((o) => tightens(o, i)));

function route(argv: string[]): void {
  const tool = 'kaal-releases route';
  const flags: Record<string, string> = {};
  const paths: string[] = [];
  let sync = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--sync') sync = true;
    else if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[++i] ?? '';
    else paths.push(argv[i]);
  }
  const { root, into } = flags;
  // --sync is a fact the consumer established from Git (the head is main's tip merged in, nothing else): the source is main for the hop.
  const from = sync ? 'main' : flags.from;
  if (!root || !from || !into) return usage();
  const unknown = (diagnostics: Diagnostic[]): never => emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics });
  if (paths.length === 0) return unknown([{ code: 'NO_PATHS', message: 'no changed path is given, so nothing can be concluded' }]);

  const { configs, problems } = readConfigs(root);
  for (const c of configs) {
    const outer = nearest(configs, c.dir, true);
    if (outer && !tightensAll(outer.routes, c.routes)) {
      problems.push(`${c.file}: weakens ${outer.file}, a nested config keeps every step of its ancestor`);
    }
  }
  if (problems.length > 0) return unknown(problems.map((message) => ({ code: 'CONFIG_PROBLEM', message })));

  // Only the steps of shipping routes are reserved; the destination of a SYNC route is not (a SYNC carries no content of its own).
  const shipping = (c: Config): string[][] => c.routes.filter((r) => kindOf(r) === 'shipping');
  const reserved = [...new Set(configs.flatMap((c) => shipping(c).flat()).filter((s) => s !== 'any' && s !== 'main'))];
  // An explicit SYNC carries no content of its own: it is judged against the SYNC routes only and the reservation of shipping steps, which guards what ships through them, does not apply to its target.
  const touched = sync ? [] : reserved.filter((s) => stepMatches(s, from) || stepMatches(s, into));
  const verdicts: Verdict[] = paths.map((raw) => {
    const path = raw.split('\\').join('/').replace(/^\.\//, '');
    if (sync && into === 'main') return { path, config: null, route: null, verdict: 'refused', reason: 'a SYNC is never delivered into main' };
    const config = nearest(configs, parentOf(path));
    if (!config && !sync && isFirstConfig(root, path) && stepMatches(FIRST_CONFIG_STEP, from) && into === 'main') {
      // The first route config of a folder (not on main, governed by no config) rides wire/*: its routes then govern the folder. An existing config, or any config an ancestor governs, never reaches here.
      return { path, config: null, route: null, verdict: 'fits', reason: `first route config of its folder, riding ${FIRST_CONFIG_STEP}` };
    }
    if (!config) {
      return touched.length === 0
        ? { path, config: null, route: null, verdict: 'ungoverned' }
        : { path, config: null, route: null, verdict: 'refused', reason: `ungoverned path on reserved step ${touched.join(', ')}` };
    }
    const own = new Set(shipping(config).flat());
    const foreign = touched.filter((s) => !own.has(s));
    if (foreign.length > 0) return { path, config: config.file, route: config.routes, verdict: 'refused', reason: `reserved step ${foreign.join(', ')} does not belong to its route` };
    // An explicit SYNC is judged against SYNC routes only: a shipping route (`any -> wire/* -> main`) can never answer it.
    const hop = config.routes.filter((steps) => !sync || kindOf(steps) === 'sync').some((steps) => steps.some((s, i) => i < steps.length - 1 && stepMatches(s, from) && stepMatches(steps[i + 1], into)));
    return hop
      ? { path, config: config.file, route: config.routes, verdict: 'fits' }
      : { path, config: config.file, route: config.routes, verdict: 'refused', reason: `${sync ? 'a SYNC from main' : `${from}`} -> ${into} is not a hop of ${config.routes.map((r) => r.join(' -> ')).join(' | ')}` };
  });
  const refused = verdicts.filter((v) => v.verdict === 'refused');
  const diagnostics: Diagnostic[] = refused.map((v) => ({ code: 'ROUTE_REFUSED', message: `${v.path}: ${v.reason}` }));
  // One delivery is one envelope with one complete route: the governed paths of a delivery share the routes of their configs (a set of distinct lines, each with its steps in order: a repeated line adds nothing), even where one hop coincides. A SYNC carries no content of its own and is outside the rule.
  const signature = (routes: string[][]): string => [...new Set(routes.map((r) => r.join(' -> ')))].sort().join(' | ');
  const byRoute = new Map<string, string[]>();
  if (!sync) for (const v of verdicts) if (v.route) byRoute.set(signature(v.route as string[][]), [...(byRoute.get(signature(v.route as string[][])) ?? []), v.path]);
  if (byRoute.size > 1) diagnostics.push({ code: 'DELIVERY_MIXED_ROUTES', message: `one delivery carries paths of ${byRoute.size} different complete routes, each needs its own delivery: ${[...byRoute].map(([route, ps]) => `${ps.join(', ')} (${route})`).join('; ')}` });
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: refused.length === 0 && byRoute.size <= 1 ? 'PASS' : 'FAIL', diagnostics, detail: { from, into, sync, reserved, routes: [...byRoute.keys()], paths: verdicts } });
}

// ---- next: the legal next versions, derived from the release records (REQ9) ----

type Version = { major: number; minor: number; patch: number; pre: { id: string; n: number } | null };

function parseVersion(text: string): Version | null {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([A-Za-z]+)\.(\d+))?$/.exec(text);
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] === undefined ? null : { id: m[4], n: +m[5] } };
}

function compareVersions(a: Version, b: Version): number {
  for (const k of ['major', 'minor', 'patch'] as const) if (a[k] !== b[k]) return a[k] - b[k];
  if (a.pre === null || b.pre === null) return a.pre === b.pre ? 0 : a.pre === null ? 1 : -1; // a stable version is above its prereleases
  return a.pre.id === b.pre.id ? a.pre.n - b.pre.n : a.pre.id < b.pre.id ? -1 : 1;
}

const show = (v: Version): string => `${v.major}.${v.minor}.${v.patch}${v.pre ? `-${v.pre.id}.${v.pre.n}` : ''}`;

/** Every release.md under a folder, wherever it sits. Anything that cannot be listed or is a symlink (never followed) is named in `problems`: the inventory is only complete when it has none. */
function releaseRecords(dir: string, problems: string[], top = true): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch (error) {
    if (top && (error as NodeJS.ErrnoException).code === 'ENOENT') return []; // no 02-releases at all: no records
    problems.push(`${dir}: cannot be listed`);
    return [];
  }
  return names.sort().flatMap((name) => {
    const path = join(dir, name);
    let stat;
    try {
      stat = lstatSync(path);
    } catch {
      problems.push(`${path}: cannot be inspected`);
      return [];
    }
    if (stat.isSymbolicLink()) {
      problems.push(`${path}: a symlink is not followed, so what it holds is not in the inventory`);
      return [];
    }
    return stat.isDirectory() ? releaseRecords(path, problems, false) : name === 'release.md' ? [path] : [];
  });
}

function next(argv: string[]): void {
  const tool = 'kaal-releases next';
  const at = argv.indexOf('--root');
  const root = at >= 0 && argv.length === 2 && at === 0 ? argv[1] : undefined;
  if (root === undefined) return emit({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: 'usage: kaal-releases next --root <package> (the folder that holds 02-releases)' }] });
  const versions: Version[] = [];
  const bad: Diagnostic[] = [];
  const problems: string[] = [];
  const files = releaseRecords(join(root, '02-releases'), problems);
  for (const message of problems) bad.push({ code: 'INVENTORY_INCOMPLETE', message });
  for (const file of files) {
    let text: string;
    try {
      text = frontmatter(readFileSync(file, 'utf8')).version ?? '';
    } catch {
      bad.push({ code: 'RECORD_UNREADABLE', message: `${file}: cannot be read` });
      continue;
    }
    const parsed = parseVersion(text);
    if (parsed) versions.push(parsed);
    else bad.push({ code: 'VERSION_UNREADABLE', message: `${file}: version "${text}" is not X.Y.Z or X.Y.Z-<id>.<n>` });
  }
  if (bad.length > 0) return emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: bad });
  if (versions.length === 0) {
    return emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code: 'NO_RELEASE_RECORD', message: 'no release record exists, so no next version is derived: ask the Owner for the first version' }] });
  }
  const top = versions.reduce((a, b) => (compareVersions(a, b) >= 0 ? a : b));
  const first = (v: Version): Version => ({ ...v, pre: { id: 'rc', n: 0 } });
  const candidates: Version[] = top.pre
    ? [{ ...top, pre: { id: top.pre.id, n: top.pre.n + 1 } }, { ...top, pre: null }]
    : [first({ ...top, patch: top.patch + 1 }), first({ ...top, minor: top.minor + 1, patch: 0 }), first({ ...top, major: top.major + 1, minor: 0, patch: 0 })];
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: [], detail: { highest: show(top), next: candidates.map(show) } });
}

// ---- status and check: a release's state derives from the Cases that verify it (REQ5, REQ10) ----

type Observed = 'GREEN' | 'RED' | 'UNKNOWN';
type Found = { file: string; fm: Record<string, string> };
const list = (value: string | undefined): string[] => (value ?? '').replace(/^\[|\]$/g, '').split(',').map((x) => x.trim()).filter(Boolean);

/** Every .md and .ts file under a folder with its frontmatter, wherever it sits (never by path). Symlinks are not followed; anything not listable is a problem, and discovery is complete only without problems. */
function discover(dir: string, problems: string[], out: Found[] = []): Found[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    problems.push(`${dir}: cannot be listed`);
    return out;
  }
  for (const name of names.sort()) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const path = join(dir, name);
    let stat;
    try {
      stat = lstatSync(path);
    } catch {
      problems.push(`${path}: cannot be inspected`);
      continue;
    }
    if (stat.isSymbolicLink()) problems.push(`${path}: a symlink is not followed`);
    else if (stat.isDirectory()) discover(path, problems, out);
    else if (/\.(md|ts)$/.test(name)) {
      try {
        out.push({ file: path, fm: frontmatter(readFileSync(path, 'utf8')) });
      } catch {
        problems.push(`${path}: cannot be read`);
      }
    }
  }
  return out;
}

const readJson = (file: string): unknown => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
};

type Report = { results: Map<string, string>; executed: Map<string, string>; complete: boolean };
function readReport(file: string | undefined): Report | undefined {
  if (file === undefined) return undefined;
  const r = readJson(file) as { schema?: string; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean } | undefined;
  if (!r || r.schema !== 'kaal-tests/observer@1' || typeof r.cases !== 'object' || r.cases === null) return undefined;
  return { results: new Map(Object.entries(r.cases)), executed: new Map(Object.entries(r.execution ?? {})), complete: r.complete === true };
}
/** The observed result of one Case: only a Case whose execution succeeded counts; an incomplete report proves no RED, and a Case without a result or a successful execution is UNKNOWN. */
function observed(report: Report, guid: string): Observed {
  if (report.executed.get(guid) !== 'succeeded') return 'UNKNOWN';
  const r = report.results.get(guid);
  if (r === 'GREEN') return 'GREEN';
  if (r === 'RED' && report.complete) return 'RED';
  return 'UNKNOWN';
}
const combine = (parts: Observed[]): Observed => (parts.includes('RED') ? 'RED' : parts.length === 0 || parts.includes('UNKNOWN') ? 'UNKNOWN' : 'GREEN');

type ReleaseObject = { id: string; guid: string; version: string };
const releaseObjects = (found: Found[]): ReleaseObject[] => found.filter((f) => f.fm.kind === 'release' && f.fm.guid).map((f) => ({ id: f.fm.id ?? '', guid: f.fm.guid, version: f.fm.version ?? '' }));
const casesOf = (found: Found[], guid: string): Found[] => found.filter((f) => list(f.fm.verifies).includes(guid));

function stateOf(tag: Observed, referenced: Observed, outstanding: Observed): { state: string; findings: string[] } {
  if (tag === 'GREEN') {
    const findings: string[] = [];
    if (outstanding === 'RED') findings.push('outstanding-work');
    if (outstanding === 'UNKNOWN' || referenced === 'UNKNOWN') findings.push('work-evidence-missing');
    return { state: 'closed', findings };
  }
  if (tag === 'UNKNOWN') return { state: 'unknown', findings: [] };
  if (referenced === 'RED') return { state: 'not-started', findings: [] };
  if (referenced === 'UNKNOWN') return { state: 'unknown', findings: [] };
  return { state: outstanding === 'RED' ? 'open' : outstanding === 'GREEN' ? 'ready' : 'unknown', findings: [] };
}

/** Strict flag pairs: `--name value`, every name known, no repeats. */
function flags(argv: string[], names: string[]): Record<string, string> | undefined {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    const name = argv[i]?.replace(/^--/, '');
    if (!argv[i]?.startsWith('--') || !names.includes(name) || argv[i + 1] === undefined || name in out) return undefined;
    out[name] = argv[i + 1];
  }
  return out;
}

function status(argv: string[]): void {
  const tool = 'kaal-releases status';
  const f = flags(argv, ['root', 'report']);
  if (!f || f.root === undefined) return emit({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: 'usage: kaal-releases status --root <package> --report <file>' }] });
  const problems: string[] = [];
  const found = discover(f.root, problems);
  const releases = releaseObjects(found);
  const report = readReport(f.report);
  const diagnostics: Diagnostic[] = problems.map((message) => ({ code: 'DISCOVERY_INCOMPLETE', message }));
  if (releases.length === 0) diagnostics.push({ code: 'NO_RELEASE', message: 'no Release object (frontmatter kind: release) was found' });
  if (!report) diagnostics.push({ code: 'REPORT_MISSING', message: 'no readable Observer report was supplied, so no Case result is known' });
  const rows = releases.map((rel) => {
    const cases = casesOf(found, rel.guid);
    const role = (name: string): Observed => (report ? combine(cases.filter((c) => c.fm.role === name).map((c) => observed(report, c.fm.guid ?? ''))) : 'UNKNOWN');
    const results = { tag: role('tag'), referenced: role('referenced'), outstanding: role('outstanding') };
    return { id: rel.id, guid: rel.guid, version: rel.version, ...stateOf(results.tag, results.referenced, results.outstanding), cases: results };
  });
  const allKnown = rows.length > 0 && problems.length === 0 && rows.every((r) => r.state !== 'unknown'); // incomplete discovery never answers PASS; a proven closure still reads `closed`
  for (const r of rows) if (r.state === 'unknown') diagnostics.push({ code: 'STATE_UNKNOWN', message: `${r.id || r.guid}: the evidence does not establish a state` });
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: allKnown ? 'PASS' : 'UNKNOWN', diagnostics, detail: { releases: rows } });
}

function check(argv: string[]): void {
  const role = argv[0];
  const tool = `kaal-releases check ${role ?? ''}`.trim();
  const f = flags(argv.slice(1), ['root', 'release', 'tags', 'report']);
  const extra = role === 'tag' ? 'tags' : role === 'outstanding' ? 'report' : undefined;
  const allowed = ['root', 'release', ...(extra ? [extra] : [])];
  if (!['tag', 'referenced', 'outstanding'].includes(role ?? '') || !f || f.root === undefined || f.release === undefined || Object.keys(f).some((k) => !allowed.includes(k))) {
    return emit({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: 'usage: kaal-releases check <tag --tags <file> | referenced | outstanding --report <file>> --root <package> --release <guid>' }] });
  }
  const guid = f.release;
  const done = (v: Observed, code: string, message: string, detail?: unknown): never =>
    emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: v === 'GREEN' ? 'PASS' : v === 'RED' ? 'FAIL' : 'UNKNOWN', diagnostics: v === 'GREEN' ? [] : [{ code, message }], detail });
  const problems: string[] = [];
  const found = discover(f.root, problems);
  const release = releaseObjects(found).find((r) => r.guid === guid);
  if (!release) return done('UNKNOWN', 'RELEASE_NOT_FOUND', `no Release object with guid ${guid} was found`);

  if (role === 'tag') {
    const name = (readJson(join(f.root, 'package.json')) as { name?: string } | undefined)?.name;
    const tags = readJson(f.tags ?? '') as { complete?: boolean; tags?: { name: string; commit?: string; onMain?: boolean; releases?: { guid: string; version: string }[] }[] } | undefined;
    if (!name) return done('UNKNOWN', 'PACKAGE_NAME_MISSING', 'package.json names no package, so the expected tag is not known');
    if (!tags || !Array.isArray(tags.tags)) return done('UNKNOWN', 'TAGS_MISSING', 'no readable tag list was supplied');
    const expected = `${name}@${release.version}`;
    const tag = tags.tags.find((t) => t.name === expected);
    if (!tag) return tags.complete === true ? done('RED', 'TAG_ABSENT', `${expected} is not in the complete tag list`) : done('UNKNOWN', 'TAGS_INCOMPLETE', 'the tag list is incomplete, so absence is not proven');
    if (typeof tag.commit !== 'string' || !/^[0-9a-f]{40}$/.test(tag.commit)) return done('UNKNOWN', 'TAG_COMMIT_MISSING', `${expected} carries no commit identity`);
    if (typeof tag.onMain !== 'boolean') return done('UNKNOWN', 'TAG_ANCESTRY_MISSING', `no evidence whether the commit of ${expected} is on main`);
    if (!tag.onMain) return done('RED', 'TAG_NOT_ON_MAIN', `${expected} is not on main`);
    if (!Array.isArray(tag.releases)) return done('UNKNOWN', 'TAG_CONTENT_MISSING', `no evidence of the Release objects at the commit of ${expected}`);
    return tag.releases.some((r) => r.guid === guid && r.version === release.version)
      ? done('GREEN', '', '')
      : done('RED', 'TAG_RELEASE_MISMATCH', `the commit of ${expected} holds no Release object with guid ${guid} and version ${release.version}`);
  }

  if (role === 'referenced') {
    if (found.some((c) => c.fm.kind === 'change' && c.fm.release === guid)) return done('GREEN', '', '');
    return problems.length === 0 ? done('RED', 'NOT_REFERENCED', 'no Change references the release') : done('UNKNOWN', 'DISCOVERY_INCOMPLETE', problems.join('; '));
  }

  const report = readReport(f.report);
  if (!report) return done('UNKNOWN', 'REPORT_MISSING', 'no readable Observer report was supplied');
  const changes = found.filter((c) => c.fm.kind === 'change' && c.fm.release === guid);
  const per = changes.map((c) => {
    const cases = casesOf(found, c.fm.guid ?? '');
    return cases.length === 0 ? 'UNKNOWN' : combine(cases.map((x) => observed(report, x.fm.guid ?? '')));
  });
  if (per.includes('RED')) return done('RED', 'WORK_OUTSTANDING', 'a referencing Change has a verifying Case that failed');
  if (per.includes('UNKNOWN') || problems.length > 0) return done('UNKNOWN', 'WORK_EVIDENCE_MISSING', 'completion evidence is missing for a referencing Change, or discovery was incomplete');
  return done('GREEN', '', '');
}

function usage(): never {
  return emit({ tool: 'kaal-releases', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: `usage: ${SPEC.usage}` }] });
}

const args = process.argv.slice(2);
if (isHelpRequest(args)) {
  process.stdout.write(helpText(SPEC));
  process.exit(0);
}
if (args[0] === 'composition' && args.length === 2) composition(args[1]);
if (args[0] === 'route') route(args.slice(1));
if (args[0] === 'next') next(args.slice(1));
if (args[0] === 'status') status(args.slice(1));
if (args[0] === 'check') check(args.slice(1));
usage();
