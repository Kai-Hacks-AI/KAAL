/*---
id: TC658
guid: 96ab121f-8b2e-4346-9c5f-0d41e1f118a1
verifies: [2258a195-eeb0-45d9-9f93-242d908473a4]
---*/
// Change Test Case of CHG55: it dies with the Change.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { root, run } from './route-summary.fixture.ts';

import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('GAP4: per-path detail goes to the log, the table holds counts only', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'b/2', 'c/3']);
  assert.match(a.stderr, /^a\/1 \| any -> kaal\/a\/\* -> main \| fits$/m);
  assert.match(a.stderr, /^b\/2 \| any -> kaal\/b\/\* -> main \| refused$/m);
  assert.match(a.stderr, /^c\/3 \| ungoverned \| refused$/m);
  assert.ok(!/a\/1|b\/2|c\/3/.test(a.summary.split('\n').filter(l => l.startsWith('|')).join('\n')), 'no path in the table');
  assert.equal(a.stdout.trim().split('\n').length, 1, 'standard output stays one verdict line: ' + a.stdout);
});

test('GAP4: the result output carries the same groups as the summary', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'b/2', 'b/3', 'c/3']);
  assert.deepEqual(a.result.routes.map((x: { route: string; paths: number }) => [x.route, x.paths]), [['any -> kaal/a/* -> main', 1], ['any -> kaal/b/* -> main', 2]]);
  assert.equal(a.result.ungoverned, 1); assert.equal(a.result.outcome, 'FAIL');
});

test('GAP4: UNKNOWN gets no table and no hint', () => {
  const r = mkdtempSync(join(tmpdir(), 'chg55-none-')); // a main checkout without the RELEASES command
  const a = run(r, 'kaal/a/x', ['a/1']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: UNKNOWN/); assert.ok(!/\|/.test(a.summary), a.summary);
});
