/*---
id: TC10
guid: ed91f43d-c4c0-4123-a313-bfcc636047d1
verifies: [6ea2c7ad-eaf6-47c1-b515-465874463d6d]
---*/
// Pass criterion: The shipped source imports no node:child_process, reads no process.platform and runs no git.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { pkg } from './support.ts';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? sources(p) : /\.(mjs|js|ts)$/.test(n) ? [p] : [];
  });
}

test('OS specifics, Git and GitHub are reached only through HOSTS', () => {
  const skills = join(pkg, 'skills');
  assert.ok(existsSync(skills), 'the package ships its skill and scripts');
  for (const file of sources(skills)) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /node:child_process|from ['"]child_process['"]/, file);
    assert.doesNotMatch(text, /process\.platform/, file);
    assert.doesNotMatch(text, /['"]git['"]|api\.github\.com/, file);
  }
});
