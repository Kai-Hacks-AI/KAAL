import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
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

export function output(result) {
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

export function install(archive, destination) {
  mkdirSync(destination);
  const result = npmRun(['install', '--offline', '--cache', join(destination, '.npm-cache'), '--ignore-scripts', '--no-save', '--package-lock=false', archive], destination);
  assert.equal(result.status, 0, result.stderr);
}

export function setup(context) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-pick-pack-test-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const [tool] = output(npmRun(['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work], packageRoot));
  const toolTarball = join(work, tool.filename);
  const consumer = join(work, 'tool');
  install(toolTarball, consumer);
  const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-packages');
  const cli = join(installed, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
  const command = (...args) => run(process.execPath, [cli, ...args]);

  function pick(folder) {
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

  return { work, consumer, installed, tool, toolTarball, command, pick };
}
