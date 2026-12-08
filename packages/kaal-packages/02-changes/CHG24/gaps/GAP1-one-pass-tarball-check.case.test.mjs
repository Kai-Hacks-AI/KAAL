/*---
id: TC55
guid: 89bb98df-8452-4d67-8e28-b07da762d9fc
verifies: [2f046cd2-02f7-45f7-a249-7f139a8d2f46]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

const skip = process.platform === 'win32' ? 'the counting tar is a POSIX shell script' : false;

// A `tar` placed first on PATH writes one line per start and then runs the real one.
function withCountingTar(work) {
  const bin = join(work, 'counting-bin');
  mkdirSync(bin);
  const log = join(work, 'tar-starts.log');
  writeFileSync(log, '');
  writeFileSync(join(bin, 'tar'), `#!/bin/sh\necho "start $*" >> "${log}"\nPATH="$REAL_PATH" exec tar "$@"\n`);
  chmodSync(join(bin, 'tar'), 0o755);
  return {
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, REAL_PATH: process.env.PATH, NODE_TEST_CONTEXT: undefined },
    lines: () => readFileSync(log, 'utf8').split('\n').filter(Boolean),
    starts: () => readFileSync(log, 'utf8').split('\n').filter(Boolean).length,
  };
}

// The same files, written back without a directory entry, so that the list of paths is the expected one.
function repack(work, unpacked, name) {
  const names = readdirSync(join(unpacked, 'package'), { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => `package/${join(entry.parentPath, entry.name).slice(join(unpacked, 'package').length + 1)}`);
  writeFileSync(join(work, `${name}.list`), names.join('\n') + '\n');
  const archive = join(work, name);
  assert.equal(spawnSync('tar', ['-czf', archive, '-C', unpacked, '-T', join(work, `${name}.list`)]).status, 0);
  return archive;
}

function pack(installed, handoff, toolTarball, env) {
  const cli = join(installed, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
  return spawnSync(process.execPath, [cli, 'pack', handoff, '--tool-tarball', toolTarball], { encoding: 'utf8', env });
}

test('TC55 verifies CHG24/GAP1: Pack starts few tar processes, not one for each file of the tarballs it checks', { skip }, context => {
  const { work, installed, toolTarball, command, pick } = setup(context);
  const receipt = pick('one-pass');
  const files = spawnSync('tar', ['-tzf', toolTarball], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean).length;
  assert.ok(files > 50, 'the tool tarball holds many files, so a call for each file would show');
  const { env, starts } = withCountingTar(work);
  const result = pack(installed, receipt.handoff, toolTarball, env);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(starts() < 10, `Pack started ${starts()} tar processes for a tool tarball of ${files} files and a package of 4`);
});

test('TC55 verifies CHG24/GAP1: a tool tarball with a changed file is still refused', { skip }, context => {
  const { work, installed, toolTarball, pick } = setup(context);
  const receipt = pick('one-pass-changed');
  const unpacked = join(work, 'unpacked');
  mkdirSync(unpacked);
  assert.equal(spawnSync('tar', ['-xzf', toolTarball, '-C', unpacked]).status, 0);
  writeFileSync(join(unpacked, 'package', 'package.json'), readFileSync(join(unpacked, 'package', 'package.json'), 'utf8') + '\n');
  const changed = repack(work, unpacked, 'changed-tool.tgz');
  const result = pack(installed, receipt.handoff, changed, { ...process.env, NODE_TEST_CONTEXT: undefined });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Tool tarball does not match/);
  assert.match(result.stderr, /changed selected content: package\.json/);
});

// A tarball whose list of paths is the expected one, but in which one path is a link instead of a file.
function tarballWithLink(work, toolTarball, kind) {
  const unpacked = join(work, `unpacked-${kind}`);
  mkdirSync(unpacked);
  assert.equal(spawnSync('tar', ['-xzf', toolTarball, '-C', unpacked]).status, 0);
  const target = join(unpacked, 'package', 'package.json');
  const link = join(unpacked, 'package', 'README.md');
  rmSync(link);
  if (kind === 'symbolic') symlinkSync('package.json', link);
  else linkSync(target, link);
  return repack(work, unpacked, `${kind}-link-tool.tgz`);
}

for (const kind of ['symbolic', 'hard']) {
  test(`TC55 verifies CHG24/GAP1: a tool tarball holding a ${kind} link is refused before anything is extracted`, { skip }, context => {
    const { work, installed, toolTarball, pick } = setup(context);
    const receipt = pick(`one-pass-${kind}`);
    const archive = tarballWithLink(work, toolTarball, kind);
    const { env, lines } = withCountingTar(work);
    const result = pack(installed, receipt.handoff, archive, env);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Tool tarball does not match/);
    assert.match(result.stderr, /link/i, `the refusal names the link: ${result.stderr}`);
    assert.deepEqual(lines().filter(line => /(^| )-[a-zA-Z]*x/.test(line)), [], 'tar was not asked to extract anything');
  });
}
