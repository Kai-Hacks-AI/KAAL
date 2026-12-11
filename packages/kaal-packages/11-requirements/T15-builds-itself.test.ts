/*---
id: TC67
guid: 7c1ad7b3-4aea-4a37-a1d0-f01e8928dbe6
verifies: [6b623947-a2d2-4354-9009-c4a28396ea4c]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { report } from './fixtures/pick-pack.ts';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const source = join(packageRoot, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');

function pick(tool: string, context: { after(fn: () => void): void }) {
  const result = spawnSync(process.execPath, [tool, 'pick', packageRoot], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(result.status, 0, result.stderr);
  const receipt = report(result.stdout);
  context.after(() => rmSync(dirname(receipt.handoff), { recursive: true, force: true }));
  return receipt;
}

test('TC67 verifies REQ21: PACKAGES builds itself, and the built package builds it to the same content', context => {
  const first = pick(source, context);
  assert.equal(first.verdict, 'ready-to-pack');
  const built = join(first.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  assert.equal(existsSync(built), true, 'the build holds the command as JavaScript');
  const second = pick(built, context);
  assert.equal(second.verdict, 'ready-to-pack');
  assert.equal(second.identity.digest, first.identity.digest, 'the two builds have the same content');
});

test('TC67 verifies REQ21: the package Pack packs holds JavaScript and no TypeScript implementation source', context => {
  const first = pick(source, context);
  const built = join(first.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  const work = join(tmpdir(), `kaal-packages-req21-${process.pid}`);
  mkdirSync(work, { recursive: true });
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const tool = spawnSync(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work, first.dist], { encoding: 'utf8', shell: npm === 'npm.cmd' });
  assert.equal(tool.status, 0, tool.stderr);
  const toolTarball = join(work, JSON.parse(tool.stdout)[0].filename);
  const packed = spawnSync(process.execPath, [built, 'pack', first.handoff, '--tool-tarball', toolTarball], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(packed.status, 0, packed.stderr);
  const entries = spawnSync('tar', ['-tzf', report(packed.stdout).tarball], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  assert.deepEqual(entries.filter(name => /\.[cm]?ts$/.test(name) && !/\.d\.[cm]?ts$/.test(name)), [], 'no TypeScript implementation source is distributed');
  assert.ok(entries.includes('package/skills/kaal-packages/scripts/kaal-packages.js'), 'the command is distributed as JavaScript');
});
