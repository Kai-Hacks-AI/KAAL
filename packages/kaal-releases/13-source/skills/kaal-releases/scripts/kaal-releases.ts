#!/usr/bin/env node
// kaal-releases composition <release-dir>: is the declared composition of a Release well formed? Reads only release.md.
// kaal-releases route --root <main-checkout> --from <branch> --into <branch> [--sync] <path>...: does a delivery fit the routes its paths declare? Reads only the release.conf files under the root.
// kaal-releases next --root <package>: which versions may the next release have? Derived from the `version` fields of the release records under <package>/02-releases; reads files only.
// kaal-releases status --root <package> --changes <file>: is each release not started, open or closed? Derived from the Change facts passed in; reads files only.
// The result, exit codes and help are the common KAAL command contract of SHARES; nothing else is imported.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

type Diagnostic = { code: string; message: string };

const SPEC = {
  command: 'kaal-releases',
  purpose: 'declare a Release: its identity, version and composition',
  usage: 'kaal-releases composition <release-dir> | kaal-releases route --root <main-checkout> --from <branch> --into <branch> [--sync] <path>... | kaal-releases next --root <package> | kaal-releases status --root <package> --changes <file>',
  examples: ['kaal-releases composition release/', 'kaal-releases next --root .', 'kaal-releases status --root . --changes changes.json', 'kaal-releases route --root . --from wire/x --into main .github/workflows/a.yml'],
};

type Deliverable = { name: string; version: string };
type Problem = { deliverable: string; reason: string };

const emit = (input: Parameters<typeof createResult>[0]): never => {
  const result = createResult(input);
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
};

function frontmatter(text: string): Record<string, string> {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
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
  const touched = reserved.filter((s) => stepMatches(s, from) || stepMatches(s, into));
  const verdicts: Verdict[] = paths.map((raw) => {
    const path = raw.split('\\').join('/').replace(/^\.\//, '');
    if (sync && into === 'main') return { path, config: null, route: null, verdict: 'refused', reason: 'a SYNC is never delivered into main' };
    const config = nearest(configs, parentOf(path));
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
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: refused.length === 0 ? 'PASS' : 'FAIL', diagnostics, detail: { from, into, sync, reserved, paths: verdicts } });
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

// ---- status: not started, open or closed, derived from the Change facts passed in (REQ5) ----

type ChangeFact = { id: string; release: string; delivered: 'GREEN' | 'RED' | 'UNKNOWN' };
type ReleaseStatus = 'not-started' | 'open' | 'closed' | 'unknown';

function status(argv: string[]): void {
  const tool = 'kaal-releases status';
  const flags: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--') || argv[i + 1] === undefined) return usage();
    flags[argv[i].slice(2)] = argv[i + 1];
  }
  const { root, changes: input } = flags;
  if (!root || Object.keys(flags).some((k) => k !== 'root' && k !== 'changes')) {
    return emit({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: 'usage: kaal-releases status --root <package> --changes <file>' }] });
  }
  const unknown = (diagnostics: Diagnostic[], detail?: Record<string, unknown>): never =>
    emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics, ...(detail ? { detail } : {}) });
  const problems: Diagnostic[] = [];

  // The release objects: found by their frontmatter, never by their place; the inventory must be complete.
  const inventory: string[] = [];
  const records = releaseRecords(join(root, '02-releases'), inventory);
  for (const message of inventory) problems.push({ code: 'INVENTORY_INCOMPLETE', message });
  const releases: Array<{ id: string; guid: string; version: string }> = [];
  for (const file of records) {
    let fm: Record<string, string>;
    try {
      fm = frontmatter(readFileSync(file, 'utf8'));
    } catch {
      problems.push({ code: 'RECORD_UNREADABLE', message: `${file}: cannot be read` });
      continue;
    }
    if (fm.kind !== 'release' || !fm.id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(fm.guid ?? '')) {
      problems.push({ code: 'NOT_A_RELEASE_OBJECT', message: `${file}: is not a release object (kind release, an id and a guid)` });
      continue;
    }
    releases.push({ id: fm.id, guid: fm.guid, version: fm.version ?? '' });
  }
  const seen = new Set<string>();
  for (const r of releases) {
    if (seen.has(r.guid)) problems.push({ code: 'DUPLICATE_GUID', message: `the release guid ${r.guid} is carried by more than one record, so a pointer to it is ambiguous` });
    seen.add(r.guid);
  }

  // The Change facts: the consumer's file, with an explicit completeness contract.
  let facts: ChangeFact[] | undefined;
  let complete = false;
  if (!input) {
    problems.push({ code: 'CHANGES_MISSING', message: 'no Change facts are passed in (--changes), so nothing can be concluded' });
  } else {
    try {
      const parsed = JSON.parse(readFileSync(input, 'utf8')) as { complete?: unknown; changes?: unknown };
      if (typeof parsed.complete !== 'boolean' || !Array.isArray(parsed.changes)) throw new Error('shape');
      complete = parsed.complete;
      facts = (parsed.changes as Array<Record<string, unknown>>).map((c) => ({
        id: String(c.id ?? ''),
        release: String(c.release ?? ''),
        delivered: c.delivered === 'GREEN' || c.delivered === 'RED' ? c.delivered : 'UNKNOWN',
      }));
    } catch {
      problems.push({ code: 'CHANGES_UNREADABLE', message: `${input}: the Change facts are unreadable or lack the contract { "complete": boolean, "changes": [...] }` });
    }
  }
  if (facts === undefined) return unknown(problems);

  const answers = releases
    .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
    .map((r) => {
      const targeting = facts.filter((c) => c.release === r.guid); // the guid is the reference; the id is only narrative order
      let state: ReleaseStatus;
      if (targeting.some((c) => c.delivered === 'RED')) state = 'open';
      else if (targeting.length === 0) state = complete ? 'not-started' : 'unknown';
      else if (targeting.every((c) => c.delivered === 'GREEN')) state = complete ? 'closed' : 'unknown';
      else state = 'unknown';
      return { ...r, status: state, changes: targeting.map((c) => c.id) };
    });
  for (const a of answers) if (a.status === 'unknown') problems.push({ code: 'STATUS_UNKNOWN', message: `${a.id}: the evidence does not establish its status (incomplete or UNKNOWN Change facts)` });
  if (problems.length > 0) return unknown(problems, { releases: answers });
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: [], detail: { releases: answers } });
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
usage();
