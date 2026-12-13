/*---
id: TC674
guid: 58d51886-3e0a-409e-856d-d004f3e2d06a
verifies: [e84abdbc-38dc-4807-8691-dedddc807731]
---*/
// Change Test Case of CHG55 (amendment 2): it dies with the Change.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { rootSets, run } from './route-summary.fixture.ts';

const line = 'any -> kaal/s/* -> main | main -> kaal/**';

test('GAP5: the same routes in another order, or with a repeated line, are one group on PASS', () => {
  const r = rootSets(); const a = run(r, 'kaal/s/x', ['p/1', 'q/2']);
  assert.equal(a.code, 0); assert.match(a.stdout, /^route: PASS/);
  assert.equal(a.summary.split('\n').filter((l) => /^\| .* \| \d+ \|$/.test(l) && !l.startsWith('| route')).length, 1, a.summary);
  assert.match(a.summary, new RegExp('^\\| ' + line.replace(/[*]/g, '\\$&').replace(/\|/g, '\\\\\\|') + ' \\| 2 \\|$', 'm')); // a pipe inside a route is escaped so the row stays one cell
});
test('GAP5: on FAIL, equivalent routes stay one group, so a single route says the branch and never splits', () => {
  const r = rootSets(); const a = run(r, 'kaal/z/x', ['p/1', 'q/2']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: FAIL/);
  assert.ok(!/one pull request per route/.test(a.summary), a.summary); assert.match(a.summary, /belongs on a branch matching/);
  assert.equal(a.result.routes.length, 1); assert.equal(a.result.routes[0].paths, 2);
});
test('GAP5: the route shown is the string the package itself states', () => {
  const r = rootSets(); const a = run(r, 'kaal/s/x', ['p/1', 'q/2']);
  const j = spawnSync('node', ['--experimental-strip-types', join(r, 'packages/kaal-releases/13-source/skills/kaal-releases/scripts/kaal-releases.ts'), 'route', '--root', r, '--from', 'kaal/s/x', '--into', 'main', 'p/1', 'q/2'], { encoding: 'utf8' });
  const stated = JSON.parse(j.stdout).detail.routes; assert.equal(stated.length, 1);
  assert.equal(a.result.routes[0].route, stated[0]);
});
test('GAP5: a different set is still another group, and a mixed delivery splits into two, not three', () => {
  const r = rootSets(); const a = run(r, 'kaal/s/x', ['p/1', 'q/2', 'r/3']);
  assert.equal(a.code, 1); assert.match(a.summary, /one pull request per route/);
  assert.equal(a.result.routes.length, 2); assert.deepEqual(a.result.routes.map((g: { paths: number }) => g.paths).sort(), [1, 2]);
});
test('GAP5: the verdict and the reasons are untouched by the grouping', () => {
  const r = rootSets(); const a = run(r, 'kaal/s/x', ['p/1', 'q/2', 'r/3']);
  assert.match(a.stdout, /^route: FAIL \(r\/3: reserved step kaal\/s\/\* does not belong to its route[^\n]*\) → skill kaal-releases\n$/); // exactly the package's refusal, on one line: the grouping adds nothing to it
});
