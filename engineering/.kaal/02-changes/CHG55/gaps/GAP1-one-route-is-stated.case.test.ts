/*---
id: TC655
guid: 44e44714-433a-4789-8272-12d9c771c3f2
verifies: [53deb800-3da7-460f-bf56-d86a45dd82e5]
---*/
// Change Test Case of CHG55: it dies with the Change.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { root, run } from './route-summary.fixture.ts';

test('GAP1: one route that PASSes: the verdict line and the table, nothing else', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'a/2']);
  assert.equal(a.code, 0); assert.match(a.stdout, /^route: PASS \(2 paths, 2 governed\)\n$/);
  assert.match(a.summary, /^\| route \| paths \|$/m); assert.match(a.summary, /^\| any -> kaal\/a\/\* -> main \| 2 \|$/m);
  assert.ok(!/ungoverned/.test(a.summary), 'no ungoverned row without ungoverned paths: ' + a.summary);
  assert.ok(!/belongs on|split/i.test(a.summary), 'a PASS gives no instruction: ' + a.summary);
});

test('GAP1: one route that FAILs says which branch it belongs on', () => {
  const r = root(); const a = run(r, 'feature/x', ['a/1', 'a/2']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: FAIL/);
  assert.match(a.summary, /^\| any -> kaal\/a\/\* -> main \| 2 \|$/m);
  assert.match(a.summary, /belongs on a branch matching `kaal\/a\/\*`/);
  assert.ok(!/split/i.test(a.summary), 'one route is not split: ' + a.summary);
});
