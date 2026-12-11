#!/usr/bin/env node
// The command of CHANGES (REQ10, REQ16): `help`, `check [pkg]`, `verify self` and `list [pkg]`, speaking the SHARES contract.
// It reads files and runs nothing but the Cases this Skill ships. Facts only: `check` never carries a verdict (REQ11).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';
import { check } from '../libs/check.ts';
import { changes, openChanges } from '../libs/open.ts';
import { verifySync } from '../libs/sync.ts';
import { gaps } from '../libs/gaps.ts';
import { records } from '../libs/record.ts';
import { verifyWire } from '../libs/wire.ts';

const TOP = {
  command: 'kaal-changes',
  purpose: 'where a Change lives and how its elements are identified: reports conformance facts, never a verdict',
  usage: 'kaal-changes check [package]\n  kaal-changes list [<kind>] [--package <dir>] [--report <file>] [--open]\n  kaal-changes verify self\n  kaal-changes verify standard wire --base <dir> --head <dir>\n  kaal-changes verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]\n  kaal-changes help',
  examples: ['kaal-changes check', 'kaal-changes check packages/kaal-hosts', 'kaal-changes list gap', 'kaal-changes list --package packages/kaal-changes --report observer.json --open', 'kaal-changes verify self', 'kaal-changes verify standard wire --base main-tree --head delivery-tree'],
};
const EXTRA = `
Commands:
  check [package]  Reports the conformance facts of the package (default: the current folder) as { rule, element, found, expected }
                   in detail.facts. A fact whose found differs from expected is a fact, not a failure. A package in which no Change
                   was found is UNKNOWN (exit 2): nothing was observed.
  list [<kind>]    Lists the objects CHANGES owns: the kinds change and gap. With no kind both, grouped, as detail.changes and
                   detail.gaps; with a kind only that one. A Change is { id, guid, kind, folder, release, gaps, cases, delivered };
                   delivered is derived from the Observer report named by --report (or KAAL_CHANGES_REPORT), never declared: with no
                   usable report, or no Gap, it is UNKNOWN. A Gap is { id, guid, kind, change, folder, targets }, found by its
                   "kind: gap" frontmatter wherever it is kept; change is null for a Gap no Change holds. --package names the package
                   folder (default: the current folder); --open lists the Changes not GREEN. Any other kind is ERROR (exit 3) naming
                   change and gap. A listing is an observation: exit 0 whenever it is produced, an empty one included.
  verify self      Runs the self-check Cases this Skill ships, on the deployed Skill alone, with Node's test runner. PASS when they all
                   passed, FAIL when one failed, UNKNOWN when none was found or not all ran. It does not judge a package: use check.
  verify standard wire --base <dir> --head <dir>
                   Judges the delivery of a WIRE, the standard change wire, on two checked-out trees (base = main, head = the delivery),
                   reading nothing else. Every changed path must lie in a folder whose nearest changes.conf in the base lists
                   standard:wire, and every file added or changed there must equal a file of the base in content and executable bit
                   (copies name their source); removals there are reported as unwired. PASS (0), FAIL (1) naming the paths, UNKNOWN (2)
                   for a symlink, a submodule or an unreadable tree or changes.conf, ERROR (3) for a wrong call.
  verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]
                   Judges the delivery of a SYNC, the mirror of wire, on checked-out trees: the collector before (base) and after (head)
                   and main. Every path the head changes must end up exactly as on main (content and executable bit); a removal is main's
                   only when main lacks the path and the common ancestor (--ancestor) held it, and with no ancestor it is UNKNOWN.
                   No governed space applies. PASS (0), FAIL (1) naming the paths, UNKNOWN (2) for a symlink, a submodule, a removal with
                   no ancestor or an unreadable tree, ERROR (3) for a wrong call.
  verify emergency | verify standard <template>
                   A type or template with no verifier is UNKNOWN (2), never PASS.
`;

function emit(result: ReturnType<typeof createResult>): never {
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
}
/** A readable package location is an existing directory; anything else (a missing path, a regular file) is an invalid location. */
const isDirectory = (path: string): boolean => existsSync(path) && statSync(path).isDirectory();
/** Reading a package can fail after the location looked fine (no permission, a Change folder that is a file): that is ERROR, never an empty observation. */
const reading = <T>(pkg: string, read: () => T): T => {
  try { return read(); } catch (error) { return usage(`cannot read the package folder ${pkg}: ${(error as Error).message}`); }
};
const usage = (message: string): never => emit(createResult({ tool: 'kaal-changes', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));

// The Cases this Skill must ship and run. `verify self` PASSes only when every one of them is present and ran ok; a missing or
// skipped Case is incomplete evidence (UNKNOWN), never PASS.
const EXPECTED: Record<string, string[]> = {
  'self.test': [
    'SELF1: the command starts and prints its help',
    'SELF1: check returns facts for a fixture as a result',
    'SELF1: an unknown command is an ERROR result, never PASS',
    'SELF1: verify self is UNKNOWN when the expected Case file is missing',
    'SELF1: verify self is UNKNOWN when an expected Case is absent from the file',
  ],
};

function verifySelf(): never {
  const dir = join(dirname(import.meta.dirname), 'cases');
  const present = existsSync(dir) ? readdirSync(dir).filter((f) => /\.test\.(js|ts)$/.test(f)) : [];
  const files = present.filter((f) => f.replace(/\.test\.(js|ts)$/, '.test') in EXPECTED).map((f) => join(dir, f));
  const missingFiles = Object.keys(EXPECTED).filter((k) => !present.some((f) => f.startsWith(k + '.')));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // a nested run must report on its own
  const run = files.length > 0 ? spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { encoding: 'utf8', env }) : undefined;
  const out = run?.stdout ?? '';
  const n = (name: string) => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(out)?.[1] ?? 0);
  const [cases, passed, failed, skipped, cancelled] = [n('tests'), n('pass'), n('fail'), n('skipped'), n('cancelled')];
  const okTitles = new Set([...out.matchAll(/^ok \d+ - (.+?)(?: # .*)?$/gm)].map((m) => m[1]!));
  const missingCases = Object.values(EXPECTED).flat().filter((t) => !okTitles.has(t));
  const complete = missingFiles.length === 0 && missingCases.length === 0 && cases > 0 && skipped === 0 && cancelled === 0 && run?.error === undefined;
  const diagnostics = [
    ...(failed > 0 ? [{ code: 'CASE_FAILED', message: `${failed} shipped Case(s) failed` }] : []),
    ...missingFiles.map((f) => ({ code: 'CASE_MISSING', message: `expected shipped Case file ${f} is not present` })),
    ...missingCases.map((t) => ({ code: 'CASE_NOT_RUN_OK', message: `expected Case did not run ok: ${t}` })),
  ];
  emit(createResult({
    tool: 'kaal-changes verify self', kind: 'deterministic', execution: 'COMPLETED', outcome: failed > 0 ? 'FAIL' : 'PASS', evidence: { complete: failed > 0 ? true : complete },
    diagnostics, detail: { cases, passed, failed, skipped, cancelled, expected: Object.values(EXPECTED).flat().length, missing: missingFiles.length + missingCases.length },
  }));
}

const args = process.argv.slice(2);
if (args.length === 0 || isHelpRequest(args) || args[0] === 'help') {
  process.stdout.write(helpText(TOP) + EXTRA);
  process.exit(0);
}
const [command, ...rest] = args;
if (command === 'check') {
  if (rest.length > 1) usage('usage: kaal-changes check [package]');
  const pkg = resolve(rest[0] ?? '.');
  if (!isDirectory(pkg)) usage(`not a readable package folder: ${pkg}`);
  const facts = reading(pkg, () => check(pkg));
  const found = !facts.some((f) => f.rule === 'REQ6' && f.found.startsWith('no Change found'));
  emit(createResult({
    tool: 'kaal-changes check', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', evidence: { complete: found },
    diagnostics: found ? [] : [{ code: 'NO_CHANGE', message: 'no Change was found, so nothing was observed' }],
    detail: { package: pkg, facts },
  }));
} else if (command === 'list') {
  const KINDS = ['change', 'gap'];
  let kind: string | undefined; let pkgArg: string | undefined; let report: string | undefined; let open = false;
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]!;
    if (a === '--open') open = true;
    else if (a === '--package') { pkgArg = rest[++i]; if (!pkgArg) usage('--package needs a folder'); }
    else if (a === '--report') { report = rest[++i]; if (!report) usage('--report needs a file'); }
    else if (a.startsWith('--')) usage(`unknown option ${a}; run kaal-changes help`);
    else if (kind === undefined) kind = a;
    else usage('usage: kaal-changes list [<kind>] [--package <dir>] [--report <file>] [--open]');
  }
  if (kind !== undefined && !KINDS.includes(kind)) usage(`unknown kind ${kind}; the kinds CHANGES owns are ${KINDS.join(' and ')}`);
  const pkg = resolve(pkgArg ?? '.');
  if (!isDirectory(pkg)) usage(`not a readable package folder: ${pkg}`);
  const detail: Record<string, unknown> = { package: pkg };
  if (kind === undefined || kind === 'change') detail.changes = reading(pkg, () => { const kinds = new Map(records(pkg).map((r) => [r.folder, r.kind])); return (open ? openChanges : changes)(pkg, report ? resolve(report) : undefined).map((c) => ({ ...c, kind: kinds.get(c.folder) ?? 'change' })); });
  if (kind === undefined || kind === 'gap') detail.gaps = reading(pkg, () => gaps(pkg));
  const count = (k: string) => (Array.isArray(detail[k]) ? (detail[k] as unknown[]).length : undefined);
  // A listing carries no outcome of its own: in the SHARES contract that is a completed result of kind judgement, which exits 0.
  // Its conclusion only counts what was listed; it never says delivered or not delivered.
  const conclusion = [count('changes') !== undefined ? `${count('changes')} Change(s)` : '', count('gaps') !== undefined ? `${count('gaps')} Gap(s)` : ''].filter(Boolean).join(', ') + ' listed';
  emit(createResult({ tool: 'kaal-changes list', kind: 'judgement', execution: 'COMPLETED', conclusion, detail }));
} else if (command === 'verify' && rest.length === 1 && rest[0] === 'self') {
  verifySelf();
} else if (command === 'verify' && rest[0] === 'standard' && rest[1] === 'wire') {
  let baseDir: string | undefined; let headDir: string | undefined;
  for (let i = 2; i < rest.length; i++) {
    if (rest[i] === '--base') baseDir = rest[++i]; else if (rest[i] === '--head') headDir = rest[++i];
    else usage(`unknown argument ${rest[i]}; usage: kaal-changes verify standard wire --base <dir> --head <dir>`);
  }
  if (!baseDir || !headDir) usage('usage: kaal-changes verify standard wire --base <dir> --head <dir>');
  const tool = 'kaal-changes verify standard wire';
  let verdict: ReturnType<typeof verifyWire>;
  try { verdict = verifyWire(resolve(baseDir!), resolve(headDir!)); } catch (error) {
    emit(createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', evidence: { complete: false }, diagnostics: [{ code: 'UNREADABLE', message: `a tree or a changes.conf cannot be read: ${(error as Error).message}` }] }));
  }
  const v = verdict!;
  emit(createResult({
    tool, kind: 'deterministic', execution: 'COMPLETED', outcome: v.outcome, evidence: { complete: v.outcome !== 'UNKNOWN' },
    diagnostics: [...v.failed.map((p) => ({ code: 'NOT_A_COPY', message: `${p} is outside every governed space or not a copy of a file of the base` })), ...v.unknown.map((p) => ({ code: 'LINK_OR_SUBMODULE', message: `${p} is a symlink or a submodule` }))],
    detail: { copies: v.copies, unwired: v.unwired, failed: v.failed },
  }));
} else if (command === 'verify' && rest[0] === 'standard' && rest[1] === 'sync') {
  const dirs: Record<string, string | undefined> = {};
  for (let i = 2; i < rest.length; i++) {
    const flag = rest[i]!;
    if (['--base', '--head', '--main', '--ancestor'].includes(flag)) dirs[flag] = rest[++i];
    else usage(`unknown argument ${flag}; usage: kaal-changes verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]`);
  }
  if (!dirs['--base'] || !dirs['--head'] || !dirs['--main'] || ('--ancestor' in dirs && !dirs['--ancestor'])) usage('usage: kaal-changes verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]');
  const tool = 'kaal-changes verify standard sync';
  let verdict: ReturnType<typeof verifySync>;
  try { verdict = verifySync(resolve(dirs['--base']!), resolve(dirs['--head']!), resolve(dirs['--main']!), dirs['--ancestor'] ? resolve(dirs['--ancestor']) : undefined); } catch (error) {
    emit(createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', evidence: { complete: false }, diagnostics: [{ code: 'UNREADABLE', message: `a tree cannot be read: ${(error as Error).message}` }] }));
  }
  const v = verdict!;
  emit(createResult({
    tool, kind: 'deterministic', execution: 'COMPLETED', outcome: v.outcome, evidence: { complete: v.outcome !== 'UNKNOWN' },
    diagnostics: [...v.failed.map((p) => ({ code: 'NOT_AS_MAIN', message: `${p} does not end up as on main, or its removal is not main's` })), ...v.unknown.map((p) => ({ code: 'UNJUDGED', message: `${p} is a symlink or a submodule, or a removal that cannot be told from independent work (no ancestor)` }))],
    detail: { mirrored: v.mirrored, failed: v.failed, unknown: v.unknown },
  }));
} else if (command === 'verify' && (rest[0] === 'emergency' || (rest[0] === 'standard' && rest[1] !== undefined && !rest[1].startsWith('--')))) {
  const what = rest[0] === 'emergency' ? 'emergency' : `standard ${rest[1]}`;
  emit(createResult({ tool: `kaal-changes verify ${what}`, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', evidence: { complete: false }, diagnostics: [{ code: 'NO_VERIFIER', message: `${what} has no verifier, so a delivery of it cannot be judged` }] }));
} else if (command === 'verify') {
  usage('usage: kaal-changes verify self | verify standard wire --base <dir> --head <dir>');
} else {
  usage(`unknown command ${command}; run kaal-changes help`);
}
