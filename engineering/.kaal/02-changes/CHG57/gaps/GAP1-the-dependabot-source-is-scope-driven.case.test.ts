/*---
id: TC662
guid: 12d86e80-2f26-41d4-a077-afe9444757b6
verifies: [be519376-2436-4284-b966-039f7aa94924]
---*/
// Change Test Case of CHG57: it dies with the Change. The source is read as a file; the YAML is small and read by its lines.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const file = repo + 'engineering/13-source/github/config/dependabot.yml';
const text = () => { assert.ok(existsSync(file), 'dependabot.yml source exists'); return readFileSync(file, 'utf8').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n'); };

test('GAP1: exactly one update, npm, over the packages glob', () => {
  const t = text();
  assert.match(t, /^version: 2$/m);
  assert.deepEqual([...t.matchAll(/package-ecosystem:\s*(\S+)/g)].map((m) => m[1]), ['npm']);
  assert.match(t, /directories:\s*\n\s*-\s*["']?\/packages\/\*["']?\s*$/m);
});
test('GAP1: no list of single packages, no root, no legacy, no collector, no Actions', () => {
  const t = text();
  assert.ok(!/directory:/.test(t), 'no single directory entry');
  assert.ok(!/kaal-(boots|changes|guards|guides|hosts|packages|plans|releases|reviews|shares|tests)/.test(t.replace(/@kaihacksai\/kaal-\*/g, '')), 'no package named');
  assert.ok(!/legacy/.test(t), 'no legacy');
  assert.ok(!/target-branch/.test(t), 'updates go to main');
  assert.ok(!/github-actions/.test(t), 'Actions are held');
});
