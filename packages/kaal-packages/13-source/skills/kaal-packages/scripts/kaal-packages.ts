#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';
import { contentDigest, copyFile, digest, npmPack, withNeeded, type FileEntry, type Manifest, type Outcome } from './content.ts';
import { pack } from './pack.ts';
import { prepareBuild } from './build.ts';
import { bind } from './bind.ts';
import { confirmCommand, run, shipCommand } from './ship.ts';
import { list } from './list.ts';
import { verifyTag } from './verify-tag.ts';

function checkContents(manifest: Manifest, files: Set<string>, findings: string[]): void {
  for (const required of ['package.json', 'README.md', 'LICENSE']) {
    if (!files.has(required)) findings.push(`The tarball is missing ${required}`);
  }
  const bins = typeof manifest.bin === 'string' ? [manifest.bin] : Object.values(manifest.bin ?? {});
  for (const value of bins) {
    if (typeof value !== 'string' || !files.has(value.replace(/^\.\//, ''))) {
      findings.push(`Declared executable is missing from the tarball: ${value}`);
    }
  }
  for (const entry of manifest.files ?? []) {
    if (entry.startsWith('!') || /[*?[\]{}]/.test(entry)) continue;
    const path = entry.replace(/^\.\//, '').replace(/\/$/, '');
    if (![...files].some(file => file === path || file.startsWith(`${path}/`))) {
      findings.push(`Declared shipping path is missing from the tarball: ${entry}`);
    }
  }
  const bundle = manifest.bundleDependencies ?? manifest.bundledDependencies;
  const bundled = bundle === true ? Object.keys(manifest.dependencies ?? {}) : bundle;
  for (const dependency of Array.isArray(bundled) ? bundled : []) {
    if (!files.has(`node_modules/${dependency}/package.json`)) {
      findings.push(`Declared bundled dependency is missing from the tarball: ${dependency}`);
    }
  }
  const skills = new Set([...files].filter(path => path.startsWith('skills/')).map(path => path.split('/')[1]));
  for (const skill of skills) {
    if (!files.has(`skills/${skill}/SKILL.md`)) findings.push(`The tarball is missing skills/${skill}/SKILL.md`);
  }
  for (const file of files) {
    if (/^(test|15-test)\//.test(file)) findings.push(`Source verification is included in the tarball: ${file}`);
  }
}

// REQ17: a package that delivers a single Skill carries everything its Skill needs inside that Skill.
const ESSENTIAL = /^(package\.json|identity\.json|AGENTS\.md|README(\..*)?|LICEN[CS]E(\..*)?)$/i;

function singleSkill(paths: Set<string>): string | undefined {
  const skills = new Set([...paths].filter(path => /^skills\/[^/]+\/SKILL\.md$/.test(path)).map(path => path.split('/')[1]));
  return skills.size === 1 ? [...skills][0] : undefined;
}

function bundledNames(manifest: Manifest): string[] {
  const bundle = manifest.bundleDependencies ?? manifest.bundledDependencies;
  return bundle === true ? Object.keys(manifest.dependencies ?? {}) : Array.isArray(bundle) ? bundle : [];
}

// Moves each bundled dependency present at the package level into the one Skill the staged package holds.
// Returns the moved names and the Skill, or nothing when the package is not a single-Skill package.
function bundleIntoSkill(root: string, manifest: Manifest): { skill: string; moved: string[] } | undefined {
  const names = bundledNames(manifest);
  const skills = existsSync(join(root, 'skills'))
    ? readdirSync(join(root, 'skills'), { withFileTypes: true })
      .filter(entry => entry.isDirectory() && existsSync(join(root, 'skills', entry.name, 'SKILL.md'))).map(entry => entry.name)
    : [];
  if (!names.length || skills.length !== 1) return undefined;
  const moved: string[] = [];
  // npm bundles what a bundled dependency itself needs, so the libraries it requires travel into the Skill with it.
  const carried = withNeeded(join(root, 'node_modules'), names);
  for (const name of names) {
    if (existsSync(join(root, 'node_modules', name))) moved.push(name);
  }
  for (const name of carried) {
    const from = join(root, 'node_modules', name);
    if (lstatSync(from).isSymbolicLink()) throw new Error(`A bundled dependency must be regular files or directories: ${name}`);
    const to = join(root, 'skills', skills[0], 'node_modules', name);
    mkdirSync(dirname(to), { recursive: true });
    renameSync(from, to);
  }
  if (moved.length) rmSync(join(root, 'node_modules'), { recursive: true, force: true });
  return moved.length ? { skill: skills[0], moved } : undefined;
}

const IDENTITY = 'identity.json';
const NUMBER = '(?:0|[1-9]\\d*)';
const IDENTIFIER = '(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)';
const SEMVER = `(${NUMBER}\\.${NUMBER}\\.${NUMBER}(?:-${IDENTIFIER}(?:\\.${IDENTIFIER})*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?)`;
const isSemver = (value: unknown): value is string => typeof value === 'string' && new RegExp(`^${SEMVER}$`).test(value);

// SemVer precedence (build metadata ignored): negative when a precedes b.
function compareSemver(a: string, b: string): number {
  const [coreA, preA] = a.split('+')[0].split(/-(.*)/s);
  const [coreB, preB] = b.split('+')[0].split(/-(.*)/s);
  const numbers = coreA.split('.').map(Number).map((part, i) => part - Number(coreB.split('.')[i]));
  const diff = numbers.find(part => part !== 0);
  if (diff) return diff;
  if (preA === undefined || preB === undefined) return preA === preB ? 0 : preA === undefined ? 1 : -1;
  const left = preA.split('.');
  const right = preB.split('.');
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    if (left[i] === right[i]) continue;
    const numericL = /^\d+$/.test(left[i]);
    const numericR = /^\d+$/.test(right[i]);
    if (numericL && numericR) return Number(left[i]) - Number(right[i]);
    if (numericL !== numericR) return numericL ? -1 : 1;
    return left[i] < right[i] ? -1 : 1;
  }
  return left.length - right.length;
}

// The SemVer of a package without a version: the Git tag on HEAD of this package (<name>@<semver>), else a
// generic tag (v<semver> or <semver>), the highest valid SemVer among them, else 0.0.0.
function resolveVersion(manifest: Manifest, directory: string): string {
  if (manifest.version !== undefined) return manifest.version;
  const listed = spawnSync('git', ['tag', '--points-at', 'HEAD'], { cwd: directory, encoding: 'utf8' });
  const tags = listed.error || listed.status !== 0 ? [] : listed.stdout.split('\n').map(tag => tag.trim()).filter(Boolean);
  const prefix = `${manifest.name}@`;
  const own = tags.filter(tag => tag.startsWith(prefix)).map(tag => tag.slice(prefix.length)).filter(isSemver);
  const generic = tags.map(tag => tag.replace(/^v/, '')).filter(tag => !tag.includes('@') && isSemver(tag));
  const candidates = own.length ? own : generic;
  return candidates.sort(compareSemver).at(-1) ?? '0.0.0';
}

async function saveSelection(directory: string, manifestBytes: Buffer, paths: Set<string>, result: Manifest) {
  const selection = mkdtempSync(join(tmpdir(), 'kaal-pick-'));
  try {
    const files: FileEntry[] = [];
    for (const path of [...paths].sort()) {
      files.push(await copyFile(directory, join(selection, 'dist'), path));
    }
    if (files.find(file => file.path === 'package.json')?.integrity !== await digest(manifestBytes)) {
      throw new Error('The manifest changed while selecting the package');
    }
    const contentIntegrity = await contentDigest(files);
    const identity = { version: result.version, digest: contentIntegrity };
    const identityBytes = Buffer.from(JSON.stringify(identity, null, 2) + '\n');
    writeFileSync(join(selection, 'dist', IDENTITY), identityBytes);
    files.push({ path: IDENTITY, integrity: await digest(identityBytes), size: identityBytes.length });
    files.sort((a, b) => (a.path < b.path ? -1 : 1));
    const receipt = { ...result, identity, layout: 'dist', files, contentIntegrity };
    const handoff = join(selection, 'pick.json');
    writeFileSync(handoff, JSON.stringify(receipt, null, 2) + '\n');
    return { ...receipt, dist: join(selection, 'dist'), handoff };
  } catch (error) {
    rmSync(selection, { recursive: true, force: true });
    throw error;
  }
}

async function pick(candidate: string, toolchain?: string): Promise<Outcome> {
  const directory = resolve(candidate);
  const manifestBytes = readFileSync(join(directory, 'package.json'));
  const manifest: Manifest = JSON.parse(manifestBytes.toString('utf8'));
  const findings: string[] = [];
  for (const field of ['name', 'license']) {
    if (typeof manifest[field] !== 'string' || !manifest[field].trim()) findings.push(`Missing manifest ${field}`);
  }
  if (manifest.version !== undefined && !isSemver(manifest.version)) {
    findings.push('Manifest version must be a valid SemVer');
  }
  if (manifest.private !== undefined && typeof manifest.private !== 'boolean') findings.push('Manifest private must be a boolean');
  if (!Array.isArray(manifest.files) || !manifest.files.length || manifest.files.some((entry: unknown) => typeof entry !== 'string' || !entry.trim())) {
    findings.push('Manifest files must list the intended shipping contents');
  }
  const build = !findings.length && manifest.kaalBuild !== undefined
    ? prepareBuild(directory, manifest.kaalBuild, toolchain)
    : undefined;
  let staging: string | undefined;
  try {
    let packageRoot = build?.directory ?? directory;
    let stampedBytes: Buffer = manifestBytes;
    let declared = manifest;
    let relocated: ReturnType<typeof bundleIntoSkill>;
    const version = findings.length ? manifest.version ?? null : resolveVersion(manifest, directory);
    if (!findings.length) {
      if (!build) {
        staging = mkdtempSync(join(tmpdir(), 'kaal-stage-'));
        packageRoot = join(staging, 'package');
        cpSync(directory, packageRoot, { recursive: true, filter: path => path !== join(directory, '.git') });
      }
      if (manifest.files.some((entry: string) => entry.replace(/^\.\//, '') === IDENTITY)) {
        findings.push(`The package must not declare ${IDENTITY}: PACKAGES writes it`);
      }
      const inSkill = bundleIntoSkill(packageRoot, manifest);
      const stamped: Manifest = { ...manifest, version, files: [...manifest.files, ...(inSkill ? [`skills/${inSkill.skill}/node_modules/`] : []), IDENTITY] };
      if (inSkill) {
        const left = bundledNames(manifest).filter(name => !inSkill.moved.includes(name));
        delete stamped.bundledDependencies;
        // The Skill carries these libraries itself, so the package no longer asks npm to install them.
        if (stamped.dependencies) {
          stamped.dependencies = Object.fromEntries(Object.entries(stamped.dependencies).filter(([name]) => !inSkill.moved.includes(name)));
          if (!Object.keys(stamped.dependencies).length) delete stamped.dependencies;
        }
        if (left.length) stamped.bundleDependencies = left; else delete stamped.bundleDependencies;
      }
      stampedBytes = Buffer.from(JSON.stringify(stamped, null, 2) + '\n');
      declared = inSkill ? { ...manifest, bundleDependencies: stamped.bundleDependencies, bundledDependencies: undefined } : manifest;
      relocated = inSkill;
      writeFileSync(join(packageRoot, 'package.json'), stampedBytes);
    }
    const paths: Set<string> | undefined = findings.length ? undefined : new Set<string>(npmPack(packageRoot, ['--dry-run']).files.map(({ path }: { path: string }) => path));
    if (paths) {
      checkContents(declared, paths, findings);
      for (const name of relocated?.moved ?? []) {
        if (!paths.has(`skills/${relocated!.skill}/node_modules/${name}/package.json`)) {
          findings.push(`Declared bundled dependency is missing from the tarball: ${name}`);
        }
      }
      if (paths.has(IDENTITY)) findings.push(`The package already contains ${IDENTITY}`);
      // The evidence of a delivery lives in the repository, in the release's folder, and is never shipped.
      for (const path of [...paths].sort()) if (path.startsWith('02-releases/')) findings.push(`The package would ship release evidence: ${path}`);
    }
    if (build && paths && [...paths].some(path => /(?<!\.d)\.[cm]?ts$/.test(path))) {
      findings.push('The declared build includes TypeScript runtime sources in the release');
    }
    const skill = paths ? singleSkill(paths) : undefined;
    // REQ30: a delivered AGENTS.md that no declaration accounts for is the development file copied through. It is reported, never refused.
    const advisories = paths?.has('AGENTS.md') && manifest.kaalBuild?.agents === undefined
      ? ['AGENTS.md is delivered without a kaalBuild.agents declaration: it is the development AGENTS.md copied through, not consumer guidance'] : [];
    const result = {
      verdict: findings.length ? 'needs-fix' : 'ready-to-pack',
      name: manifest.name ?? null,
      version,
      visibility: manifest.private === true ? 'private' : 'public',
      findings,
      ...(advisories.length && { advisories }),
      ...(skill !== undefined && { distribution: { skill, outside: [...paths!].filter(path => !path.startsWith(`skills/${skill}/`) && !ESSENTIAL.test(path)).sort() } }),
      ...(build && { build: { compiler: build.compiler, typings: build.typings } }),
    };
    // The report is Pick's own and stays whole inside the common result; what Pick judges does not change.
    return { outcome: findings.length ? 'FAIL' : 'PASS', detail: { report: findings.length ? result : await saveSelection(packageRoot, stampedBytes, paths!, result) } };
  } finally {
    build?.cleanup();
    if (staging) rmSync(staging, { recursive: true, force: true });
  }
}

// The command contract belongs to SHARES (statuses, exit codes, the result envelope, what plain help is). PACKAGES keeps
// only its own usage text: help is plain text with exit 0, a wrong invocation is a conforming ERROR result.
const USAGE: Record<string, string> = {
  pick: 'kaal-packages pick <package-dir> [--compiler <toolchain-dir>]',
  pack: 'kaal-packages pack <pick.json> --tool-tarball <file>',
  ship: 'kaal-packages ship <pack.json> (--destination <dir> | --registry <url> [--receipt <file>]) --dist-tag <tag> --authorization <file> --policy <file> --protection <file> --repository <dir> --remote <repository of record> --tag-protection <file>',
  confirm: 'kaal-packages confirm <ship receipt | pack.json> (--destination <dir> | --registry <url> [--authorization <file>]) --dist-tag <tag> [--expect staged|published] | kaal-packages confirm <pack.json> --policy <file> --observation <file>... --channel <channel>',
  list: 'kaal-packages list <dir>',
  verify: 'kaal-packages verify package tag <repository> <name@version> --commit <M> --remote <repository of record>',
  bind: 'kaal-packages bind <pack.json> --repository <dir>',
};
const PUBLIC = ['pick', 'pack', 'ship', 'confirm', 'list', 'verify'];
const HELP = new Set(['help', '--help', '-h']);

const helpText = (command?: string): string => command
  ? `Usage: ${USAGE[command]}\n`
  : `kaal-packages: deliver a package, Pick, Pack, Ship, Confirm, and list the declared KAAL packages.\n\nCommands:\n${PUBLIC.map(name => `  ${USAGE[name]}`).join('\n')}\n\nkaal-packages <command> help prints the usage of one command. A result follows the common command contract of SHARES.\n`;

function misuse(message: string, command?: string): number {
  const usage = command ? USAGE[command] : PUBLIC.map(name => USAGE[name]).join(' | ');
  const result = createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: `${message}. Usage: ${usage}` }] });
  console.log(serialize(result));
  return exitCodeOf(result);
}

async function main(args: string[]): Promise<number> {
  const [command, target, option, toolTarball] = args;
  if (command !== undefined && HELP.has(command)) {
    process.stdout.write(helpText());
    return 0;
  }
  if (command === undefined) return misuse('No command given');
  if (!(command in USAGE)) return misuse(`Unknown command ${command}`);
  if (target !== undefined && HELP.has(target)) {
    process.stdout.write(helpText(command));
    return 0;
  }
  if (!target || target.startsWith('--')) return misuse(`${command} needs its argument`, command);
  if (command === 'verify') {
    // The family of checks apart from delivery (CHG29 names it `verify package <what>`); only the release tag is delivered here.
    if (target !== 'package' || option !== 'tag') return misuse('verify takes `package tag`', command);
    return run(() => verifyTag(args.slice(3)));
  }
  if (command === 'pick' && args.length === 2) return run(() => pick(target));
  if (command === 'pick' && args.length === 4 && option === '--compiler' && toolTarball) return run(() => pick(target, toolTarball));
  const toolOption = args.length === 4 && option === '--tool-tarball' && toolTarball;
  if (command === 'pack' && (args.length === 2 || toolOption)) {
    return run(async () => ({ outcome: 'PASS', detail: { report: await pack(target, toolTarball) } }));
  }
  if (command === 'list' && args.length === 2) return run(() => list(target));
  if (command === 'ship' || command === 'confirm' || command === 'bind') {
    return ({ ship: shipCommand, confirm: confirmCommand, bind })[command](target, args.slice(2));
  }
  return misuse(`The arguments of ${command} are not valid`, command);
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(`KAAL PACKAGES: ${(error as Error).message}`);
  process.exitCode = 2;
}
