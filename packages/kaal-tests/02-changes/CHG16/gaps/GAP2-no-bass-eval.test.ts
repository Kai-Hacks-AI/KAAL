/*---
id: TC720
guid: ce9f4179-8ece-463b-81fd-76a36c5851bc
verifies: [cea33c83-0b73-45e4-8f7e-bcd1ab2026dd]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG16. It tests the delta and neither runs nor reads another Case.
// Pass criterion: RH1 exists with an empty runs folder, and RH0 and its runs are untouched.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '../../..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

const rh = join(pkg, '20-learnings', 'rehearsals', 'RH1');
const def = () => JSON.parse(readFileSync(join(rh, 'evals.json'), 'utf8'));
const markerOk = (text: string) => {
  const front = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text)?.[1] ?? '';
  return /^id: RH1$/m.test(front) && /^guid: [0-9a-f-]{36}$/m.test(front);
};
function evalOk() {
  for (const f of ['evals.json', 'RH1.md', 'pilot', 'runs']) assert.ok(existsSync(join(rh, f)), f + ' is missing');
  assert.ok(markerOk(readFileSync(join(rh, 'RH1.md'), 'utf8')), 'RH1.md has no id and guid in its frontmatter');
  const d = def();
  assert.deepEqual(d.kaal.arms.map((a: { id: string }) => a.id), ['bare', 'agents', 'skill', 'script']);
  for (const a of d.kaal.arms) { assert.ok(a.couldShow, a.id + ' couldShow'); assert.ok(a.gives, a.id + ' gives'); }
  assert.ok(d.kaal.binaries.includes('kaal-tests'));
  assert.ok(d.evals.length >= 3);
  const intent = readFileSync(join(pkg, '10-intent', 'intent.md'), 'utf8');
  for (const t of d.evals) {
    const text = [t.prompt, ...t.assertions].join('\n');
    for (const b of d.kaal.binaries) assert.ok(!text.includes(b), 'task ' + t.id + ' names ' + b);
    assert.ok(existsSync(join(rh, 'pilot', String(t.id))), 'task ' + t.id + ' has no pilot');
    const task = d.kaal.tasks[String(t.id)];
    assert.ok(Array.isArray(task.intent) && task.intent.length >= 1, 'task ' + t.id + ' cites no intent');
    for (const guid of task.intent) assert.ok(intent.includes('guid: ' + guid), 'task ' + t.id + ' cites an unknown intent ' + guid);
    assert.ok(!('architecture' in task) && !('source' in task), 'task ' + t.id + ' cites architecture or source');
  }
  assert.ok(d.kaal.repeats >= 3);
  const authoring = Object.entries(d.kaal.tasks).filter(([, t]) => (t as { kind?: string }).kind === 'authoring');
  assert.ok(authoring.length >= 1, 'an agent writes a Test Case in one task');
  for (const [id, t] of authoring) {
    const q = (t as { quality?: { id: string; text: string; scale: unknown; anchors: unknown }[] }).quality;
    assert.ok(Array.isArray(q) && q.length >= 2, 'task ' + id + ' declares no quality');
    for (const c of q!) for (const k of ['id', 'text', 'scale', 'anchors'] as const) assert.ok(c[k], 'task ' + id + ' criterion lacks ' + k);
  }
  for (const [id, t] of authoring) {
    const asserts: string[] = d.evals.find((e: { id: unknown }) => String(e.id) === id).assertions;
    const text = asserts.join('\n');
    assert.match(text, /conforming/i, 'task ' + id + ' asserts the Case against a conforming implementation');
    assert.match(text, /defective/i, 'task ' + id + ' asserts the Case against defective implementations');
    assert.match(text, /GREEN/, 'task ' + id + ' expects GREEN for the conforming one');
    assert.match(text, /RED/, 'task ' + id + ' expects RED for the defective ones');
    const fx = join(rh, 'fixtures', id);
    assert.ok(existsSync(join(fx, 'conforming')), 'task ' + id + ' has a conforming implementation');
    assert.ok(readdirSync(fx).some((n) => n.startsWith('defective')), 'task ' + id + ' has a defective implementation');
  }
  assert.equal(d.kaal.licence, manifest.license, 'the definition states the package licence');
  for (const k of ['content', 'tarball']) assert.match(d.kaal.digests[k], /^sha512-[A-Za-z0-9+/]{86}==$/);
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
  for (const f of walk(rh)) assert.ok(!/\.(exe|dll|so|wasm|node)$/.test(f), f);
}

test('GAP2: RH1 is defined, holds no run yet, and RH0 is preserved', () => {
  evalOk();
  assert.deepEqual(readdirSync(join(rh, 'runs')).filter((n) => !n.startsWith('.')), [], 'no run yet');
  assert.ok(existsSync(join(pkg, '20-learnings', 'rehearsals', 'RH0', 'RH0.md')) && existsSync(join(pkg, '20-learnings', 'rehearsals', 'RH0', 'runs')), 'RH0 is preserved');
});
