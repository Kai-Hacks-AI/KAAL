import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
export const json = path => JSON.parse(readFileSync(path, 'utf8'));

export function run(command, args, cwd) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', env, shell: command === 'npm.cmd' });
  assert.ifError(result.error);
  return result;
}

export function npmRun(args, cwd) {
  return run(npm, args, cwd);
}

// A command prints one conforming result (SHARES). Pick and Pack keep their own report in `detail.report`; this gives
// the report back, and anything that is not a result as it is (npm's own output).
export function report(text) {
  const parsed = JSON.parse(text);
  return parsed && typeof parsed === 'object' && parsed.schema === 'kaal-shares/result@1' && parsed.detail?.report !== undefined ? parsed.detail.report : parsed;
}

export function output(result) {
  assert.equal(result.status, 0, result.stderr);
  return report(result.stdout);
}

export function install(archive, destination) {
  mkdirSync(destination);
  const result = npmRun(['install', '--offline', '--cache', join(destination, '.npm-cache'), '--ignore-scripts', '--no-save', '--package-lock=false', archive], destination);
  assert.equal(result.status, 0, result.stderr);
}

// The tool tarball is the PACKAGES package itself, built by its own declared build: Node 24 runs the TypeScript source,
// Pick builds the package from it, and `npm pack` of that build is the tarball. Nothing earlier is needed (no seed tarball).
export function buildToolTarball(root: string, destination: string): { filename: string; integrity: string } {
  const source = join(root, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');
  const picked = output(run(process.execPath, [source, 'pick', root]));
  try {
    assert.equal(picked.verdict, 'ready-to-pack');
    const [tool] = output(npmRun(['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', destination], picked.dist));
    return tool;
  } finally {
    rmSync(dirname(picked.handoff), { recursive: true, force: true });
  }
}

// A run makes the tool tarball once and says where it is and what its integrity is. A Case that is given
// both reads that file and checks its bytes against the integrity; it never packs the tool again.
export function preparedToolTarball(env = process.env) {
  const path = env.KAAL_PACKAGES_TOOL_TARBALL;
  if (!path) return undefined;
  const integrity = env.KAAL_PACKAGES_TOOL_INTEGRITY;
  const actual = `sha512-${createHash('sha512').update(readFileSync(path)).digest('base64')}`;
  if (actual !== integrity) throw new Error(`The prepared tool tarball ${path} does not match its supplied integrity`);
  return { path, integrity };
}

// A small valid package, Picked by the installed tool; the receipt's handoff directory is removed with the Case.
export function pickFixture(context, work, command, folder) {
  const source = join(work, folder);
  mkdirSync(source);
  writeFileSync(join(source, 'package.json'), JSON.stringify({
    name: 'pick-pack-fixture',
    version: '1.0.0',
    license: 'MIT',
    bin: { 'pick-pack-fixture': 'index.js' },
    files: ['index.js'],
  }));
  writeFileSync(join(source, 'README.md'), '# Fixture\n');
  writeFileSync(join(source, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(source, 'index.js'), '#!/usr/bin/env node\nconsole.log("fixture ran");\n', { mode: 0o755 });
  const result = output(command('pick', source));
  context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
  return result;
}

export function setup(context) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-pick-pack-test-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const source = join(work, 'packaging-source');
  const prepared = preparedToolTarball();
  let tool;
  let toolTarball;
  if (prepared) {
    // Only what the Cases read from the copy: the manifest and the installed dependencies, by reference.
    mkdirSync(source);
    cpSync(join(packageRoot, 'package.json'), join(source, 'package.json'));
    symlinkSync(join(packageRoot, 'node_modules'), join(source, 'node_modules'), 'dir');
    toolTarball = prepared.path;
    tool = { filename: basename(prepared.path), integrity: prepared.integrity };
  } else {
    cpSync(packageRoot, source, {
      recursive: true,
      filter: path => basename(path) !== 'node_modules',
    });
    const hydrated = npmRun(['ci', '--ignore-scripts', '--workspaces=false', '--no-audit', '--no-fund'], source);
    assert.equal(hydrated.status, 0, hydrated.stderr);
    tool = buildToolTarball(source, work);
    toolTarball = join(work, tool.filename);
  }
  const consumer = join(work, 'tool');
  install(toolTarball, consumer);
  const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-packages');
  const cli = join(installed, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  const command = (...args) => run(process.execPath, [cli, ...args]);

  return { work, consumer, installed, tool, toolTarball, command, pick: folder => pickFixture(context, work, command, folder) };
}

export function target(work, name, source = '#!/usr/bin/env node\nimport { result } from "./message.ts";\nconsole.log(result);\n') {
  const root = join(work, name);
  mkdirSync(join(root, '13-source'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'declared-build-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'declared-build-fixture': 'runtime/index.js' },
    files: ['runtime/'],
    kaalBuild: { language: 'typescript', project: 'tsconfig.json', output: 'runtime' },
  }));
  writeFileSync(join(root, 'README.md'), '# Declared build fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, '13-source', 'index.ts'), source);
  writeFileSync(join(root, '13-source', 'message.ts'), 'export const result: string = "compiled fixture";\n');
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { module: 'NodeNext', target: 'ES2022', rootDir: '13-source', strict: true },
    include: ['13-source/**/*.ts'],
  }));
  return root;
}

export function nodeTarget(work, name) {
  const root = join(work, name);
  mkdirSync(join(root, '13-source'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'node-typings-fixture',
    version: '1.0.0',
    license: 'MIT',
    type: 'module',
    bin: { 'node-typings-fixture': 'runtime/index.js' },
    files: ['runtime/'],
    kaalBuild: { language: 'typescript', project: 'tsconfig.json', output: 'runtime' },
  }));
  writeFileSync(join(root, 'README.md'), '# Node typings fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, '13-source', 'index.ts'), '#!/usr/bin/env node\nimport { readFileSync } from "node:fs";\nconsole.log(typeof readFileSync, process.versions.node.length > 0);\n');
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { module: 'NodeNext', target: 'ES2022', rootDir: '13-source', strict: true },
    include: ['13-source/**/*.ts'],
  }));
  return root;
}

// A node_modules-shaped toolchain directory holding PACKAGES' own installed dependencies, with their
// transitive packages, as a consumer would install them, for supplying through `pick --compiler <directory>`.
export function toolchain(work, name, edit) {
  const sourceRoot = packageRoot;
  const root = join(work, name, 'node_modules');
  mkdirSync(root, { recursive: true });
  cpSync(join(sourceRoot, 'node_modules'), root, { recursive: true, dereference: true, filter: path => basename(path) !== '.bin' });
  edit?.(root);
  return root;
}

// The Skill declaration is made here only, so a change of its shape touches this one helper.
export function skillTarget(work, name, { skill = 'demo', source = '13-source/skill' } = {}) {
  const root = nodeTarget(work, name);
  const manifestPath = join(root, 'package.json');
  const manifest = json(manifestPath);
  writeFileSync(manifestPath, JSON.stringify({ ...manifest, files: ['runtime/', 'skills/'], kaalBuild: { ...manifest.kaalBuild, skill: { name: skill, source } } }));
  const base = join(root, '13-source', 'skill');
  for (const folder of ['references', 'scripts', 'libs', 'assets', 'evals/files', 'any-folder']) mkdirSync(join(base, folder), { recursive: true });
  writeFileSync(join(base, 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(base, 'references', 'reference.md'), '# Reference\n');
  writeFileSync(join(base, 'assets', 'template.txt'), 'hello from the asset\n');
  writeFileSync(join(base, 'any-folder', 'note.txt'), 'a folder outside the LASER names\n');
  writeFileSync(join(base, 'evals', 'evals.json'), '{"skill_name":"demo","evals":[]}\n');
  writeFileSync(join(base, 'evals', 'files', 'input.txt'), 'eval input\n');
  writeFileSync(join(base, 'libs', 'greet.ts'), 'export const greet = (text: string): string => `skill says: ${text.trim()}`;\n');
  writeFileSync(join(base, 'scripts', 'run.ts'), 'import { readFileSync } from "node:fs";\nimport { greet } from "../libs/greet.ts";\nconsole.log(greet(readFileSync(new URL("../assets/template.txt", import.meta.url), "utf8")));\n');
  return root;
}

export const skillFiles = [
  'skills/demo/SKILL.md',
  'skills/demo/references/reference.md',
  'skills/demo/assets/template.txt',
  'skills/demo/any-folder/note.txt',
  'skills/demo/evals/evals.json',
  'skills/demo/evals/files/input.txt',
  'skills/demo/libs/greet.js',
  'skills/demo/scripts/run.js',
];
