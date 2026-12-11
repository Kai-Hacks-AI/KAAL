/*---
id: TC36
guid: ceb4aa6e-7fa4-4e3d-bdcb-52d6eb584481
verifies: [d7680c89-357a-4b5b-a077-8aac4b2fa311]
---*/
// Target Test Case of REQ24: a folder lists the types of change allowed in it in `changes.conf`; the nearest file decides and the base governs. Verified through the command that reads it.
// RED at this PLAN: the command has no `verify standard` yet. Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout, json: (() => { try { return JSON.parse(r.stdout); } catch { return undefined; } })() };
}
function put(root: string, f: string, text: string, mode = 0o644) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); chmodSync(join(root, f), mode); }

const wire = (main: Record<string, string>, edit: (head: string) => void) => {
  const make = () => { const d = mkdtempSync(join(tmpdir(), 'tc36-')); for (const [p, t] of Object.entries(main)) put(d, p, t); return d; };
  const base = make(); const head = make(); edit(head);
  return run('verify', 'standard', 'wire', '--base', base, '--head', head);
};
const copy = (h: string, dir: string) => put(h, `${dir}/a.yml`, 'name: a\n');
const SRC = { 'src/a.yml': 'name: a\n' };

test('TC36: the list takes commas, newlines and comments, and emergency can be listed without a verifier', () => {
  for (const conf of ['standard:wire, emergency\n', '# who may\nemergency\nstandard:wire # copies\n', 'normal,standard:wire']) {
    const r = wire({ ...SRC, 'gov/.kaal/config/changes.conf': conf }, (h) => copy(h, 'gov'));
    assert.equal(r.code, 0, `${JSON.stringify(conf)}: ${r.out}`);
  }
});

test('TC36: a folder whose list has no standard:wire is no space, whatever else it lists', () => {
  for (const conf of ['emergency\n', 'normal\n', 'standard:plan, whatever\n']) {
    const r = wire({ ...SRC, 'gov/.kaal/config/changes.conf': conf }, (h) => copy(h, 'gov'));
    assert.equal(r.code, 1, `${JSON.stringify(conf)}`); assert.deepEqual(r.json.detail.failed, ['gov/a.yml']);
  }
});

test('TC36: the nearest file decides: a nested folder with its own list is not governed by its parent', () => {
  const main = { ...SRC, 'gov/.kaal/config/changes.conf': 'standard:wire\n', 'gov/inner/.kaal/config/changes.conf': 'emergency\n' };
  assert.equal(wire(main, (h) => copy(h, 'gov')).code, 0);
  const nested = wire(main, (h) => copy(h, 'gov/inner'));
  assert.equal(nested.code, 1); assert.deepEqual(nested.json.detail.failed, ['gov/inner/a.yml']);
  const deeper = wire({ ...main, 'gov/other/x': 'x\n' }, (h) => copy(h, 'gov/other/deep'));
  assert.equal(deeper.code, 0, 'a folder below the space with no file of its own is governed by the nearest above');
});

test('TC36: the base governs: a delivery cannot grant itself a space with a list of its own', () => {
  const r = wire(SRC, (h) => { put(h, 'gov/.kaal/config/changes.conf', 'standard:wire\n'); copy(h, 'gov'); });
  assert.equal(r.code, 1); assert.deepEqual([...r.json.detail.failed].sort(), ['gov/.kaal/config/changes.conf', 'gov/a.yml']);
});
