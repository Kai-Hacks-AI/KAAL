/*---
id: TC28
guid: f9b9e1cb-a420-4cc1-8344-5ac529f9f740
verifies: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('REQ8: the package has a lock file, a build script and a plain test script', () => {
  assert.ok(existsSync(new URL('package-lock.json', root)), 'package-lock.json exists');
  assert.ok(typeof pkg.scripts?.build === 'string' && pkg.scripts.build.length > 0, 'a build script exists');
  assert.equal(pkg.scripts?.test, 'node --test');
});

test('REQ8: plain node --test finds Cases and not the parameterised rules suite', () => {
  const scripts = new URL('skills/kaal-guides/scripts/', root);
  const names = readdirSync(scripts);
  assert.ok(!names.some((n) => /\.test\.(c|m)?js$/.test(n) || /(^|-)test\.(c|m)?js$/.test(n)), 'no script in scripts/ matches default test discovery');
  assert.ok(names.includes('skill-rules.mjs'), 'the rules suite is shipped under a name discovery does not pick up');
});
