/*---
id: TC39
guid: c1c400f4-ebd4-45b3-a091-a8e2d705cf8f
verifies: [7c913e29-e4f5-4cd9-a868-c3784f8fada1]
---*/
// Change Test Case of CHG13: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command judges a SYNC against main, as it could not before.
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '..', '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env }).status;
}
function tree(files: Record<string, string>) {
  const d = mkdtempSync(join(tmpdir(), 'tc39-'));
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); chmodSync(join(d, f), 0o644); }
  return d;
}

test('TC39: a path brought exactly as main has it passes, and one that differs from main fails', () => {
  const judge = (text: string) => run('verify', 'standard', 'sync', '--base', tree({ 'a.txt': 'old\n' }), '--head', tree({ 'a.txt': text }), '--main', tree({ 'a.txt': 'new\n' }));
  assert.equal(judge('new\n'), 0);
  assert.equal(judge('other\n'), 1);
});
