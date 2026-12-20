/*---
id: TC35
guid: 07d754db-d0d6-4dbc-8f91-f6ad1cf04316
verifies: [90bd19f3-f078-4a7b-809b-f5a7f087fdf2]
---*/
// Change Test Case of CHG12: it verifies the delta of GAP2 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command judges a WIRE against main and its governed space, as it could not before.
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

test('TC35: a copy of a file of main into the space passes, and a copy outside it fails', () => {
  const make = () => { const d = mkdtempSync(join(tmpdir(), 'tc35-')); put(d, 'gov/.kaal/config/changes.conf', 'standard:wire\n'); put(d, 'src/a.yml', 'name: a\n'); return d; };
  const judge = (dir: string) => { const base = make(); const head = make(); put(head, `${dir}/a.yml`, 'name: a\n'); return run('verify', 'standard', 'wire', '--base', base, '--head', head).code; };
  assert.equal(judge('gov'), 0);
  assert.equal(judge('elsewhere'), 1);
});
