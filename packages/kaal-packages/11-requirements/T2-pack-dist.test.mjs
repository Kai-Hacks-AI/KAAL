/*---
id: TC2
guid: 1b38d485-293b-4a9c-9e02-ae21ea1ba3b8
verifies: [a4d1f47b-6025-48fc-9efd-c111a17d00e3]
---*/
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { install, json, npmRun, output } from './fixtures/pick-pack.mjs';
import { setup } from './fixtures/source.mjs';

test('TC2 verifies REQ2: pack the selected files and run the installed bin offline', async context => {
  const { work, installed, tool, toolTarball, command, pick } = setup(context);
  const receipt = pick('source');
  const unrelated = output(npmRun(['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work], receipt.dist))[0];
  const mismatch = command('pack', receipt.handoff, '--tool-tarball', join(work, unrelated.filename));
  assert.notEqual(mismatch.status, 0);
  assert.match(mismatch.stderr, /does not match the running PACKAGES installation/);
  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  assert.deepEqual(packed.files, receipt.files);
  assert.equal(packed.contentIntegrity, receipt.contentIntegrity);
  assert.deepEqual(packed.tool, {
    version: json(join(installed, 'package.json')).version,
    tarballIntegrity: tool.integrity,
  });
  const digest = await crypto.subtle.digest('SHA-512', readFileSync(packed.tarball));
  assert.equal(packed.tarballIntegrity, 'sha512-' + Buffer.from(digest).toString('base64'));
  assert.equal(readdirSync(dirname(receipt.handoff)).filter(path => path.endsWith('.tgz')).length, 1);

  const consumer = join(work, 'consumer');
  install(packed.tarball, consumer);
  const selected = join(consumer, 'node_modules', 'pick-pack-fixture');
  assert.deepEqual(readdirSync(selected).sort(), receipt.files.map(file => file.path).sort());
  for (const { path } of receipt.files) assert.deepEqual(readFileSync(join(selected, path)), readFileSync(join(receipt.dist, path)));
  const run = npmRun(['exec', '--offline', '--', 'pick-pack-fixture'], consumer);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), 'fixture ran');
});
