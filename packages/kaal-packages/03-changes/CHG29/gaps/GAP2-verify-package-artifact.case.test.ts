/*---
id: TC73
guid: ff969a51-be63-46db-a772-f93a9ce7e519
verifies: [909b4c2b-ea2f-4505-97ee-8beea4006cd0]
---*/
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { packageFolder } from './GAP1-verify-package-source.case.test.ts';

test('TC73 verifies CHG29/GAP2: verify package artifact judges a tarball from the tarball alone and names it with its integrity', context => {
  const { work, command, pack } = setup(context);
  const tarball = pack(packageFolder(work, 'delta', true));
  const before = readFileSync(tarball);
  const run = command('verify', 'package', 'artifact', tarball);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /delta-fixture/);
  assert.match(run.stdout, /sha512-/);
  assert.deepEqual(readFileSync(tarball), before, 'the artifact is not changed');
  assert.doesNotMatch(run.stdout, /registry|authorization/i, 'no delivery is initiated');
});

test('TC73 verifies CHG29/GAP2: an artifact that does not meet the standard is FAIL, and one that cannot be read is ERROR', context => {
  const { work, command, pack } = setup(context);
  const tarball = pack(packageFolder(work, 'epsilon', true), { extraFile: '02-releases/1/0/0/receipt.json' });
  assert.equal(command('verify', 'package', 'artifact', tarball).status, 1, 'an artifact that ships release evidence fails');
  const broken = join(work, 'broken.tgz');
  writeFileSync(broken, 'not a tarball');
  assert.equal(command('verify', 'package', 'artifact', broken).status, 3);
});
