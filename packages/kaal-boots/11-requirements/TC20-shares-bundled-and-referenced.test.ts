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
  const { work, bootRoot, bootManifest } = sharesConsumer(context);
  assert.ok(bootManifest.dependencies?.['@kaihacksai/kaal-shares'], 'SHARES is a declared dependency');
  assert.ok(bootManifest.bundleDependencies?.includes('@kaihacksai/kaal-shares') || bootManifest.bundledDependencies?.includes('@kaihacksai/kaal-shares'), 'SHARES is bundled');
  assert.ok(existsSync(join(bootRoot, 'node_modules', '@kaihacksai', 'kaal-shares', 'package.json')), 'the packed BOOTS carries SHARES');

  // Identity, not presence: the bundled copy is the verified SHARES tarball that BOOTS pins in vendor/, byte for byte.
  const spec = bootManifest.dependencies['@kaihacksai/kaal-shares'];
  const pinned = /^file:(vendor\/kaihacksai-kaal-shares-(\d[^/]*)\.tgz)$/.exec(spec);
  assert.ok(pinned, `SHARES is pinned to a verified local tarball in vendor/, not ${spec}`);
  const verified = join(packageRoot, pinned[1]);
  assert.ok(existsSync(verified), 'the verified SHARES tarball is in the BOOTS source');
  const unpacked = join(work, 'verified-shares');
  mkdirSync(unpacked);
  const tar = spawnSync('tar', ['-xzf', verified, '-C', unpacked], { encoding: 'utf8' });
  assert.equal(tar.status, 0, tar.stderr);
  const bundled = join(bootRoot, 'node_modules', '@kaihacksai', 'kaal-shares');
  assert.equal(JSON.parse(readFileSync(join(bundled, 'package.json'), 'utf8')).version, pinned[2]);
  assert.equal(treeDigest(bundled), treeDigest(join(unpacked, 'package')), 'the bundled SHARES equals the verified tarball');
  for (const document of ['README.md', 'AGENTS.md', join('skills', 'kaal-boots', 'SKILL.md')]) {
    const text = readFileSync(join(bootRoot, document), 'utf8');
    assert.ok(text.includes('@kaihacksai/kaal-shares'), `${document} points to SHARES`);
    // The contract is referenced, never restated.
    assert.doesNotMatch(text, /(^|\n)\s*[-*|]?\s*`?[0-3]`?\s*(\||-|:)?\s*(PASS|FAIL|UNKNOWN|ERROR)\b/, `${document} does not restate the exit codes`);
  }
});
