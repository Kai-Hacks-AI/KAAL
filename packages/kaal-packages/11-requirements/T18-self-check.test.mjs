/*---
id: TC50
guid: 55306b4b-ad98-418e-9348-a2908a58904b
verifies: [ce9dcbfb-3569-4bcb-8742-d3c3fd5d07fc]
---*/
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { install, run, setup } from './fixtures/pick-pack.mjs';

// The operational self-check: the consumer runs it against the installed artifact, with the source tree gone.
// KAAL_SELF_CHECK_ARCHIVE names the archive to challenge. Without it the Case packs a package of its own, which ships a library with no command.
function library(work) {
  const root = join(work, 'library');
  mkdirSync(join(root, '13-source'), { recursive: true });
  writeFileSync(join(root, '13-source', 'index.js'), 'export const answer = 42;\n');
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'library-fixture', version: '1.0.0', license: 'MIT', type: 'module', main: 'index.js', files: ['index.js'],
    kaal: { selfCheck: { cases: ['13-source/delivered.test.mjs'], location: 'selfcheck' } },
  }));
  writeFileSync(join(root, 'index.js'), 'export const answer = 42;\n');
  writeFileSync(join(root, '13-source', 'delivered.test.mjs'), "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\nimport { answer } from '../index.js';\ntest('the library answers', () => assert.equal(answer, 42));\n");
  writeFileSync(join(root, 'README.md'), '# Library fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

test('TC50 verifies REQ21: the shipped self-check passes against the installed artifact, with no source tree and no KAAL TESTS', context => {
  const environment = setup(context);
  const challenged = process.env.KAAL_SELF_CHECK_ARCHIVE;
  let archive = challenged;
  let gone = [];
  if (!challenged) {
    const source = library(environment.work);
    const picked = JSON.parse(environment.command('pick', source).stdout);
    const packed = JSON.parse(environment.command('pack', picked.handoff, '--tool-tarball', environment.toolTarball).stdout).tarball;
    archive = join(environment.work, 'delivered.tgz');
    copyFileSync(packed, archive);
    // The development content is made unavailable before the self-check runs: the source package and what Pick prepared.
    gone = [source, dirname(picked.dist)];
    for (const path of gone) rmSync(path, { recursive: true, force: true });
  }
  const consumer = join(environment.work, 'consumer');
  install(archive, consumer);
  const manifest = JSON.parse(run(process.execPath, ['-p', "JSON.stringify(require('./package.json'))"], join(consumer, 'node_modules', 'library-fixture')).stdout || '{}');
  const location = challenged ? undefined : manifest.kaal?.selfCheck?.location;
  assert.ok(challenged || location, 'the package declares where its self-check ships');
  const installed = join(consumer, 'node_modules', challenged ? process.env.KAAL_SELF_CHECK_PACKAGE : 'library-fixture');
  for (const path of gone) assert.equal(existsSync(path), false, 'the source tree is unavailable when the self-check runs');
  const ran = run(process.execPath, ['--test', join(installed, location ?? process.env.KAAL_SELF_CHECK_LOCATION)], installed);
  assert.equal(ran.status, 0, ran.stdout + ran.stderr);
});
