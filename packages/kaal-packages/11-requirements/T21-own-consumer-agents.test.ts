/*---
id: TC89
guid: 7bcc2e3d-c26e-4b73-874c-56b0780d2498
verifies: [b1c2b8d9-57f8-420f-8cdd-5fc4d2549538]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { report } from './fixtures/pick-pack.ts';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const tool = join(packageRoot, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');
const run = (args: string[]) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
const digest = (bytes: Buffer) => 'sha512-' + createHash('sha512').update(bytes).digest('base64');

// The artifact itself, not the declaration: PACKAGES picks and packs itself, and the tarball it would publish delivers the
// declared consumer file at its root and not the development AGENTS.md of the repository package.
test('TC89 verifies REQ33: the packed artifact delivers the declared consumer AGENTS.md, not the development file', context => {
  const picked = run(['pick', packageRoot]);
  assert.equal(picked.status, 0, picked.stderr);
  const receipt = report(picked.stdout);
  context.after(() => rmSync(dirname(receipt.handoff), { recursive: true, force: true }));
  assert.equal(receipt.verdict, 'ready-to-pack');
  assert.equal(receipt.advisories, undefined, 'Pick reports no advisory for PACKAGES itself');

  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  const declared = readFileSync(join(packageRoot, manifest.kaalBuild.agents.source));
  const development = readFileSync(join(packageRoot, 'AGENTS.md'));
  assert.notDeepEqual(declared, development, 'the declared file is not the development file');

  const work = join(tmpdir(), 'kaal-packages-req33-' + process.pid);
  mkdirSync(work, { recursive: true });
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const made = spawnSync(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work, receipt.dist], { encoding: 'utf8', shell: npm === 'npm.cmd' });
  assert.equal(made.status, 0, made.stderr);
  const toolTarball = join(work, JSON.parse(made.stdout)[0].filename);
  // Pack runs from the built command of the Pick output, as the standard says (run-from-checkout.md).
  const built = join(receipt.dist, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.js');
  const packed = spawnSync(process.execPath, [built, 'pack', receipt.handoff, '--tool-tarball', toolTarball], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(packed.status, 0, packed.stderr);
  const tarball = report(packed.stdout).tarball;

  const delivered = spawnSync('tar', ['-xOf', tarball, 'package/AGENTS.md']);
  assert.equal(delivered.status, 0, 'the tarball holds AGENTS.md at its root');
  assert.deepEqual(delivered.stdout, declared, 'the delivered AGENTS.md is byte for byte the declared consumer file');
  assert.notDeepEqual(delivered.stdout, development, 'and not the development file');
  assert.equal(receipt.files.find((file: { path: string }) => file.path === 'AGENTS.md')?.integrity, digest(declared), 'the receipt covers the declared file');
});
