/*---
id: TC667
guid: 24f79ee1-9360-4c4c-8833-c1f1f07abf94
verifies: [1fb8a283-fbbb-4235-9742-b6006f885b4d]
---*/
// Change Test Case of CHG58: it dies with the Change. The real outdated-hint.sh runs with stub npm and gh.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { outdated, pkg, run, script, world } from './outdated-hint.fixture.ts';

test('GAP4: a delivery that touches neither says so and asks nothing', () => {
  const r = world({ files: pkg('kaal-a') });
  const a = run(r, ['README.md', 'engineering/.kaal/x.md']);
  assert.equal(a.code, 0); assert.match(a.out, /^hint: nothing to check \(no package and no workflow source touched\)$/m);
  assert.equal(a.npmCalls.length + a.ghCalls.length, 0);
});
test('GAP4: a workflow source that is not touched is not asked, and every line reaches the job summary', () => {
  const r = world({ files: { ...pkg('kaal-a'), 'engineering/13-source/github/workflows/y.yml': 'x' }, npm: { 'kaal-a': { out: outdated('typescript', '5.9.3', '6.0.1'), code: 1 } } });
  const a = run(r, ['packages/kaal-a/x.md']);
  assert.equal(a.ghCalls.length, 0); assert.match(a.summary, /hint: kaal-a: typescript 5\.9\.3 -> 6\.0\.1/);
});
test('GAP4: a usage error is the only failure', () => {
  const r = world({});
  void r; const s = spawnSync('bash', [script], { encoding: 'utf8' }); assert.equal(s.status, 1); assert.match(s.stdout + s.stderr, /usage/i);
});
