// Case controls/T2280 tests: controls/F303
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
export const id = 'controls/T2280';
export const tests = ['controls/F303'];
export const title = "decideStrategy asks one question at a time with selectable options, each answer chooses the next question, and a question without an answer is asked before any later one";
const tree = { start: 'a', nodes: {
  a: { question: 'first', options: [{ id: 'x', label: 'X', to: 'b' }, { id: 'y', label: 'Y', to: 'o1' }] },
  b: { question: 'second', options: [{ id: 'p', label: 'P', to: 'o2' }, { id: 'q', label: 'Q', to: 'o1' }] },
  o1: { outcome: [{ strategy: 'One' }] }, o2: { outcome: [{ strategy: 'Two', tactic: 't' }] } } };
export async function run() {
  assert.ok(existsSync(lib), 'scripts/lib/decide.mjs is absent');
  const { decideStrategy: d } = await import(pathToFileURL(lib).href);
  const first = d({ tree });
  assert.equal(first.status, 'ask');
  assert.deepEqual(first.question, { id: 'a', text: 'first', multiple: false, options: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }] });
  const second = d({ tree, answers: { a: 'x' } });
  assert.equal(second.status, 'ask');
  assert.equal(second.question.id, 'b', 'the answer did not choose the next question');
  assert.equal(d({ tree, answers: { a: 'x', b: 'p' } }).status, 'done');
  assert.deepEqual(d({ tree, answers: { a: 'x', b: 'p' } }).strategies, [{ strategy: 'Two', tactic: 't' }]);
  assert.deepEqual(d({ tree, answers: { a: 'y' } }).strategies, [{ strategy: 'One' }], 'a different answer did not lead elsewhere');
  assert.equal(d({ tree, answers: { b: 'p' } }).question.id, 'a', 'a later answer skipped the first question');
  assert.deepEqual(d({ tree, answers: { a: 'y', z: 'ignored' } }).strategies.length, 1, 'an answer to a question never reached changed the result');
}
