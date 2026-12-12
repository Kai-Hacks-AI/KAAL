/*---
id: TC25
guid: b358107d-9d28-4308-ba23-db7f819fd5e8
verifies: [93b92536-43f1-4771-9cd8-a2575adba02b]
role: tag
---*/
// Release Case (tag) of 0.0.1-rc.0, next to it: runs the `check tag` of the built command on this package with explicit evidence; not run (UNKNOWN) unless the composition that observes releases sets KAAL_RELEASE_CASES and supplies the evidence. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..', '..');
const cli = join(pkg, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const kaal_release_tags = process.env.KAAL_RELEASE_TAGS;

test('0.0.1-rc.0: tag', { skip: process.env.KAAL_RELEASE_CASES === undefined ? 'run by the composition that observes releases (KAAL_RELEASE_CASES), not by the package suite' : kaal_release_tags === undefined ? 'no evidence supplied: KAAL_RELEASE_TAGS' : false }, (t) => {
  const r = spawnSync('node', [cli, 'check', 'tag', '--root', pkg, '--release', '93b92536-43f1-4771-9cd8-a2575adba02b', '--tags', kaal_release_tags], { encoding: 'utf8' });
  if (r.status === 2) return t.skip('UNKNOWN: the evidence does not establish a verdict'); // never turned into RED
  assert.equal(r.status, 0, r.stdout);
});
