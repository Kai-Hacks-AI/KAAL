#!/usr/bin/env node
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const packageName = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function workspacePath(workspace: string, value: string | undefined): string {
  const parts = value?.split('/') ?? [];
  if (!parts.length || parts.some((part: string) => !part || ['.', '..', 'node_modules', '.git'].includes(part) || /[<>:\\%#?\u0000-\u001f]/.test(part))) {
    throw new Error('Choose a workspace-relative deployment directory and instructions file.');
  }
  let path = workspace;
  for (const part of parts) {
    path = join(path, part);
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`The consumer path includes a symbolic link: ${path}`);
    }
  }
  return path;
}

function sameTree(source: string, target: string): boolean {
  const sourceStat = lstatSync(source);
  const targetStat = lstatSync(target, { throwIfNoEntry: false });
  if (sourceStat.isFile() && targetStat?.isFile()) {
    return (sourceStat.mode & 0o111) === (targetStat.mode & 0o111) && readFileSync(source).equals(readFileSync(target));
  }
  if (!sourceStat.isDirectory() || !targetStat?.isDirectory()) return false;
  const entries = readdirSync(source);
  return entries.length === readdirSync(target).length && entries.every((entry: string) => sameTree(join(source, entry), join(target, entry)));
}

function deploy(source: string, target: string): void {
  mkdirSync(dirname(target), { recursive: true });
  const temporary = mkdtempSync(join(dirname(target), '.kaal-install-'));
  const staged = join(temporary, 'skill');
  try {
    cpSync(source, staged, {
      recursive: true,
      filter(path: string) {
        const stat = lstatSync(path);
        if (!stat.isFile() && !stat.isDirectory()) throw new Error(`Unsupported Skill entry: ${path}`);
        return true;
      },
    });
    renameSync(staged, target);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function register(instructions: string, current: string, entry: string): void {
  if (current.split(/\r?\n/).includes(entry)) return;
  const eol = current.includes('\r\n') ? '\r\n' : '\n';
  const separator = current && !current.endsWith(eol + eol) ? (current.endsWith(eol) ? eol : eol + eol) : '';
  const temporary = mkdtempSync(join(dirname(instructions), '.kaal-link-'));
  const staged = join(temporary, 'instructions');
  try {
    writeFileSync(staged, current + separator + entry + eol, {
      mode: statSync(instructions, { throwIfNoEntry: false })?.mode ?? 0o666,
    });
    renameSync(staged, instructions);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function install(workspace: string, name: string | undefined, skill: string | undefined, values: Record<string, string | undefined>): void {
  if (!name || !skill || !packageName.test(name) || !skillName.test(skill) || skill.length > 64) {
    throw new Error('Provide an installed npm package name and an Agent Skill name.');
  }
  const target = workspacePath(workspace, `${values['skills-dir'] ?? ''}/${skill}`);
  const instructions = workspacePath(workspace, values.instructions);
  const skillFile = join(target, 'SKILL.md');
  if (target === instructions || instructions.startsWith(target + sep) || target.startsWith(instructions + sep)) {
    throw new Error('Choose agent instructions outside the deployed Skill.');
  }
  const source = join(workspace, 'node_modules', name, 'skills', skill);
  if (!lstatSync(join(source, 'SKILL.md'), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Installed package ${name} does not ship Skill ${skill}.`);
  }
  mkdirSync(dirname(instructions), { recursive: true });
  const lock = `${instructions}.kaal-install-lock`;
  mkdirSync(lock);
  try {
    const current = lstatSync(instructions, { throwIfNoEntry: false }) ? readFileSync(instructions, 'utf8') : '';
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!sameTree(source, target)) throw new Error(`A different Skill already exists at ${relative(workspace, target)}.`);
    } else {
      deploy(source, target);
    }
    const link = relative(dirname(instructions), skillFile).split(sep).join('/');
    register(instructions, current, `- [${skill}](<${link}>)`);
  } finally {
    rmdirSync(lock);
  }
  process.stdout.write(`${relative(workspace, skillFile)}\n`);
}

// The CASE standard ships beside dist/ in the package.
const standard = fileURLToPath(new URL('../case/', import.meta.url));

function init(workspace: string, values: Record<string, string | undefined>): void {
  const target = workspacePath(workspace, `${values.dir ?? '.kaal'}/case`);
  const instructions = workspacePath(workspace, values.instructions ?? 'AGENTS.md');
  if (target === instructions || instructions.startsWith(target + sep) || target.startsWith(instructions + sep)) {
    throw new Error('Choose agent instructions outside the delivered standard.');
  }
  mkdirSync(dirname(instructions), { recursive: true });
  const lock = `${instructions}.kaal-install-lock`;
  mkdirSync(lock);
  try {
    const current = lstatSync(instructions, { throwIfNoEntry: false }) ? readFileSync(instructions, 'utf8') : '';
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!sameTree(standard, target)) throw new Error(`A different CASE standard already exists at ${relative(workspace, target)}.`);
    } else {
      deploy(standard, target);
    }
    const link = relative(dirname(instructions), join(target, 'CASE.md')).split(sep).join('/');
    register(instructions, current, `- [KAAL CASE](<${link}>)`);
  } finally {
    rmdirSync(lock);
  }
  process.stdout.write(`${relative(workspace, join(target, 'CASE.md'))}\n`);
}

const usage = `kaal init [--dir <directory>] [--instructions <file>]
kaal install <package> <skill> --skills-dir <directory> --instructions <file>`;

const help = `kaal - KAAL BOOTS

Usage:
${usage.replace(/^/gm, '  ')}
  kaal help | --help | -h

Commands:
  init     Write the CASE standard to <directory> (default .kaal) and register one link in the agent instructions
  install  Copy a Skill from an installed npm package into <directory> and register it in the agent instructions
  help     Show this help
`;

try {
  const { values: { help: wantsHelp, ...values }, positionals: [command, name, skill, ...extra] } = parseArgs({
    allowPositionals: true,
    options: { 'skills-dir': { type: 'string' }, instructions: { type: 'string' }, dir: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  });
  const workspace = realpathSync(process.cwd());
  if (wantsHelp || command === 'help' || !command) {
    process.stdout.write(help);
  } else if (command === 'init' && !name && !extra.length) {
    init(workspace, values);
  } else if (command === 'install' && !extra.length) {
    install(workspace, name, skill, values);
  } else if (command !== 'init' && command !== 'install') {
    throw new Error(`kaal: unknown command '${command}'. Run 'kaal help' for usage.`);
  } else {
    throw new Error(`Usage:\n${usage.replace(/^/gm, '  ')}\nRun 'kaal help' for more.`);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
