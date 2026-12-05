/*---
id: TC15
guid: b2714b11-770d-46ba-8892-ecc058164657
verifies: [c05d611a-95f8-4168-a14c-683c7600b48b]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildBoots, install } from './fixtures/boots-build.ts';

test('TC15 verifies REQ8: kaal help names the commands BOOTS provides and an unknown command points to it', context => {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball]);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bin = join(bootRoot, JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8')).bin.kaal);
  const kaal = (...args: string[]) => spawnSync(process.execPath, [bin, ...args], { cwd: consumer, encoding: 'utf8' });

  // Every help invocation prints the usage of both commands and exits 0, and all print the same help.
  const help = kaal('help');
  for (const args of [['help'], ['--help'], ['-h'], []]) {
    const result = kaal(...args);
    assert.equal(result.status, 0, `kaal ${args.join(' ')} exits 0`);
    assert.match(result.stdout, /\bkaal init\b/, `kaal ${args.join(' ')} shows init usage`);
    assert.match(result.stdout, /\bkaal install\b/, `kaal ${args.join(' ')} shows install usage`);
    for (const command of ['init <package>', 'list', 'place']) assert.match(result.stdout, new RegExp(`\\bkaal ${command.replace(/[<>]/g, '\\$&')}`), `kaal ${args.join(' ')} shows ${command} usage`);
    assert.equal(result.stdout, help.stdout, `kaal ${args.join(' ')} prints the same help`);
  }

  const unknown = kaal('bogus');
  assert.notEqual(unknown.status, 0);
  assert.equal(unknown.stdout, '');
  assert.match(unknown.stderr, /kaal help/);
});
