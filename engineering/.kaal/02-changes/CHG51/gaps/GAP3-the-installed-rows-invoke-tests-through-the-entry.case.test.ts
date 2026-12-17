/*---
id: TC645
guid: ba092da4-e0e4-4dc6-b8fb-309d9de03c65
verifies: [19b48d49-b37e-4f85-8812-23b86c258605]
---*/
// Change Test Case of CHG51: it dies with the Change. It is the supplier Case TESTS TC708 names: GREEN only when the operational
// prerequisite holds on main, that is after the sources are promoted and the corrected installed workflows are wired (a WIRE, with Kai's go).
// It reads the INSTALLED workflows as data and runs the real entry with the current TESTS, so it does not wait for CHG13.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const installed = repo + '/.github/workflows/';
const reach = /packages\/[\w-]+\/(skills|13-source)\/[\w./-]*\.(mjs|js|ts)/;

test('GAP3: no installed workflow reaches into a package source path', () => {
  for (const f of readdirSync(installed).filter((n) => /\.ya?ml$/.test(n))) {
    const bad = readFileSync(installed + f, 'utf8').split('\n').filter((l) => !/^\s*#/.test(l) && reach.test(l));
    assert.deepEqual(bad, [], f + ': an installed workflow reaches into a package source path');
  }
});

test('GAP3: the entry resolved for the current TESTS runs', () => {
  const r = spawnSync('bash', [repo + '/engineering/13-source/github/scripts/tests-bin.sh', repo], { encoding: 'utf8' });
  assert.equal(r.status, 0, 'the entry resolves: ' + r.stdout);
  const run = spawnSync('node', [r.stdout.trim(), 'help'], { encoding: 'utf8' });
  assert.equal(run.status, 0, 'the declared entry runs');
  assert.match(run.stdout, /^kaal-tests/, 'the entry is the TESTS command');
});
