/*---
id: TC6
guid: d5920c1b-b3bd-4bb1-8312-7a8ac92a77f4
verifies: [e01a037f-4196-4d1a-b3cc-f6f87c2ece86]
---*/
// Pass criterion: Declarations under node_modules, .git and dist are not used and are listed as skipped; two trees with files created in different order give equal complete reports.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { codes, declare, guards, point, workspace } from './support.ts';

const strip = (r: any, root: string) =>
  JSON.parse(JSON.stringify(r, (k, v) => (/^(duration|durationMs|elapsed|elapsedMs|startedAt|finishedAt)$/.test(k) ? undefined : v)).split(root).join('<root>'));

test('boundaries and determinism', () => {
  const d = workspace({
    'guards.json': declare(point('own', 's', 'here')),
    'node_modules/dep/guards.json': declare(point('dep', 's', 'there')),
    '.git/guards.json': declare(point('git', 's', 'there')),
    'dist/guards.json': declare(point('built', 's', 'there')),
  });
  const { detail } = guards(['register', d]);
  assert.ok(detail, 'a result is printed');
  assert.deepEqual(detail.points.map((p: any) => p.id), ['own']);
  for (const folder of ['node_modules', '.git', 'dist']) assert.ok(detail.skipped.some((s: string) => s.includes(folder)), `${folder} is listed as skipped`);

  const tree = (names: string[]) => Object.fromEntries(names.map((n) => [`${n}/guards.json`, declare(point(n, 's', 'here', ['c']))]));
  const root = mkdtempSync(join(tmpdir(), 'kaal-guards-det-'));
  const one = guards(['register', workspace(tree(['z', 'a', 'm']), root)]);
  const two = guards(['register', root]);
  const other = workspace(tree(['m', 'a', 'z']));
  const three = guards(['register', other]);
  assert.ok(one.result && two.result && three.result, 'a result is printed');
  assert.deepEqual(strip(one.result, root), strip(two.result, root));
  assert.deepEqual(strip(one.result, root), strip(three.result, other));
});
