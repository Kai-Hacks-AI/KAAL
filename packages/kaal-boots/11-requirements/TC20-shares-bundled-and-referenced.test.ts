/*---
id: TC20
guid: 9a990da7-7842-4d05-883f-65435497774b
verifies: [45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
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

  // Identity, not presence: the bundled copy equals, byte for byte, the SHARES tarball that the source lockfile resolves from npmjs.
  // The delivered manifest only needs a version. The Case fetches the tarball the lockfile names, checks it against the lockfile's
  // integrity, and compares the bundled copy with it.
  const bundled = join(bootRoot, 'skills', 'kaal-boots', 'node_modules', '@kaihacksai', 'kaal-shares');
  const lock = JSON.parse(readFileSync(join(packageRoot, 'package-lock.json'), 'utf8'));
  const entry = lock.packages?.['node_modules/@kaihacksai/kaal-shares'] ?? {};
  assert.match(entry.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, 'the lockfile resolves SHARES from npmjs');
  const fetched = join(work, 'fetched-shares');
  mkdirSync(fetched);
  const pack = spawnSync('npm', ['pack', entry.resolved, '--pack-destination', fetched, '--silent'], { encoding: 'utf8' });
  // Three different things, kept apart. Unavailable evidence (the registry cannot be reached) is UNKNOWN: the Test Case is skipped, never RED.
  // An established failure (the package or tarball is not there, or its integrity differs) is a finding about BOOTS' lockfile: RED.
  // Anything else is an execution problem of this Test Case (npm cannot run): it fails with the reason and is not read as either.
  if (pack.error) assert.fail(`npm could not be run: ${pack.error.message}`);
  if (pack.status !== 0) {
    const reason = `${pack.stderr}`;
    if (/E(NOTFOUND|AI_AGAIN|CONNREFUSED|CONNRESET|TIMEDOUT|NETUNREACH)|ETIMEDOUT|FETCH_ERROR|network|proxy|getaddrinfo|socket hang up|\b5\d\d\b/i.test(reason) && !/E404|EINTEGRITY|E403/.test(reason)) {
      return context.skip('UNKNOWN: the registry could not be reached to fetch the published SHARES tarball');
    }
    assert.fail(`npm pack of the lockfile's tarball failed with an established result, not an unavailable registry: ${reason.trim().split('\n')[0]}`);
  }
  const [tarball] = readdirSync(fetched);
  assert.equal('sha512-' + createHash('sha512').update(readFileSync(join(fetched, tarball))).digest('base64'), entry.integrity, 'the fetched tarball is the one the lockfile names');
  const unpacked = join(work, 'verified-shares');
  mkdirSync(unpacked);
  const tar = spawnSync('tar', ['-xzf', join(fetched, tarball), '-C', unpacked], { encoding: 'utf8' });
  assert.equal(tar.status, 0, tar.stderr);
  assert.equal(treeDigest(bundled), treeDigest(join(unpacked, 'package')), 'the bundled SHARES equals the published tarball');
  for (const document of ['README.md', 'AGENTS.md', join('skills', 'kaal-boots', 'SKILL.md')]) {
    const text = readFileSync(join(bootRoot, document), 'utf8');
    assert.ok(text.includes('@kaihacksai/kaal-shares'), `${document} points to SHARES`);
    // The contract is referenced, never restated.
    assert.doesNotMatch(text, /(^|\n)\s*[-*|]?\s*`?[0-3]`?\s*(\||-|:)?\s*(PASS|FAIL|UNKNOWN|ERROR)\b/, `${document} does not restate the exit codes`);
  }
});
