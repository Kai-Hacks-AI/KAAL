#!/usr/bin/env node
// kaal-releases composition <release-dir>: is the declared composition of a Release well formed? Reads only release.md.
// kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...: does a delivery fit the routes its paths declare? Reads only the release.conf files under the root.
// The result, exit codes and help are the common KAAL command contract of SHARES; nothing else is imported.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

type Diagnostic = { code: string; message: string };

const SPEC = {
  command: 'kaal-releases',
  purpose: 'declare a Release: its identity, version and composition',
  usage: 'kaal-releases composition <release-dir> | kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...',
  examples: ['kaal-releases composition release/', 'kaal-releases route --root . --from wire/x --into main .github/workflows/a.yml'],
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

type Config = { dir: string; file: string; steps: string[] };
type Verdict = { path: string; config: string | null; route: string[] | null; verdict: 'fits' | 'ungoverned' | 'refused'; reason?: string };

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
    const steps = lines.length === 1 ? lines[0].split('->').map((x) => x.trim()) : [];
    if (steps.length < 2 || steps.some((x) => x === '') || steps[steps.length - 1] !== 'main' || steps.slice(0, -1).includes('main')) {
      problems.push(`${file}: the route is not one line of steps ending at main`);
      return;
    }
    configs.push({ dir: folder, file, steps });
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

function route(argv: string[]): void {
  const tool = 'kaal-releases route';
  const flags: Record<string, string> = {};
  const paths: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[++i] ?? '';
    else paths.push(argv[i]);
  }
  const { root, from, into } = flags;
  if (!root || !from || !into) return usage();
  const unknown = (diagnostics: Diagnostic[]): never => emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics });
  if (paths.length === 0) return unknown([{ code: 'NO_PATHS', message: 'no changed path is given, so nothing can be concluded' }]);

  const { configs, problems } = readConfigs(root);
  for (const c of configs) {
    const outer = nearest(configs, c.dir, true);
    if (outer && !tightens(outer.steps, c.steps)) {
      problems.push(`${c.file}: weakens ${outer.file}, a nested config keeps every step of its ancestor`);
    }
  }
  if (problems.length > 0) return unknown(problems.map((message) => ({ code: 'CONFIG_PROBLEM', message })));

  const reserved = [...new Set(configs.flatMap((c) => c.steps).filter((s) => s !== 'any' && s !== 'main'))];
  const touched = reserved.filter((s) => stepMatches(s, from) || stepMatches(s, into));
  const verdicts: Verdict[] = paths.map((raw) => {
    const path = raw.split('\\').join('/').replace(/^\.\//, '');
    const config = nearest(configs, parentOf(path));
    if (!config) {
      return touched.length === 0
        ? { path, config: null, route: null, verdict: 'ungoverned' }
        : { path, config: null, route: null, verdict: 'refused', reason: `ungoverned path on reserved step ${touched.join(', ')}` };
    }
    const foreign = touched.filter((s) => !config.steps.includes(s));
    if (foreign.length > 0) return { path, config: config.file, route: config.steps, verdict: 'refused', reason: `reserved step ${foreign.join(', ')} does not belong to its route` };
    const hop = config.steps.some((s, i) => i < config.steps.length - 1 && stepMatches(s, from) && stepMatches(config.steps[i + 1], into));
    return hop
      ? { path, config: config.file, route: config.steps, verdict: 'fits' }
      : { path, config: config.file, route: config.steps, verdict: 'refused', reason: `${from} -> ${into} is not a hop of ${config.steps.join(' -> ')}` };
  });
  const refused = verdicts.filter((v) => v.verdict === 'refused');
  const diagnostics: Diagnostic[] = refused.map((v) => ({ code: 'ROUTE_REFUSED', message: `${v.path}: ${v.reason}` }));
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: refused.length === 0 ? 'PASS' : 'FAIL', diagnostics, detail: { from, into, reserved, paths: verdicts } });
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
usage();
