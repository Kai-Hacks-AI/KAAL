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

// The marker's `id` and `guid` are read from its frontmatter only: the lines between the first `---` and the next `---`.
const markerOk = (text: string) => {
  const front = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text)?.[1] ?? '';
  return /^id: RH2$/m.test(front) && /^guid: [0-9a-f-]{36}$/m.test(front);
};

test('TC40: the marker check accepts a valid first-line frontmatter and rejects an id or guid found only outside it', () => {
  const guid = '0f0f0f0f-0f0f-4f0f-8f0f-0f0f0f0f0f0f';
  assert.ok(markerOk(`---\nid: RH2\nguid: ${guid}\n---\nbody\n`));
  assert.ok(!markerOk(`---\nname: x\n---\nid: RH2\nguid: ${guid}\n`), 'id and guid in the body');
  assert.ok(!markerOk(`---\nid: RH2\n---\nguid: ${guid}\n`), 'guid in the body');
  assert.ok(!markerOk(`no frontmatter\nid: RH2\nguid: ${guid}\n`));
});

test('TC40: RH2 holds evals.json, a marker with id and guid in its frontmatter, pilot and runs', () => {
  for (const f of ['evals.json', 'RH2.md', 'pilot', 'runs']) assert.ok(existsSync(join(rh, f)), f + ' is missing');
  assert.ok(markerOk(readFileSync(join(rh, 'RH2.md'), 'utf8')), 'RH2.md has no id and guid in its frontmatter');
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

test('TC40: the definition holds no binary', () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  for (const f of walk(rh)) assert.ok(!/\.(exe|dll|so|wasm|node)$/.test(f), f);
});

test('TC40: every task cites an intent guid that resolves in 10-intent, and cites nothing below intent', () => {
  const d = def();
  const intent = readFileSync(join(import.meta.dirname, '..', '10-intent', 'intent.md'), 'utf8');
  for (const t of d.evals) {
    const task = d.kaal.tasks[String(t.id)];
    assert.ok(Array.isArray(task.intent) && task.intent.length >= 1, 'task ' + t.id + ' cites no intent');
    for (const g of task.intent) assert.ok(intent.includes('guid: ' + g), 'task ' + t.id + ' cites an unknown intent ' + g);
    assert.ok(!('architecture' in task) && !('source' in task), 'task ' + t.id + ' cites architecture or source');
  }
});

test('TC40: the eval repeats, declares quality before the run for an authoring task and pins the packed artifact', () => {
  const d = def();
  assert.ok(d.kaal.repeats >= 3);
  const authoring = Object.entries(d.kaal.tasks).filter(([, t]) => (t as { kind?: string }).kind === 'authoring');
  assert.ok(authoring.length >= 1, 'an agent writes the Change in one task');
  for (const [id, t] of authoring) {
    const q = (t as { quality?: { id: string; text: string; scale: unknown; anchors: unknown }[] }).quality;
    assert.ok(Array.isArray(q) && q.length >= 2, 'task ' + id + ' declares no quality');
    for (const c of q!) for (const k of ['id', 'text', 'scale', 'anchors'] as const) assert.ok(c[k], 'task ' + id + ' criterion lacks ' + k);
  }
  for (const k of ['content', 'tarball']) assert.match(d.kaal.digests[k], /^sha512-[A-Za-z0-9+/]{86}==$/);
});
