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

  const help = kaal('help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /\bkaal init\b/);
  assert.match(help.stdout, /\bkaal install\b/);
  assert.equal(kaal('--help').stdout, help.stdout);
  assert.equal(kaal().stdout, help.stdout);
  assert.equal(kaal().status, 0);

  const unknown = kaal('bogus');
  assert.notEqual(unknown.status, 0);
  assert.equal(unknown.stdout, '');
  assert.match(unknown.stderr, /kaal help/);
});
