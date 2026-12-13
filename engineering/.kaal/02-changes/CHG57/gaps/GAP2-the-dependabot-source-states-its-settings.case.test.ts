/*---
id: TC663
guid: 1c76fbee-4b51-4338-aff0-1766f0876ec1
verifies: [09f692f6-7388-419a-8a0c-4444144d8b8f]
---*/
// Change Test Case of CHG57: it dies with the Change. The source is read as a file; the YAML is small and read by its lines.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const file = repo + 'engineering/13-source/github/config/dependabot.yml';
const text = () => { assert.ok(existsSync(file), 'dependabot.yml source exists'); return readFileSync(file, 'utf8').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n'); };

test('GAP2: increase, weekly, own packages ignored, grouped', () => {
  const t = text();
  assert.match(t, /versioning-strategy:\s*increase\b/);
  assert.match(t, /interval:\s*weekly/);
  assert.match(t, /dependency-name:\s*["']@kaihacksai\/kaal-\*["']/);
  assert.match(t, /groups:/);
  assert.ok(!/lockfile-only/.test(t), 'lockfile-only would find nothing on exact pins');
});
