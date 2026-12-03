// Case controls/T2281 tests: controls/F303
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = join(skill, 'scripts/lib/decide.mjs');
const script = join(skill, 'scripts/decide.mjs');
const choose = join(skill, 'references/choose.md');
const treeFile = join(skill, 'references/strategies.json');
export const id = 'controls/T2281';
export const tests = ['controls/F303'];
export const title = "a multiple question continues every chosen option and the result is the union in a stable order, and UNKNOWN is explicit and names the question: an option not offered, an empty or repeated choice, a node that says unknown, with the strategies found still listed, and nothing is chosen by default";
const tree = { start: 'a', nodes: {
  a: { question: 'which', multiple: true, options: [{ id: 'x', label: 'X', to: 'o1' }, { id: 'y', label: 'Y', to: 'o2' }, { id: 'z', label: 'Z', to: 'u' }] },
  o1: { outcome: [{ strategy: 'Zed' }] }, o2: { outcome: [{ strategy: 'Alpha' }] }, u: { unknown: 'nothing-fits' } } };
export async function run() {
  assert.ok(existsSync(lib), 'scripts/lib/decide.mjs is absent');
  const { decideStrategy: d } = await import(pathToFileURL(lib).href);
  const both = d({ tree, answers: { a: ['x', 'y'] } });
  assert.equal(both.status, 'done');
  assert.deepEqual(both.strategies.map((s) => s.strategy), ['Alpha', 'Zed'], 'the union is not in a stable order');
  assert.deepEqual(d({ tree, answers: { a: ['y', 'x'] } }), both, 'the order of the answers changed the result');
  assert.equal(d({ tree }).status, 'ask');
  assert.equal(d({ tree }).question.multiple, true);
  const partial = d({ tree, answers: { a: ['x', 'z'] } });
  assert.equal(partial.status, 'unknown', 'a branch that is unknown does not make the result unknown');
  assert.deepEqual(partial.unknowns, [{ node: 'u', reason: 'nothing-fits' }]);
  assert.deepEqual(partial.strategies.map((s) => s.strategy), ['Zed'], 'the strategies found are not listed');
  for (const bad of [[], ['x', 'x'], ['nope'], 'x', 7, null]) {
    const r = d({ tree, answers: { a: bad } });
    assert.equal(r.status, 'unknown', `${JSON.stringify(bad)} is not unknown`);
    assert.deepEqual(r.unknowns, [{ node: 'a', reason: 'answer-not-offered' }]);
    assert.deepEqual(r.strategies, [], 'a strategy was chosen from a bad answer');
  }
  assert.equal(d({ tree, answers: 'x' }).reason, 'answers-unreadable');
  assert.equal(d().status, 'unknown');
  assert.equal(d({ tree: { start: 'a', nodes: { a: { question: 'q', options: [{ id: 'x', label: 'X', to: 'o' }] }, o: { outcome: [{ strategy: 'S' }] } } }, answers: { a: 'nope' } }).status, 'unknown', 'an option that is not offered is accepted');
}
