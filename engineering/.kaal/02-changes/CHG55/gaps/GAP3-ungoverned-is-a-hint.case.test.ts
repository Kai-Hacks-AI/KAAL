/*---
id: TC657
guid: 0f383f08-2b8a-4b34-a8b4-ea4d5b2722be
verifies: [b94a63af-9c76-452a-aaaf-118bab5af8dd]
---*/
// Change Test Case of CHG55: it dies with the Change.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { root, run } from './route-summary.fixture.ts';

test('GAP3: ungoverned paths are a row and a hint on a PASS, never a failure', () => {
  const r = root(); const a = run(r, 'feature/x', ['c/1', 'c/2', 'd/e/f', 'README.md']);
  assert.equal(a.code, 0); assert.match(a.stdout, /^route: PASS/);
  assert.match(a.summary, /^\| ungoverned \| 4 \|$/m);
  assert.match(a.summary, /^start governing: add c\/\.kaal\/config\/release\.conf \(2 paths\)$/m);
  assert.match(a.summary, /^start governing: add d\/\.kaal\/config\/release\.conf \(1 path\)$/m);
  assert.match(a.summary, /^start governing: add \.kaal\/config\/release\.conf \(1 path\)$/m);
});

test('GAP3: the hint says where a config is missing and never which route to use', () => {
  const r = root(); const a = run(r, 'feature/x', ['c/1']);
  const hint = a.summary.split('\n').filter(l => l.startsWith('start governing'));
  assert.equal(hint.length, 1); assert.ok(!/->|branch|\bmain\b|route to|use route/.test(hint[0]), hint[0]);
});

test('GAP3: on a FAIL the reasons stay and the hint is added', () => {
  const r = root(); const a = run(r, 'kaal/a/x', ['a/1', 'c/3']);
  assert.equal(a.code, 1); assert.match(a.stdout, /^route: FAIL \(c\/3: ungoverned path on reserved step kaal\/a\/\*\)/);
  assert.match(a.summary, /^\| ungoverned \| 1 \|$/m); assert.match(a.summary, /^start governing: add c\/\.kaal\/config\/release\.conf \(1 path\)$/m);
});
