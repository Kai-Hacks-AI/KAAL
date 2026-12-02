// Case controls/T2244 tests: controls/F300
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2244';
export const tests = ['controls/F300'];
export const title = "the ART judges are pure: frozen input is accepted, no argument is changed, the order of ids and of observed Cases changes nothing, and missing evidence is never a pass";
export async function run() {
  assert.ok(existsSync(art), 'scripts/lib/art.mjs is absent');
  const { judgeAcceptStep: a, judgeTerminated: t } = await import(pathToFileURL(art).href);
  const deep = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(deep); Object.freeze(x); } return x; };
  const arg1 = deep({ baseline: ['b', 'a', 'c'], previous: ['c'], authorized: true });
  assert.deepEqual(a(arg1), a({ baseline: ['c', 'a', 'b'], previous: ['c'], authorized: true }), 'the order of the ids changes the Accept answer');
  assert.deepEqual(a(arg1).added, ['a', 'b']);
  const arg2 = deep({ complete: true, observed: [{ id: 'z', state: 'RED' }, { id: 'y', state: 'GREEN' }, { id: 'x', state: 'RED' }] });
  assert.deepEqual(t(arg2), t({ complete: true, observed: [...arg2.observed].reverse() }), 'the order of the observed Cases changes the Terminate answer');
  assert.deepEqual(t(arg2).outstanding, ['x', 'z']);
  assert.deepEqual(a(arg1), a(arg1), 'the Accept answer is not repeatable');
  for (const r of [a({}), a({ baseline: [], previous: [] , authorized: undefined, extra: 1 }), t({}), t({ complete: true })]) if (r.verdict === 'PASS') assert.ok(r.blocked === false, 'a pass is blocked');
  assert.notEqual(a({ baseline: ['a'], previous: ['b'], authorized: undefined }).verdict, 'PASS', 'a growth without the fact passes');
  assert.notEqual(t({ complete: true }).verdict, 'PASS', 'a run that observed nothing passes');
  assert.notEqual(t({ observed: [{ id: 'a', state: 'GREEN' }] }).verdict, 'PASS', 'a run that is not stated complete passes');
}
