/*---
id: T-B1
guid: 32887ca1-d73c-4fb4-91d2-f92be65c3973
verifies: [d85042cb-8ceb-4ceb-820b-05976d49386c, 635b40e1-2aec-48f0-bea4-dd9c193d64fd]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// The block is dumb; this Case is its evidence. RED while the need is unmet. It passes when: The same commit builds `dist` with the same content digest, `dist` holds only compiled `.js` (no `.ts`), and it runs on Node >=24.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const repo = join(pkg, '..', '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('B1: dist holds compiled .js only and its recorded content digest matches', () => {
  const dist = join(pkg, 'dist');
  assert.ok(existsSync(dist), 'packages/kaal-changes/dist exists');
  const code = files(dist).filter((f) => /\.(c|m)?[jt]s$/.test(f));
  assert.ok(code.length > 0, 'dist holds compiled code');
  assert.deepEqual(code.filter((f) => /\.(c|m)?ts$/.test(f)), [], 'dist holds no TypeScript source');
  const record = join(pkg, '20-learnings', 'records', 'build.json');
  assert.ok(existsSync(record), 'the build records a content digest twice from the same commit');
  const { commit, digests } = JSON.parse(readFileSync(record, 'utf8'));
  assert.ok(commit && Array.isArray(digests) && digests.length >= 2 && new Set(digests).size === 1,
    'two builds of one commit gave one digest');
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'dist is run on Node >=24');
});
