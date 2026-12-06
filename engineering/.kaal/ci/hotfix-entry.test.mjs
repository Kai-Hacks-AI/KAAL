// Unit test of hotfix-entry.mjs on a throwaway repository: a flow-down of main is told from a hotfix by content.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('./hotfix-entry.mjs', import.meta.url).pathname;
test('a flow-down of main needs no Defect; a change main does not have is a hotfix admission', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-entry-'));
  const g = (...a) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  const put = (f, s) => writeFileSync(join(d, f), s);
  try {
    g('init', '-q', '-b', 'main'); put('a.txt', '1'); put('b.txt', '1'); g('add', '.'); g('commit', '-qm', 'base');
    const base = g('rev-parse', 'HEAD').trim();
    put('a.txt', '2'); g('commit', '-qam', 'main moves'); // main: a=2
    g('branch', 'hf', base); g('checkout', '-q', 'hf');
    const run = () => spawnSync(process.execPath, [cmd, d, base, 'main'], { encoding: 'utf8' });
    assert.equal(run().status, 2, 'nothing differs is UNKNOWN');
    put('a.txt', '2'); g('commit', '-qam', 'flow down a');
    assert.equal(JSON.parse(run().stdout).kind, 'flow-down', 'every differing element equals main');
    put('b.txt', '9'); g('commit', '-qam', 'hotfix b');
    const r = JSON.parse(run().stdout);
    assert.equal(r.kind, 'hotfix-admission', 'an element main does not have makes it a hotfix');
    assert.deepEqual(r.paths, ['b.txt']);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
