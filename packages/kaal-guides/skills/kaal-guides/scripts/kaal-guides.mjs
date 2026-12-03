#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';

function verify(args) {
  const [command, directory] = args;
  if (command !== 'verify' || args.length !== 2 || !directory) {
    console.error('Usage: kaal-guides verify <skill-dir>');
    return 2;
  }
  const path = resolve(directory);
  if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) {
    console.error(`Cannot verify: skill directory does not exist: ${path}`);
    return 2;
  }
  const run = spawnSync('agentskills', ['validate', path], { stdio: 'inherit' });
  if (run.status === 0 || run.status === 1) return run.status;
  console.error(`Cannot verify: ${run.error?.message ?? 'the upstream validator did not return a conformance result'}`);
  return 2;
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  console.error(`Cannot verify: ${error.message}`);
  process.exitCode = 2;
}
