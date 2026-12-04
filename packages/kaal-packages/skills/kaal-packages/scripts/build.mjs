import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathIn } from './content.mjs';

function runCompiler(compiler, args, cwd) {
  const result = spawnSync(process.execPath, [compiler, ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const details = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`Declared build failed: ${details || result.signal || result.status}`);
  }
  return result.stdout.trim();
}

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));

const label = name => (name === 'typescript' ? 'compiler' : name === '@types/node' ? 'typings' : 'toolchain package');

function resolveBundled(name, nodeModules) {
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  const version = manifest.dependencies?.[name];
  const root = join(nodeModules, name);
  let installed;
  try {
    installed = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    throw new Error(`PACKAGES ${label(name)} is missing: ${name}@${version}`);
  }
  if (installed.name !== name || installed.version !== version) {
    throw new Error(`PACKAGES ${label(name)} version ${name}@${version} does not match installed ${installed.name}@${installed.version}`);
  }
  return { name, version, root, installed };
}

// The toolchain is every bundled dependency of PACKAGES: each one is checked against its own pin,
// whether it is bundled or supplied through `pick --compiler <directory>`.
function resolveCompiler(toolchain) {
  const nodeModules = toolchain ?? join(packageRoot, 'node_modules');
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  const members = (manifest.bundleDependencies ?? []).map(name => resolveBundled(name, nodeModules));
  const { name, version, root, installed } = members.find(member => member.name === 'typescript')
    ?? resolveBundled('typescript', nodeModules);
  const bin = installed.bin?.tsc?.replace(/^\.\//, '');
  const typings = members.find(member => member.name === '@types/node');
  return {
    name, version, executable: pathIn(root, bin),
    typings: typings && { name: typings.name, version: typings.version, typeRoots: join(typings.root, '..') },
  };
}

export function prepareBuild(directory, declaration, toolchain) {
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
      filter(path) {
        if (path === sourceOutput || ['node_modules', '.git'].includes(basename(path))) return false;
        if (lstatSync(path).isSymbolicLink()) throw new Error('Declared build inputs must be regular files or directories');
        return true;
      },
    });
    const dependencies = join(source, 'node_modules');
    if (existsSync(dependencies)) symlinkSync(dependencies, join(staged, 'node_modules'), 'junction');
    const config = pathIn(staged, project);
    const emitted = join(temporary, 'emitted');
    if (runCompiler(tool.executable, ['--version'], staged) !== `Version ${tool.version}`) {
      throw new Error('The running compiler version differs from the PACKAGES pin');
    }
    runCompiler(tool.executable, [
      '--project', config,
      '--outDir', emitted,
      ...(tool.typings ? ['--typeRoots', tool.typings.typeRoots] : []),
      '--noEmitOnError',
      '--rewriteRelativeImportExtensions',
      '--incremental', 'false',
    ], staged);
    if (!existsSync(emitted) || !readdirSync(emitted, { recursive: true, withFileTypes: true })
      .some(entry => entry.isFile() && /\.[cm]?js$/.test(entry.name))) {
      throw new Error('Declared build did not emit runnable JavaScript');
    }
    cpSync(emitted, pathIn(staged, output), { recursive: true });
    return { directory: staged, compiler: { name: tool.name, version: tool.version }, typings: tool.typings && { name: tool.typings.name, version: tool.typings.version }, cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}
