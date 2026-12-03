#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

function source(directory, supplied, findings) {
  const head = run('git', ['rev-parse', '--verify', 'HEAD'], directory);
  if (head.status !== 0) {
    if (!supplied) findings.push('Supply the verified source commit for an export with --revision');
    return { revision: supplied ?? null, revisionSource: supplied ? 'caller' : null };
  }
  const revision = head.stdout.trim();
  if (supplied && supplied !== revision) findings.push('The supplied revision differs from Git HEAD');
  const status = run('git', ['status', '--porcelain', '--untracked-files=all', '--', '.'], directory);
  if (status.status !== 0) throw new Error(status.stderr.trim() || 'Cannot inspect the candidate working tree');
  if (status.stdout.trim()) findings.push('The package directory has changes outside Git HEAD');
  return { revision, revisionSource: 'git' };
}

function inventory(directory) {
  const args = ['pack', '--dry-run', '--json', '--ignore-scripts', '--offline', '--workspaces=false'];
  const npm = process.env.npm_execpath;
  const result = npm ? run(process.execPath, [npm, ...args], directory) : run('npm', args, directory);
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'npm could not list the intended tarball');
  return new Set(JSON.parse(result.stdout)[0].files.map(({ path }) => path));
}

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
  const skills = new Set([...files].filter(path => path.startsWith('skills/')).map(path => path.split('/')[1]));
  for (const skill of skills) {
    if (!files.has(`skills/${skill}/SKILL.md`)) findings.push(`The tarball is missing skills/${skill}/SKILL.md`);
  }
  for (const file of files) {
    if (/^(test|15-test)\//.test(file)) findings.push(`Source verification is included in the tarball: ${file}`);
  }
}

function pick(args) {
  const [command, candidate, flag, supplied] = args;
  if (command !== 'pick' || !candidate ||
      !(args.length === 2 || (args.length === 4 && flag === '--revision' && /^[a-f\d]{40}$/.test(supplied)))) {
    console.error('Usage: kaal-packages pick <package-dir> [--revision <commit>]');
    return 2;
  }
  const directory = resolve(candidate);
  const manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  const findings = [];
  const origin = source(directory, supplied, findings);
  for (const field of ['name', 'version', 'license']) {
    if (typeof manifest[field] !== 'string' || !manifest[field].trim()) findings.push(`Missing manifest ${field}`);
  }
  if (manifest.private !== undefined && typeof manifest.private !== 'boolean') findings.push('Manifest private must be a boolean');
  if (!Array.isArray(manifest.files) || !manifest.files.length || manifest.files.some(entry => typeof entry !== 'string' || !entry.trim())) {
    findings.push('Manifest files must list the intended shipping contents');
  } else {
    checkContents(manifest, inventory(directory), findings);
  }
  console.log(JSON.stringify({
    verdict: findings.length ? 'needs-fix' : 'ready-to-pack',
    name: manifest.name ?? null,
    version: manifest.version ?? null,
    visibility: manifest.private === true ? 'private' : 'public',
    ...origin,
    findings,
  }, null, 2));
  return findings.length ? 1 : 0;
}

try {
  process.exitCode = pick(process.argv.slice(2));
} catch (error) {
  console.error(`Cannot pick: ${error.message}`);
  process.exitCode = 2;
}
