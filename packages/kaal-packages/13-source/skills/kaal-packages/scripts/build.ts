import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathIn, toolRoot, withNeeded, type Manifest } from './content.ts';

function runCompiler(compiler: string, args: string[], cwd: string): string {
  const result = spawnSync(process.execPath, [compiler, ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const details = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`Declared build failed: ${details || result.signal || result.status}`);
  }
  return result.stdout.trim();
}

// The build qualifies only runnable JavaScript, wherever the compile put it.
const emitsRunnableJavaScript = (directory: string) => existsSync(directory) && readdirSync(directory, { recursive: true, withFileTypes: true })
  .some(entry => entry.isFile() && /\.[cm]?js$/.test(entry.name));

const packageRoot = toolRoot();

const label = (name: string) => (name === 'typescript' ? 'compiler' : name === '@types/node' ? 'typings' : 'toolchain package');

// A dependency pinned to a local tarball (`file:vendor/<scope>-<name>-<version>.tgz`, how a library such as SHARES is
// bundled before it is on npmjs) carries its pin in the tarball name. Every other pin is the version itself.
function pinnedVersion(name: string, spec: unknown): unknown {
  if (typeof spec !== 'string' || !spec.startsWith('file:')) return spec;
  const prefix = `${name.replace(/^@/, '').replace('/', '-')}-`;
  const file = spec.slice(spec.lastIndexOf('/') + 1);
  return file.startsWith(prefix) && file.endsWith('.tgz') ? file.slice(prefix.length, -'.tgz'.length) : spec;
}

// The pin of a toolchain package: the manifest's, or, in a built package whose manifest no longer lists it because the Skill
// carries it, the version of the copy the Skill carries. Pick checked that copy against the pin when it built the package.
function pinOf(name: string): unknown {
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  if (manifest.dependencies?.[name] !== undefined) return pinnedVersion(name, manifest.dependencies[name]);
  try {
    return JSON.parse(readFileSync(join(packageRoot, 'skills', 'kaal-packages', 'node_modules', name, 'package.json'), 'utf8')).version;
  } catch {
    return undefined;
  }
}

function resolveBundled(name: string, nodeModules: string) {
  const version = pinOf(name);
  const root = join(nodeModules, name);
  let installed: Manifest;
  try {
    installed = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    throw new Error(`PACKAGES ${label(name)} is missing: ${name}@${version}`);
  }
  if (installed.name !== name || installed.version !== version) {
    throw new Error(`PACKAGES ${label(name)} version ${name}@${version} does not match installed ${installed.name}@${installed.version}`);
  }
  return { name, version, root, installed };
}

// The toolchain is every bundled dependency of PACKAGES: each one is checked against its own pin,
// whether it is bundled or supplied through `pick --compiler <directory>`.
function resolveCompiler(toolchain?: string) {
  const inSkill = join(packageRoot, 'skills', 'kaal-packages', 'node_modules');
  const nodeModules = toolchain ?? (existsSync(join(packageRoot, 'node_modules')) ? join(packageRoot, 'node_modules') : inSkill);
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  // A built package no longer lists its bundled dependencies in the manifest: the Skill carries them, and they are what it lists.
  const carried = (): string[] => readdirSync(inSkill).flatMap(entry => (entry.startsWith('@') ? readdirSync(join(inSkill, entry)).map(member => `${entry}/${member}`) : [entry]))
    .filter(entry => !entry.startsWith('.'));
  const listed: string[] = manifest.bundleDependencies ?? (existsSync(inSkill) ? carried() : ['typescript']);
  const members = listed.map(name => resolveBundled(name, nodeModules));
  const { name, version, root, installed } = members.find(member => member.name === 'typescript')
    ?? resolveBundled('typescript', nodeModules);
  const bin = installed.bin?.tsc?.replace(/^\.\//, '');
  const typings = members.find(member => member.name === '@types/node');
  return {
    name, version, executable: pathIn(root, bin),
    typings: typings && { name: typings.name, version: typings.version, typeRoots: join(typings.root, '..') },
  };
}

// A declared Skill is assembled as a whole folder: every file is carried unchanged except TypeScript,
// which compiles with the declared project's options and lands beside its source's place in skills/<name>/.
function assembleSkill(staged: string, declaration: Manifest, tool: ReturnType<typeof resolveCompiler>, config: string, temporary: string): void {
  const { name, source } = declaration;
  if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`Declare a valid Skill name: ${name}`);
  const from = pathIn(staged, source);
  if (!existsSync(from) || !lstatSync(from).isDirectory() || !existsSync(join(from, 'SKILL.md'))) {
    throw new Error(`The declared Skill source is missing or has no SKILL.md: ${source}`);
  }
  const target = pathIn(staged, `skills/${name}`);
  if (existsSync(target)) throw new Error(`The Skill folder already exists in the package: skills/${name}`);
  const sources = readdirSync(from, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /(?<!\.d)\.[cm]?ts$/.test(entry.name));
  cpSync(from, target, { recursive: true, filter: path => lstatSync(path).isFile() ? !/(?<!\.d)\.[cm]?ts$/.test(path) : true });
  if (!sources.length) return;
  const project = join(temporary, 'skill.tsconfig.json');
  writeFileSync(project, JSON.stringify({
    extends: config, include: [join(from, '**/*')], files: [], exclude: [],
    compilerOptions: { rootDir: from, outDir: target, noEmit: false, composite: false, incremental: false },
  }));
  runCompiler(tool.executable, [
    '--project', project, ...(tool.typings ? ['--typeRoots', tool.typings.typeRoots] : []),
    '--noEmitOnError', '--rewriteRelativeImportExtensions',
  ], staged);
}

// REQ30: the consumer AGENTS.md is declared (`kaalBuild.agents {source}`) and delivered at the package root, replacing the
// development file the staged root holds. The source must be a regular file inside the package, and not the root file itself.
function placeAgents(staged: string, declaration: Manifest): void {
  const source = declaration?.source;
  if (typeof source !== 'string' || !source.trim() || Object.keys(declaration).some(key => key !== 'source')) {
    throw new Error('Declare the consumer AGENTS.md as agents {source}');
  }
  const from = pathIn(staged, source);
  if (!existsSync(from) || lstatSync(from).isSymbolicLink() || !lstatSync(from).isFile()) {
    throw new Error(`The declared consumer AGENTS.md source is missing or is not a file: ${source}`);
  }
  const target = join(staged, 'AGENTS.md');
  if (resolve(from) === resolve(target)) throw new Error('The consumer AGENTS.md source must not be the development AGENTS.md at the package root');
  cpSync(from, target);
}

// The compiler finds the source dependencies through links. A dependency the package bundles is shipped, so it is copied
// into the staged package as regular files: a link would put its files outside the package, where Pick refuses them.
// The copy keeps the boundary of every other build input: a name that leaves node_modules, a bundled dependency that is a
// link and a link inside it are refused, so nothing from outside the package can enter through a bundled library.
const NPM_NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/;

function bundledNames(source: string): string[] {
  const bundled = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8')).bundleDependencies;
  if (bundled === undefined) return [];
  if (!Array.isArray(bundled) || bundled.some(name => typeof name !== 'string' || !NPM_NAME.test(name))) {
    throw new Error('Declare bundleDependencies as package names');
  }
  return withNeeded(join(source, 'node_modules'), bundled);
}

function stageDependencies(from: string, to: string, bundled: string[]): void {
  if (bundled.length === 0) return symlinkSync(from, to, 'junction');
  // Where something is bundled, the directories that lead to it are checked like the bundled files: a link in the path
  // would put the library, and whatever the link points to, outside the package.
  const regularDirectory = (path: string, what: string) => {
    if (!lstatSync(path).isDirectory()) throw new Error(`A bundled dependency must be reached through regular directories: ${what}`);
  };
  regularDirectory(from, 'node_modules');
  mkdirSync(to);
  for (const entry of readdirSync(from)) {
    const scoped = entry.startsWith('@');
    if (scoped && bundled.some(name => name.startsWith(`${entry}/`))) regularDirectory(join(from, entry), entry);
    const members = scoped ? readdirSync(join(from, entry)).map(member => `${entry}/${member}`) : [entry];
    if (scoped) mkdirSync(join(to, entry));
    for (const name of members) {
      if (!bundled.includes(name)) { symlinkSync(join(from, name), join(to, name), 'junction'); continue; }
      const copy = (path: string) => {
        if (lstatSync(path).isSymbolicLink()) throw new Error(`A bundled dependency must be regular files or directories: ${name}`);
        return true;
      };
      copy(join(from, name));
      cpSync(join(from, name), join(to, name), { recursive: true, filter: copy });
    }
  }
}

export function prepareBuild(directory: string, declaration: Manifest, toolchain?: string) {
  const source = realpathSync(directory);
  const { language, project, output } = declaration ?? {};
  if (language !== 'typescript') throw new Error('Declare a supported build language: typescript');
  const tool = resolveCompiler(toolchain && resolve(toolchain));
  const sourceProject = pathIn(source, project);
  const sourceOutput = pathIn(source, output);
  if (project.split('/').includes('node_modules') || output.split('/').includes('node_modules') ||
      sourceProject === sourceOutput || project.startsWith(output + '/') || !project.endsWith('.json')) {
    throw new Error('Declare a package-relative TypeScript project and a separate output directory');
  }
  if (existsSync(sourceOutput) && !lstatSync(sourceOutput).isDirectory()) {
    throw new Error('The declared output path must be a directory');
  }
  const temporary = mkdtempSync(join(tmpdir(), 'kaal-build-'));
  const cleanup = () => rmSync(temporary, { recursive: true, force: true });
  const staged = join(temporary, 'package');
  try {
    cpSync(source, staged, {
      recursive: true,
      filter(path: string) {
        if (path === sourceOutput || ['node_modules', '.git'].includes(basename(path))) return false;
        if (lstatSync(path).isSymbolicLink()) throw new Error('Declared build inputs must be regular files or directories');
        return true;
      },
    });
    const dependencies = join(source, 'node_modules');
    if (existsSync(dependencies)) stageDependencies(dependencies, join(staged, 'node_modules'), bundledNames(source));
    const config = pathIn(staged, project);
    const emitted = join(temporary, 'emitted');
    if (runCompiler(tool.executable, ['--version'], staged) !== `Version ${tool.version}`) {
      throw new Error('The running compiler version differs from the PACKAGES pin');
    }
    // A project that leaves the declared Skill out has no input of its own when the Skill holds all the TypeScript (REQ10). That
    // is the only "no inputs" a build accepts, and then the Skill must emit the JavaScript. Anything else the compiler says fails.
    let projectEmits = true;
    try {
      runCompiler(tool.executable, [
        '--project', config,
        '--outDir', emitted,
        ...(tool.typings ? ['--typeRoots', tool.typings.typeRoots] : []),
        '--noEmitOnError',
        '--rewriteRelativeImportExtensions',
        '--incremental', 'false',
      ], staged);
    } catch (error) {
      if (declaration.skill === undefined || !/error TS18003\b/.test((error as Error).message)) throw error;
      projectEmits = false;
    }
    if (projectEmits) {
      if (!emitsRunnableJavaScript(emitted)) throw new Error('Declared build did not emit runnable JavaScript');
      cpSync(emitted, pathIn(staged, output), { recursive: true });
    }
    if (declaration.skill !== undefined) assembleSkill(staged, declaration.skill, tool, config, temporary);
    if (!projectEmits && !emitsRunnableJavaScript(pathIn(staged, `skills/${declaration.skill.name}`))) {
      throw new Error('Declared build did not emit runnable JavaScript');
    }
    if (declaration.agents !== undefined) placeAgents(staged, declaration.agents);
    return { directory: staged, compiler: { name: tool.name, version: tool.version }, typings: tool.typings && { name: tool.typings.name, version: tool.typings.version }, cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}
