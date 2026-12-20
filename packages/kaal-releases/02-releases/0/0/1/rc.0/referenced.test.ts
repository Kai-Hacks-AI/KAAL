/*---
id: TC26
guid: 5550f97d-02be-434e-9985-eb63a1f15093
verifies: [93b92536-43f1-4771-9cd8-a2575adba02b]
role: referenced
---*/
// Release Case (referenced) of 0.0.1-rc.0, next to it: runs the `check referenced` of the built command on this package with explicit evidence; not run (UNKNOWN) unless the composition that observes releases sets KAAL_RELEASE_CASES and supplies the evidence. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..', '..');
const cli = join(pkg, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

test('0.0.1-rc.0: referenced', { skip: process.env.KAAL_RELEASE_CASES === undefined ? 'run by the composition that observes releases (KAAL_RELEASE_CASES), not by the package suite' : false }, (t) => {
  const r = spawnSync('node', [cli, 'check', 'referenced', '--root', pkg, '--release', '93b92536-43f1-4771-9cd8-a2575adba02b'], { encoding: 'utf8' });
  if (r.status === 2) return t.skip('UNKNOWN: the evidence does not establish a verdict'); // never turned into RED
  assert.equal(r.status, 0, r.stdout);
});
