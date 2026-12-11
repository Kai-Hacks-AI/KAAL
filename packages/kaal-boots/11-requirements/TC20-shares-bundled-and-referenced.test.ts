/*---
id: TC20
guid: 9a990da7-7842-4d05-883f-65435497774b
verifies: [45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { packageRoot } from './fixtures/boots-build.ts';
import { sharesConsumer, treeDigest } from './fixtures/shares.ts';

test('TC20 verifies REQ10: BOOTS bundles the verified SHARES artifact itself and its documents point to SHARES without restating the contract', context => {
  const { work, bootRoot } = sharesConsumer(context);
  // PACKAGES carries a bundled library inside the Skill and leaves no dependency in the delivered manifest, so the declaration is read from the source manifest.
  const sourceManifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  assert.ok(sourceManifest.dependencies?.['@kaihacksai/kaal-shares'], 'SHARES is a declared dependency');
  assert.ok(sourceManifest.bundleDependencies?.includes('@kaihacksai/kaal-shares') || sourceManifest.bundledDependencies?.includes('@kaihacksai/kaal-shares'), 'SHARES is bundled');
  assert.ok(existsSync(join(bootRoot, 'skills', 'kaal-boots', 'node_modules', '@kaihacksai', 'kaal-shares', 'package.json')), 'the packed BOOTS carries SHARES inside its Skill');

  // Identity, not presence: the bundled copy equals, byte for byte, the verified SHARES tarball that BOOTS resolves locally.
  // The delivered manifest only needs a version (a plain version is fine, `file:` is not required); the source lockfile
  // resolves the tarball in vendor/. The Case follows the lockfile and does not depend on how the manifest spells it.
  const bundled = join(bootRoot, 'skills', 'kaal-boots', 'node_modules', '@kaihacksai', 'kaal-shares');
  const version = JSON.parse(readFileSync(join(bundled, 'package.json'), 'utf8')).version;
  const lock = JSON.parse(readFileSync(join(packageRoot, 'package-lock.json'), 'utf8'));
  const resolved: string = lock.packages?.['node_modules/@kaihacksai/kaal-shares']?.resolved ?? '';
  const verified = join(packageRoot, resolved.startsWith('file:') ? resolved.slice('file:'.length) : join('vendor', `kaihacksai-kaal-shares-${version}.tgz`));
  assert.ok(existsSync(verified), `the verified SHARES tarball ${verified} is in the BOOTS source`);
  const unpacked = join(work, 'verified-shares');
  mkdirSync(unpacked);
  const tar = spawnSync('tar', ['-xzf', verified, '-C', unpacked], { encoding: 'utf8' });
  assert.equal(tar.status, 0, tar.stderr);
  assert.equal(treeDigest(bundled), treeDigest(join(unpacked, 'package')), 'the bundled SHARES equals the verified tarball');
  for (const document of ['README.md', 'AGENTS.md', join('skills', 'kaal-boots', 'SKILL.md')]) {
    const text = readFileSync(join(bootRoot, document), 'utf8');
    assert.ok(text.includes('@kaihacksai/kaal-shares'), `${document} points to SHARES`);
    // The contract is referenced, never restated.
    assert.doesNotMatch(text, /(^|\n)\s*[-*|]?\s*`?[0-3]`?\s*(\||-|:)?\s*(PASS|FAIL|UNKNOWN|ERROR)\b/, `${document} does not restate the exit codes`);
  }
});
