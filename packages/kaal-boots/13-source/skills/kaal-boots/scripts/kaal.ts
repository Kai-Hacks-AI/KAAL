#!/usr/bin/env node
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createResult, exitCodeOf, helpText, serialize } from '@kaihacksai/kaal-shares';

const packageName = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// The SHARES command contract decides what a result and an exit code mean; BOOTS only classifies what happened.
// A refusal is a finding about the workspace or package (FAIL). Misuse is a wrong command line (ERROR). Anything else
// that goes wrong while running is an execution problem (ERROR).
class Refusal extends Error {}
class Misuse extends Error {}

function workspacePath(workspace: string, value: string | undefined): string {
  const parts = value?.split('/') ?? [];
  if (!parts.length || parts.some((part: string) => !part || ['.', '..', 'node_modules', '.git'].includes(part) || /[<>:\\%#?\u0000-\u001f]/.test(part))) {
    throw new Misuse('Choose a workspace-relative deployment directory and instructions file.');
  }
  let path = workspace;
  for (const part of parts) {
    path = join(path, part);
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Refusal(`The consumer path includes a symbolic link: ${path}`);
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

function install(workspace: string, name: string | undefined, skill: string | undefined, values: Record<string, string | undefined>): string {
  if (!name || !skill || !packageName.test(name) || !skillName.test(skill) || skill.length > 64) {
    throw new Misuse('Provide an installed npm package name and an Agent Skill name.');
  }
  const target = workspacePath(workspace, `${values['skills-dir'] ?? ''}/${skill}`);
  const instructions = workspacePath(workspace, values.instructions);
  const skillFile = join(target, 'SKILL.md');
  if (target === instructions || instructions.startsWith(target + sep) || target.startsWith(instructions + sep)) {
    throw new Misuse('Choose agent instructions outside the deployed Skill.');
  }
  const source = join(workspace, 'node_modules', name, 'skills', skill);
  if (!lstatSync(join(source, 'SKILL.md'), { throwIfNoEntry: false })?.isFile()) {
    throw new Refusal(`Installed package ${name} does not ship Skill ${skill}.`);
  }
  mkdirSync(dirname(instructions), { recursive: true });
  const lock = `${instructions}.kaal-install-lock`;
  mkdirSync(lock);
  try {
    const current = lstatSync(instructions, { throwIfNoEntry: false }) ? readFileSync(instructions, 'utf8') : '';
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!sameTree(source, target)) throw new Refusal(`A different Skill already exists at ${relative(workspace, target)}.`);
    } else {
      deploy(source, target);
    }
    const link = relative(dirname(instructions), skillFile).split(sep).join('/');
    register(instructions, current, `- [${skill}](<${link}>)`);
  } finally {
    rmdirSync(lock);
  }
  return relative(workspace, skillFile);
}

// The CASE standard ships at the package root; this script is at skills/kaal-boots/scripts/ in the installed package.
const standard = fileURLToPath(new URL('../../../case/', import.meta.url));

function init(workspace: string, values: Record<string, string | undefined>): string {
  const target = workspacePath(workspace, `${values.dir ?? '.kaal'}/case`);
  const instructions = workspacePath(workspace, values.instructions ?? 'AGENTS.md');
  if (target === instructions || instructions.startsWith(target + sep) || target.startsWith(instructions + sep)) {
    throw new Misuse('Choose agent instructions outside the delivered standard.');
  }
  mkdirSync(dirname(instructions), { recursive: true });
  const lock = `${instructions}.kaal-install-lock`;
  mkdirSync(lock);
  try {
    const current = lstatSync(instructions, { throwIfNoEntry: false }) ? readFileSync(instructions, 'utf8') : '';
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!sameTree(standard, target)) throw new Refusal(`A different CASE standard already exists at ${relative(workspace, target)}.`);
    } else {
      deploy(standard, target);
    }
    const link = relative(dirname(instructions), join(target, 'CASE.md')).split(sep).join('/');
    register(instructions, current, `- [KAAL CASE](<${link}>)`);
  } finally {
    rmdirSync(lock);
  }
  return relative(workspace, join(target, 'CASE.md'));
}

// A capability is a package installed by npm in the workspace. Installing it puts the package, as delivered, into `.kaal`, which is the
// installed truth: npm only transports it. Nothing is restructured and the agent instructions are not touched.
function installCapability(workspace: string, name: string, values: Record<string, string | undefined>): string {
  if (!packageName.test(name)) throw new Misuse('Provide an installed npm package name.');
  const target = workspacePath(workspace, `${values.dir ?? '.kaal'}/capabilities/${name}`);
  const source = join(workspace, 'node_modules', name);
  if (!lstatSync(join(source, 'package.json'), { throwIfNoEntry: false })?.isFile()) {
    throw new Refusal(`Package ${name} is not installed in this workspace.`);
  }
  mkdirSync(dirname(target), { recursive: true });
  const lock = `${target}.kaal-install-lock`;
  mkdirSync(lock);
  try {
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!sameTree(source, target)) throw new Refusal(`A different capability already exists at ${relative(workspace, target).split(sep).join('/')}.`);
    } else {
      deploy(source, target);
    }
  } finally {
    rmdirSync(lock);
  }
  return relative(workspace, target).split(sep).join('/');
}

const usage = `kaal init [<package>] [--dir <directory>] [--instructions <file>]
  kaal install <package> <skill> --skills-dir <directory> --instructions <file>`;

// Help is answered through the SHARES help convention, which supplies the exit-code and result contract.
const help = helpText({
  command: 'kaal',
  purpose: 'KAAL BOOTS: init writes the CASE standard and registers it, init <package> installs an installed npm package into .kaal as a capability, install copies a Skill from an installed npm package and registers it',
  usage,
  examples: ['kaal init', 'kaal install <package> <skill> --skills-dir .agents/skills --instructions AGENTS.md'],
});

const tool = 'kaal';

function emit(result: ReturnType<typeof createResult>, message?: string): void {
  if (message) console.error(message);
  process.stdout.write(serialize(result) + '\n');
  process.exitCode = exitCodeOf(result);
}

const pass = (path: string): void => emit(createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', detail: { path } }));
const fail = (message: string, code: string): void => emit(createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL', diagnostics: [{ code, message }] }), message);
const error = (message: string, code: string): void => emit(createResult({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code, message }] }), message);

try {
  const { values: { help: wantsHelp, ...values }, positionals: [command, name, skill, ...extra] } = parseArgs({
    allowPositionals: true,
    options: { 'skills-dir': { type: 'string' }, instructions: { type: 'string' }, dir: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  });
  const workspace = realpathSync(process.cwd());
  if (wantsHelp || command === 'help' || !command) {
    process.stdout.write(help);
  } else if (command === 'init' && !name && !extra.length) {
    pass(init(workspace, values));
  } else if (command === 'init' && name && !skill && !extra.length) {
    pass(installCapability(workspace, name, values));
  } else if (command === 'install' && !extra.length) {
    pass(install(workspace, name, skill, values));
  } else if (command !== 'init' && command !== 'install') {
    throw new Misuse(`kaal: unknown command '${command}'. Run 'kaal help' for usage.`);
  } else {
    throw new Misuse(`Usage:\n  ${usage}\nRun 'kaal help' for more.`);
  }
} catch (cause) {
  const message = (cause as Error).message;
  if (cause instanceof Refusal) fail(message, 'REFUSED');
  else if (cause instanceof Misuse) error(message, 'USAGE');
  else error(message, 'EXECUTION');
}
