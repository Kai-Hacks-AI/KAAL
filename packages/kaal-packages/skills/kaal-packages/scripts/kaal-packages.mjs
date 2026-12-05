#!/usr/bin/env node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { contentDigest, copyFile, digest, npmPack } from './content.mjs';
import { pack } from './pack.mjs';
import { prepareBuild } from './build.mjs';
import { confirm, ship } from './ship.mjs';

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
    const receipt = { ...result, layout: 'dist', files, contentIntegrity: await contentDigest(files) };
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
  for (const field of ['name', 'version', 'license']) {
    if (typeof manifest[field] !== 'string' || !manifest[field].trim()) findings.push(`Missing manifest ${field}`);
  }
  if (manifest.private !== undefined && typeof manifest.private !== 'boolean') findings.push('Manifest private must be a boolean');
  if (!Array.isArray(manifest.files) || !manifest.files.length || manifest.files.some(entry => typeof entry !== 'string' || !entry.trim())) {
    findings.push('Manifest files must list the intended shipping contents');
  }
  const build = !findings.length && manifest.kaalBuild !== undefined
    ? prepareBuild(directory, manifest.kaalBuild, toolchain)
    : undefined;
  try {
    const packageRoot = build?.directory ?? directory;
    const paths = findings.length ? undefined : new Set(npmPack(packageRoot, ['--dry-run']).files.map(({ path }) => path));
    if (paths) checkContents(manifest, paths, findings);
    if (build && [...paths].some(path => /(?<!\.d)\.[cm]?ts$/.test(path))) {
      findings.push('The declared build includes TypeScript runtime sources in the release');
    }
    const result = {
      verdict: findings.length ? 'needs-fix' : 'ready-to-pack',
      name: manifest.name ?? null,
      version: manifest.version ?? null,
      visibility: manifest.private === true ? 'private' : 'public',
      findings,
      ...(build && { build: { compiler: build.compiler, typings: build.typings } }),
    };
    console.log(JSON.stringify(findings.length ? result : await saveSelection(packageRoot, manifestBytes, paths, result), null, 2));
    return findings.length ? 1 : 0;
  } finally {
    build?.cleanup();
  }
}

async function main(args) {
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
  console.error('Usage: kaal-packages pick <package-dir> [--compiler <toolchain-dir>] | kaal-packages pack <pick.json> --tool-tarball <file> | kaal-packages ship <pack.json> --destination <dir> --dist-tag <tag> --authorization <file> | kaal-packages confirm <pack.json> --destination <dir> --dist-tag <tag>');
  return 2;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(`KAAL PACKAGES: ${error.message}`);
  process.exitCode = 2;
}
