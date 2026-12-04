#!/usr/bin/env node
import { constants, copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function installFile(source, target) {
  if (fileURLToPath(source) === target) return;
  mkdirSync(dirname(target), { recursive: true });
  try {
    copyFileSync(source, target, constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!readFileSync(source).equals(readFileSync(target))) {
      throw new Error(`Deployment file already exists with different content: ${target}`);
    }
  }
}

function main(args) {
  const [command, testFile] = args;
  if (command === 'init' && args.length === 1) {
    const deployment = resolve('.kaal', 'kaal-tests');
    installFile(new URL('../SKILL.md', import.meta.url), resolve(deployment, 'SKILL.md'));
    installFile(new URL(import.meta.url), resolve(deployment, 'scripts', 'kaal-tests.mjs'));
    return 0;
  }
  if (command === 'run' && args.length === 2 && testFile) {
    const file = resolve(testFile);
    if (!statSync(file).isFile()) throw new Error(`Expected one test file: ${testFile}`);
    if (!['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'].includes(extname(file))) {
      console.log(`UNKNOWN: ${testFile} has nothing executable`);
      return 3;
    }
    const result = spawnSync(process.execPath, ['--test', file], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.signal) throw new Error(`Test stopped by ${result.signal}`);
    return result.status;
  }
  console.error('Usage: kaal-tests init | kaal-tests run <test-file>');
  return 2;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(`kaal-tests: ${error.message}`);
  process.exitCode = 2;
}
