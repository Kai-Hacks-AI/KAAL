#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { contentDigest, copyFile, digest, npmPack } from './content.mjs';
import { pack } from './pack.mjs';
import { prepareBuild } from './build.mjs';
import { confirm, ship } from './ship.mjs';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

function checkContents(manifest, files, findings) {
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

const IDENTITY = 'identity.json';
const NUMBER = '(?:0|[1-9]\\d*)';
const IDENTIFIER = '(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)';
const SEMVER = `(${NUMBER}\\.${NUMBER}\\.${NUMBER}(?:-${IDENTIFIER}(?:\\.${IDENTIFIER})*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?)`;
const isSemver = value => typeof value === 'string' && new RegExp(`^${SEMVER}$`).test(value);

// SemVer precedence (build metadata ignored): negative when a precedes b.
function compareSemver(a, b) {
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
function resolveVersion(manifest, directory) {
  if (manifest.version !== undefined) return manifest.version;
  const listed = spawnSync('git', ['tag', '--points-at', 'HEAD'], { cwd: directory, encoding: 'utf8' });
  const tags = listed.error || listed.status !== 0 ? [] : listed.stdout.split('\n').map(tag => tag.trim()).filter(Boolean);
  const prefix = `${manifest.name}@`;
  const own = tags.filter(tag => tag.startsWith(prefix)).map(tag => tag.slice(prefix.length)).filter(isSemver);
  const generic = tags.map(tag => tag.replace(/^v/, '')).filter(tag => !tag.includes('@') && isSemver(tag));
  const candidates = own.length ? own : generic;
  return candidates.sort(compareSemver).at(-1) ?? '0.0.0';
}

async function saveSelection(directory, manifestBytes, paths, result) {
  const selection = mkdtempSync(join(tmpdir(), 'kaal-pick-'));
  try {
    const files = [];
    for (const path of [...paths].sort()) {
      files.push(await copyFile(directory, join(selection, 'dist'), path));
    }
    if (files.find(file => file.path === 'package.json').integrity !== await digest(manifestBytes)) {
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

async function pick(candidate, toolchain) {
  const directory = resolve(candidate);
  const manifestBytes = readFileSync(join(directory, 'package.json'));
  const manifest = JSON.parse(manifestBytes);
  const findings = [];
  for (const field of ['name', 'license']) {
    if (typeof manifest[field] !== 'string' || !manifest[field].trim()) findings.push(`Missing manifest ${field}`);
  }
  if (manifest.version !== undefined && !isSemver(manifest.version)) {
    findings.push('Manifest version must be a valid SemVer');
  }
  if (manifest.private !== undefined && typeof manifest.private !== 'boolean') findings.push('Manifest private must be a boolean');
  if (!Array.isArray(manifest.files) || !manifest.files.length || manifest.files.some(entry => typeof entry !== 'string' || !entry.trim())) {
    findings.push('Manifest files must list the intended shipping contents');
  }
  const build = !findings.length && manifest.kaalBuild !== undefined
    ? prepareBuild(directory, manifest.kaalBuild, toolchain)
    : undefined;
  let staging;
  try {
    let packageRoot = build?.directory ?? directory;
    let stampedBytes = manifestBytes;
    const version = findings.length ? manifest.version ?? null : resolveVersion(manifest, directory);
    if (!findings.length) {
      if (!build) {
        staging = mkdtempSync(join(tmpdir(), 'kaal-stage-'));
        packageRoot = join(staging, 'package');
        cpSync(directory, packageRoot, { recursive: true, filter: path => path !== join(directory, '.git') });
      }
      if (manifest.files.some(entry => entry.replace(/^\.\//, '') === IDENTITY)) {
        findings.push(`The package must not declare ${IDENTITY}: PACKAGES writes it`);
      }
      stampedBytes = Buffer.from(JSON.stringify({ ...manifest, version, files: [...manifest.files, IDENTITY] }, null, 2) + '\n');
      writeFileSync(join(packageRoot, 'package.json'), stampedBytes);
    }
    const paths = findings.length ? undefined : new Set(npmPack(packageRoot, ['--dry-run']).files.map(({ path }) => path));
    if (paths) {
      checkContents(manifest, paths, findings);
      if (paths.has(IDENTITY)) findings.push(`The package already contains ${IDENTITY}`);
    }
    if (build && [...paths].some(path => /(?<!\.d)\.[cm]?ts$/.test(path))) {
      findings.push('The declared build includes TypeScript runtime sources in the release');
    }
    const result = {
      verdict: findings.length ? 'needs-fix' : 'ready-to-pack',
      name: manifest.name ?? null,
      version,
      visibility: manifest.private === true ? 'private' : 'public',
      findings,
      ...(build && { build: { compiler: build.compiler, typings: build.typings } }),
    };
    console.log(JSON.stringify(findings.length ? result : await saveSelection(packageRoot, stampedBytes, paths, result), null, 2));
    return findings.length ? 1 : 0;
  } finally {
    build?.cleanup();
    if (staging) rmSync(staging, { recursive: true, force: true });
  }
}

// Help and misuse follow the common command contract; its library says how (SHARES). Everything a command judges, and its own
// reports, are unchanged.
const COMMANDS = {
  pick: { purpose: 'select what a package ships and qualify it', usage: 'kaal-packages pick <package-dir> [--compiler <toolchain-dir>]' },
  pack: { purpose: 'pack a selection into a verified tarball', usage: 'kaal-packages pack <pick.json> --tool-tarball <file>' },
  ship: { purpose: 'deliver a packed tarball to a destination', usage: 'kaal-packages ship <pack.json> --destination <dir> --dist-tag <tag> --authorization <file>' },
  confirm: { purpose: 'verify that a delivery is what was packed', usage: 'kaal-packages confirm <pack.json> --destination <dir> --dist-tag <tag>' },
};
const USAGE = Object.values(COMMANDS).map(command => command.usage).join(' | ');
const isHelpWord = word => word === 'help' || word === '--help' || word === '-h';

function help(args) {
  const named = COMMANDS[args[0]];
  const command = named ? `kaal-packages ${args[0]}` : 'kaal-packages';
  process.stdout.write(helpText({
    command,
    purpose: named ? named.purpose : 'Pick, Pack, Ship and Confirm a package',
    usage: named ? named.usage : USAGE,
  }));
  return 0;
}

function misuse(args) {
  const message = args.length ? `The command was not understood: ${args.join(' ')}` : 'No command was given';
  console.error(`KAAL PACKAGES: ${message}`);
  const result = createResult({
    tool: 'kaal-packages',
    kind: 'deterministic',
    execution: 'ERROR',
    diagnostics: [{ code: 'USAGE', message: `${message}. Usage: ${USAGE}` }],
  });
  console.log(serialize(result));
  return exitCodeOf(result);
}

async function main(args) {
  if (['pick', 'pack'].includes(args[0]) && args[1]?.startsWith('-') && args[1] !== '--help' && args[1] !== '-h') return misuse(args);
  if (isHelpRequest(args) || (COMMANDS[args[0]] && args.length === 2 && isHelpWord(args[1]))) return help(args);
  const [command, target, option, toolTarball] = args;
  if (command === 'pick' && target && args.length === 2) return pick(target);
  if (command === 'pick' && target && args.length === 4 && option === '--compiler' && toolTarball) return pick(target, toolTarball);
  const toolOption = args.length === 4 && option === '--tool-tarball' && toolTarball;
  if (command === 'pack' && target && (args.length === 2 || toolOption)) {
    console.log(JSON.stringify(await pack(target, toolTarball), null, 2));
    return 0;
  }
  if ((command === 'ship' || command === 'confirm') && target) {
    return (command === 'ship' ? ship : confirm)(target, args.slice(2));
  }
  return misuse(args);
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(`KAAL PACKAGES: ${error.message}`);
  process.exitCode = 2;
}
