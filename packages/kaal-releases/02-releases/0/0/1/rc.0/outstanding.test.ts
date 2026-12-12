/*---
id: TC27
guid: 5219b40c-3532-4174-b904-ee9520149d8d
verifies: [93b92536-43f1-4771-9cd8-a2575adba02b]
role: outstanding
---*/
// Release Case (outstanding) of 0.0.1-rc.0, next to it: runs the `check outstanding` of the built command on this package with explicit evidence; not run (UNKNOWN) unless the composition that observes releases sets KAAL_RELEASE_CASES and supplies the evidence. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..', '..', '..');
const cli = join(pkg, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const kaal_release_report = process.env.KAAL_RELEASE_REPORT;

test('0.0.1-rc.0: outstanding', { skip: process.env.KAAL_RELEASE_CASES === undefined ? 'run by the composition that observes releases (KAAL_RELEASE_CASES), not by the package suite' : kaal_release_report === undefined ? 'no evidence supplied: KAAL_RELEASE_REPORT' : false }, (t) => {
  const r = spawnSync('node', [cli, 'check', 'outstanding', '--root', pkg, '--release', '93b92536-43f1-4771-9cd8-a2575adba02b', '--report', kaal_release_report], { encoding: 'utf8' });
  if (r.status === 2) return t.skip('UNKNOWN: the evidence does not establish a verdict'); // never turned into RED
  assert.equal(r.status, 0, r.stdout);
});
