/*---
id: TC19
guid: ae423362-1d53-4c01-b15d-3965cf8d641e
verifies: [31a17e02-fcd4-49ba-8613-ef16f465f79c]
---*/
// Change Case of CHG7: it dies with the Change. It runs the public command on a throwaway repository and reads exit code and files only.
// The command: node hotfix-fixless.mjs <repo> <base-sha>. It restores, in the working tree of <repo> (the head), every element outside engineering/.kaal/15-defects/ to its version at <base-sha> (deleting what the base lacks), so only the Defect record remains.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/hotfix-fixless.mjs', import.meta.url);

test('GAP5: the fix-less state keeps the Defect record and restores everything else to the base', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-fixless-'));
  const g = (...a: string[]) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  try {
    g('init', '-q', '-b', 'main');
    writeFileSync(join(d, 'lock.json'), 'old'); writeFileSync(join(d, 'keep.txt'), 'same');
    g('add', '.'); g('commit', '-qm', 'base');
    const base = g('rev-parse', 'HEAD').trim();
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG0'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/known-red.json'), '{"defect":"BUG0","cases":["a"]}');
    writeFileSync(join(d, 'lock.json'), 'fixed'); writeFileSync(join(d, 'extra.txt'), 'new');
    g('add', '.'); g('commit', '-qm', 'record and fix');
    const r = spawnSync(process.execPath, [cmd.pathname, d, base], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(join(d, 'lock.json'), 'utf8'), 'old', 'the fix is undone');
    assert.equal(existsSync(join(d, 'extra.txt')), false, 'an element the base lacks is removed');
    assert.equal(readFileSync(join(d, 'keep.txt'), 'utf8'), 'same');
    assert.equal(existsSync(join(d, 'engineering/.kaal/15-defects/BUG0/known-red.json')), true, 'the Defect record stays');
  } finally { rmSync(d, { recursive: true, force: true }); }
});
