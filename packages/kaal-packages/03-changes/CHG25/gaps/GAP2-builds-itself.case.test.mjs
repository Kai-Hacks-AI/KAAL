/*---
id: TC58
guid: b3c18724-1d19-4f7b-b3ca-f37f86934d88
verifies: [f739a15e-eb2b-469f-a4df-533a93815111]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const source = join(packageRoot, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');

function pick(tool, context) {
  const result = spawnSync(process.execPath, [tool, 'pick', packageRoot], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout).detail.report;
  context.after(() => rmSync(dirname(receipt.handoff), { recursive: true, force: true }));
  return receipt;
}

test('TC58 verifies CHG25/GAP2: the TypeScript source, run by Node, builds PACKAGES, and the built package builds it to the same content', context => {
  assert.equal(existsSync(source), true, 'the TypeScript source of the command exists');
  const first = pick(source, context);
  assert.equal(first.verdict, 'ready-to-pack');
  const built = join(first.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  assert.equal(existsSync(built), true, 'the build holds the command as JavaScript');
  const second = pick(built, context);
  assert.equal(second.verdict, 'ready-to-pack');
  assert.equal(second.identity.digest, first.identity.digest, 'the two builds have the same content');
});

test('TC58 verifies CHG25/GAP2: the artifact Pack packs holds JavaScript and no TypeScript implementation source', context => {
  assert.equal(existsSync(source), true, 'the TypeScript source of the command exists');
  const first = pick(source, context);
  const built = join(first.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  // The tool tarball Pack needs is the package itself, packed from the build the running command belongs to.
  const work = join(tmpdir(), `kaal-packages-ts-${process.pid}`);
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const tool = spawnSync(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', (mkdirSync(work, { recursive: true }), work), first.dist], { encoding: 'utf8', shell: npm === 'npm.cmd' });
  assert.equal(tool.status, 0, tool.stderr);
  const toolTarball = join(work, JSON.parse(tool.stdout)[0].filename);
  const packed = spawnSync(process.execPath, [built, 'pack', first.handoff, '--tool-tarball', toolTarball], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(packed.status, 0, packed.stderr);
  const tarball = JSON.parse(packed.stdout).detail.report.tarball;
  const entries = spawnSync('tar', ['-tzf', tarball], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  const implementation = entries.filter(name => /\.[cm]?ts$/.test(name) && !/\.d\.[cm]?ts$/.test(name));
  assert.deepEqual(implementation, [], 'no TypeScript implementation source is distributed');
  // A bundled dependency may use any folder name (HOSTS builds into dist/13-source): only the package's own paths are inspected.
  assert.deepEqual(entries.filter(name => name.includes('/13-source/') && !name.includes('/node_modules/')), [], 'the source folder is not distributed');
  assert.ok(entries.includes('package/skills/kaal-packages/scripts/kaal-packages.js'), 'the command is distributed as JavaScript');
});
