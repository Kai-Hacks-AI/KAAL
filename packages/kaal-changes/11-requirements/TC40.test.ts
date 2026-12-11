/*---
id: TC40
guid: 2333fb32-276c-4b94-b3a2-84e6aa231941
verifies: [c8526b48-1fd9-45a1-a0eb-1c20a4f488c0]
---*/
// Target Test Case of REQ26: the package carries an eval definition of itself under the BASS standard.
// RED at this PLAN: RH2 does not exist. It reads the folder as a consumer would and runs no other Test Case; it imports nothing of kaal-guides.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const rh = join(import.meta.dirname, '..', '20-learnings', 'rehearsals', 'RH2');
const def = () => JSON.parse(readFileSync(join(rh, 'evals.json'), 'utf8'));

test('TC40: RH2 holds evals.json, a marker with id and guid, pilot and runs', () => {
  for (const f of ['evals.json', 'RH2.md', 'pilot', 'runs']) assert.ok(existsSync(join(rh, f)), f + ' is missing');
  assert.match(readFileSync(join(rh, 'RH2.md'), 'utf8'), /^---\n(?=[\s\S]*\nid: RH2\n)(?=[\s\S]*\nguid: [0-9a-f-]{36}\n)[\s\S]*?---/);
});

test('TC40: the arms are exactly bare, agents, skill, script, each saying what it gives and could show', () => {
  const arms = def().kaal.arms;
  assert.deepEqual(arms.map((a: { id: string }) => a.id), ['bare', 'agents', 'skill', 'script']);
  for (const a of arms) { assert.ok(a.couldShow, a.id + ' couldShow'); assert.ok(a.gives, a.id + ' gives'); }
});

test('TC40: no task names a command of the package, and every task is piloted', () => {
  const d = def();
  assert.ok(d.kaal.binaries.includes('kaal-changes'));
  assert.ok(d.evals.length >= 3);
  for (const t of d.evals) {
    const text = [t.prompt, ...t.assertions].join('\n');
    for (const b of d.kaal.binaries) assert.ok(!text.includes(b), 'task ' + t.id + ' names ' + b);
    assert.ok(existsSync(join(rh, 'pilot', String(t.id))), 'task ' + t.id + ' has no pilot');
  }
});

test('TC40: the definition holds no binary and no run is made', () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  for (const f of walk(rh)) assert.ok(!/\.(exe|dll|so|wasm|node)$/.test(f), f);
  assert.deepEqual(readdirSync(join(rh, 'runs')).filter((n) => n !== '.gitkeep'), []);
});
