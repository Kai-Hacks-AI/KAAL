import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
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

function resolveCompiler(source, declaration) {
  const { name, version } = declaration ?? {};
  if (name !== 'typescript' || typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
    throw new Error('Declare the TypeScript compiler and an exact version');
  }

  const root = join(source, 'node_modules', name);
  let installed;
  try {
    installed = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    throw new Error(`Declared compiler is not installed: ${name}@${version}`);
  }
  if (installed.name !== name || installed.version !== version) {
    throw new Error(`Declared compiler version ${name}@${version} does not match installed ${installed.name}@${installed.version}`);
  }
  const bin = installed.bin?.tsc?.replace(/^\.\//, '');
  return { name, version, executable: pathIn(root, bin) };
}

export function prepareBuild(directory, declaration) {
  const source = realpathSync(directory);
  const { compiler, project, output } = declaration ?? {};
  const tool = resolveCompiler(source, compiler);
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
    symlinkSync(join(source, 'node_modules'), join(staged, 'node_modules'), 'junction');
    const config = pathIn(staged, project);
    const emitted = join(temporary, 'emitted');
    if (runCompiler(tool.executable, ['--version'], staged) !== `Version ${tool.version}`) {
      throw new Error('The running compiler version differs from the declared version');
    }
    runCompiler(tool.executable, [
      '--project', config,
      '--outDir', emitted,
      '--noEmitOnError',
      '--incremental', 'false',
    ], staged);
    if (!existsSync(emitted) || !readdirSync(emitted, { recursive: true, withFileTypes: true })
      .some(entry => entry.isFile() && /\.[cm]?js$/.test(entry.name))) {
      throw new Error('Declared build did not emit runnable JavaScript');
    }
    cpSync(emitted, pathIn(staged, output), { recursive: true });
    return { directory: staged, compiler: { name: tool.name, version: tool.version }, cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}
