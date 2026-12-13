/*---
id: TC656
guid: 0b2d9bbf-a566-4afa-bba3-77555ece18fd
verifies: [803a00b9-64f0-4822-b122-9f1da2923dea]
---*/
// Change Test Case of CHG55: it dies with the Change.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { root, run } from './route-summary.fixture.ts';

test('GAP2: two routes FAIL with one table row each and a split instruction', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'b/2', 'b/3']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: FAIL/);
  assert.match(a.summary, /^\| any -> kaal\/a\/\* -> main \| 1 \|$/m); assert.match(a.summary, /^\| any -> kaal\/b\/\* -> main \| 2 \|$/m);
  assert.match(a.summary, /one pull request per route/);
  assert.match(a.summary, /^- any -> kaal\/a\/\* -> main: 1 path, branch `kaal\/a\/\*`$/m);
  assert.match(a.summary, /^- any -> kaal\/b\/\* -> main: 2 paths, branch `kaal\/b\/\*`$/m);
});

test('GAP2: the verdict, the exit and the reasons stay the package own', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'b/2']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: FAIL \(b\/2: reserved step kaal\/a\/\* does not belong to its route[^\n]*\) → skill kaal-releases\n$/); // the package words the rest of its reasons (RELEASES CHG12)
});
