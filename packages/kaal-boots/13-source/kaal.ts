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

function install(workspace: string, name: string | undefined, skill: string | undefined, values: Record<string, string | boolean | undefined>): void {
  if (!name || !skill || !packageName.test(name) || !skillName.test(skill) || skill.length > 64) {
    throw new Error('Provide an installed npm package name and an Agent Skill name.');
  }
  const target = workspacePath(workspace, `${(values['skills-dir'] as string | undefined) ?? ''}/${skill}`);
  const instructions = workspacePath(workspace, values.instructions as string | undefined);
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

// Registry. The installed truth lives under <dir>/packages/<package>/ (identity.json beside skills/<name>/),
// and <dir>/registry.json records what is registered. Placements are never recorded: they are observed on disk.
// BOOTS preserves the identity a package delivers in identity.json (version, digest) and never derives or alters it.
const registryFormat = 'kaal-boots/registry@1';
const placements: Record<string, string> = { agents: '.agents/skills', claude: '.claude/skills' };

type Registered = { version: string; digest: string; skills: string[] };

function readRegistry(workspace: string, dir: string): Record<string, Registered> {
  const file = join(workspacePath(workspace, dir), 'registry.json');
  if (!lstatSync(file, { throwIfNoEntry: false })) return {};
  const registry = JSON.parse(readFileSync(file, 'utf8'));
  if (registry?.format !== registryFormat || typeof registry.packages !== 'object') throw new Error(`Unsupported registry at ${relative(workspace, file)}.`);
  return registry.packages;
}

function writeRegistry(workspace: string, dir: string, packages: Record<string, Registered>): void {
  const root = workspacePath(workspace, dir);
  const sorted = Object.fromEntries(Object.keys(packages).sort().map((key: string) => [key, packages[key]]));
  const temporary = mkdtempSync(join(root, '.kaal-registry-'));
  try {
    writeFileSync(join(temporary, 'registry.json'), JSON.stringify({ format: registryFormat, packages: sorted }, null, 2) + '\n');
    renameSync(join(temporary, 'registry.json'), join(root, 'registry.json'));
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function installedPackage(workspace: string, dir: string, name: string): string {
  return workspacePath(workspace, `${dir}/packages/${name}`);
}

function withLock<T>(workspace: string, dir: string, action: () => T): T {
  const root = workspacePath(workspace, dir);
  mkdirSync(root, { recursive: true });
  const lock = join(root, 'registry.kaal-lock');
  mkdirSync(lock);
  try {
    return action();
  } finally {
    rmdirSync(lock);
  }
}

function registerPackage(workspace: string, name: string | undefined, values: Record<string, string | boolean | undefined>): void {
  if (!name || !packageName.test(name)) throw new Error('Provide an installed npm package name.');
  const dir = (values.dir as string | undefined) ?? '.kaal';
  const source = join(workspace, 'node_modules', name);
  const identityFile = join(source, 'identity.json');
  if (!lstatSync(identityFile, { throwIfNoEntry: false })?.isFile()) throw new Error(`Installed package ${name} supplies no identity.json.`);
  const identity = JSON.parse(readFileSync(identityFile, 'utf8'));
  if (typeof identity?.version !== 'string' || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(identity.version) || typeof identity?.digest !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(identity.digest)) {
    throw new Error(`Package ${name} supplies an invalid identity.json: it needs a SemVer version and a sha256 digest.`);
  }
  const skillsSource = join(source, 'skills');
  const skills = lstatSync(skillsSource, { throwIfNoEntry: false })?.isDirectory()
    ? readdirSync(skillsSource).filter((entry: string) => skillName.test(entry) && lstatSync(join(skillsSource, entry, 'SKILL.md'), { throwIfNoEntry: false })?.isFile()).sort()
    : [];
  withLock(workspace, dir, () => {
    const registry = readRegistry(workspace, dir);
    const target = installedPackage(workspace, dir, name);
    const known = registry[name];
    if (known && (known.version !== identity.version || known.digest !== identity.digest)) {
      throw new Error(`${name} ${known.version} is already installed; updating is not supported here.`);
    }
    if (known && !lstatSync(target, { throwIfNoEntry: false })) {
      throw new Error(`${name}@${identity.version} is registered, but its installed package directory ${relative(workspace, target)} is missing. Repair is not supported here.`);
    }
    if (lstatSync(target, { throwIfNoEntry: false })) {
      if (!known) throw new Error(`An unregistered package already exists at ${relative(workspace, target)}.`);
      // Same identity again: the installed content must still be what the package delivers. Report, never repair.
      const intact = sameTree(identityFile, join(target, 'identity.json')) && known.skills.join('\n') === skills.join('\n')
        && skills.every((skill: string) => sameTree(join(skillsSource, skill), join(target, 'skills', skill)));
      if (!intact) throw new Error(`${name}@${identity.version} is registered, but its installed content under ${relative(workspace, target)} is missing or modified. Repair is not supported here.`);
    } else {
      const temporary = mkdtempSync(join(workspacePath(workspace, dir), '.kaal-install-'));
      try {
        mkdirSync(join(temporary, 'package', 'skills'), { recursive: true });
        cpSync(identityFile, join(temporary, 'package', 'identity.json'));
        for (const skill of skills) cpSync(join(skillsSource, skill), join(temporary, 'package', 'skills', skill), { recursive: true });
        mkdirSync(dirname(target), { recursive: true });
        renameSync(join(temporary, 'package'), target);
      } finally {
        rmSync(temporary, { recursive: true, force: true });
      }
    }
    writeRegistry(workspace, dir, { ...registry, [name]: { version: identity.version, digest: identity.digest, skills } });
  });
  process.stdout.write(`${name}@${identity.version}\n`);
}

function skillState(workspace: string, dir: string, name: string, skill: string) {
  const path = `${dir}/packages/${name}/skills/${skill}`;
  const installed = join(installedPackage(workspace, dir, name), 'skills', skill);
  const present = !!lstatSync(join(installed, 'SKILL.md'), { throwIfNoEntry: false })?.isFile();
  const where = Object.fromEntries(Object.entries(placements).map(([key, base]) => {
    const target = join(workspace, base, skill);
    return [key, !lstatSync(target, { throwIfNoEntry: false }) ? 'absent' : present && sameTree(installed, target) ? 'same' : 'differs'];
  }));
  return { name: skill, installed: present, path, placements: where };
}

function list(workspace: string, values: Record<string, string | boolean | undefined>): void {
  const dir = (values.dir as string | undefined) ?? '.kaal';
  const registry = readRegistry(workspace, dir);
  const entries = Object.keys(registry).sort().map((name: string) => ({
    package: name,
    version: registry[name].version,
    digest: registry[name].digest,
    skills: registry[name].skills.map((skill: string) => skillState(workspace, dir, name, skill)),
  }));
  if (values.json) {
    process.stdout.write(JSON.stringify({ entries }, null, 2) + '\n');
  } else {
    for (const entry of entries) {
      process.stdout.write(`${entry.package}@${entry.version} ${entry.digest}\n`);
      for (const skill of entry.skills) process.stdout.write(`  ${skill.name} ${skill.installed ? 'installed' : 'missing'} agents:${skill.placements.agents} claude:${skill.placements.claude}\n`);
    }
  }
}

function place(workspace: string, skill: string | undefined, values: Record<string, string | boolean | undefined>): void {
  const dir = (values.dir as string | undefined) ?? '.kaal';
  const base = typeof values.to === 'string' ? placements[values.to] : undefined;
  if (!skill || !skillName.test(skill) || !base) throw new Error('Provide a Skill name and --to agents or --to claude.');
  const registry = readRegistry(workspace, dir);
  const holders = Object.keys(registry).sort().filter((name: string) => registry[name].skills.includes(skill));
  const candidates = values.from ? holders.filter((name: string) => name === values.from) : holders;
  if (!candidates.length) throw new Error(`No installed package supplies Skill ${skill}${values.from ? ` from ${values.from}` : ''}.`);
  if (candidates.length > 1) throw new Error(`Skill ${skill} is supplied by several packages: ${candidates.join(', ')}. Choose one with --from <package>.`);
  const source = join(installedPackage(workspace, dir, candidates[0]), 'skills', skill);
  const target = workspacePath(workspace, `${base}/${skill}`);
  if (lstatSync(target, { throwIfNoEntry: false })) {
    if (!sameTree(source, target)) throw new Error(`A different Skill already exists at ${relative(workspace, target)}.`);
  } else {
    deploy(source, target);
  }
  process.stdout.write(`${relative(workspace, join(target, 'SKILL.md'))}\n`);
}

// The CASE standard ships beside dist/ in the package.
const standard = fileURLToPath(new URL('../case/', import.meta.url));

function init(workspace: string, values: Record<string, string | boolean | undefined>): void {
  const target = workspacePath(workspace, `${(values.dir as string | undefined) ?? '.kaal'}/case`);
  const instructions = workspacePath(workspace, (values.instructions as string | undefined) ?? 'AGENTS.md');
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
kaal init <package> [--dir <directory>]
kaal list [--json] [--dir <directory>]
kaal place <skill> --to agents|claude [--from <package>] [--dir <directory>]
kaal install <package> <skill> --skills-dir <directory> --instructions <file>`;

const help = `kaal - KAAL BOOTS

Usage:
${usage.replace(/^/gm, '  ')}
  kaal help | --help | -h

Commands:
  init             Write the CASE standard to <directory> (default .kaal) and register one link in the agent instructions
  init <package>   Install an npm-delivered package into <directory>/packages and register it with its version and digest
  list             Report what is registered, installed and placed (--json for machines)
  place            Copy an installed Skill to .agents/skills or .claude/skills, never over different content
  install          Copy a Skill from an installed npm package into <directory> and register it in the agent instructions
  help             Show this help
`;

try {
  const { values: { help: wantsHelp, ...values }, positionals: [command, name, skill, ...extra] } = parseArgs({
    allowPositionals: true,
    options: { 'skills-dir': { type: 'string' }, instructions: { type: 'string' }, dir: { type: 'string' }, to: { type: 'string' }, from: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  const workspace = realpathSync(process.cwd());
  if (wantsHelp || command === 'help' || !command) {
    process.stdout.write(help);
  } else if (command === 'init' && !name && !skill && !extra.length) {
    init(workspace, values);
  } else if (command === 'init' && !skill && !extra.length) {
    registerPackage(workspace, name, values);
  } else if (command === 'list' && !name && !extra.length) {
    list(workspace, values);
  } else if (command === 'place' && !skill && !extra.length) {
    place(workspace, name, values);
  } else if (command === 'install' && !extra.length) {
    install(workspace, name, skill, values);
  } else if (!['init', 'install', 'list', 'place'].includes(command)) {
    throw new Error(`kaal: unknown command '${command}'. Run 'kaal help' for usage.`);
  } else {
    throw new Error(`Usage:\n${usage.replace(/^/gm, '  ')}\nRun 'kaal help' for more.`);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
