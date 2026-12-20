/*---
id: TC37
guid: 36fe3940-0fc5-4248-87b0-d87f24a4b9e7
verifies: [3e78a29c-9fd1-46f4-9ea4-23753308ee9e]
---*/
// Change Test Case of CHG12: it verifies the delta of GAP3 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: a folder's `changes.conf` decides what may change in it, as nothing did before.
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '..', '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout, json: (() => { try { return JSON.parse(r.stdout); } catch { return undefined; } })() };
}
function put(root: string, f: string, text: string, mode = 0o644) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); chmodSync(join(root, f), mode); }

test('TC37: a folder whose changes.conf lists standard:wire is a space, and one that lists only emergency is not', () => {
  const judge = (conf: string) => {
    const make = () => { const d = mkdtempSync(join(tmpdir(), 'tc37-')); put(d, 'gov/.kaal/config/changes.conf', conf); put(d, 'src/a.yml', 'name: a\n'); return d; };
    const base = make(); const head = make(); put(head, 'gov/a.yml', 'name: a\n');
    return run('verify', 'standard', 'wire', '--base', base, '--head', head).code;
  };
  assert.equal(judge('standard:wire, emergency\n'), 0);
  assert.equal(judge('emergency\n'), 1);
});
