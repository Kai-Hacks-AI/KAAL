/*---
id: TC9
guid: 27c78671-4011-42db-b564-9f6a42f5c86e
verifies: [8dd1fbf1-386b-4e00-89f3-bb854d6dd7a1]
---*/
// Pass criterion: package.json names no @kaihacksai dependency other than HOSTS and SHARES, and the shipped source imports no node:child_process, reads no process.platform and runs no git.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pkg } from './support.ts';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? sources(p) : /\.(mjs|js|ts)$/.test(n) ? [p] : [];
  });
}

test('independent of the functional capabilities, OS specifics only through HOSTS', () => {
  const file = join(pkg, 'package.json');
  assert.ok(existsSync(file), 'the package has a manifest');
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  const deps = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies, ...manifest.optionalDependencies, ...manifest.bundleDependencies?.reduce?.((a: any, d: string) => ({ ...a, [d]: 1 }), {}) });
  assert.deepEqual(deps.filter((d) => d.startsWith('@kaihacksai/') && !['@kaihacksai/kaal-hosts', '@kaihacksai/kaal-shares'].includes(d)), []);
  const skills = join(pkg, 'skills');
  assert.ok(existsSync(skills), 'the package ships its skill and scripts');
  for (const f of sources(skills)) {
    const text = readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /node:child_process|from ['"]child_process['"]/, f);
    assert.doesNotMatch(text, /process\.platform/, f);
    assert.doesNotMatch(text, /['"]git['"]|api\.github\.com/, f);
  }
});
