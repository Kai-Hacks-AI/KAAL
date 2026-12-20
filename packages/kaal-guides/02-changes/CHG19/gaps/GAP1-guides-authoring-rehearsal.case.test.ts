/*---
id: TC75
guid: 05d8d931-3f0d-4de5-b4b2-fdc194ae337f
verifies: [cb1aadcc-d32f-4569-9b22-64af75e08f52]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';

const rehearsal = new URL('../../../20-learnings/rehearsals/RH2', import.meta.url).pathname;
const definition = () => JSON.parse(readFileSync(`${rehearsal}/evals.json`, 'utf8'));

test('GAP1: the package keeps a second rehearsal, RH2, whose definition passes the definition gate', () => {
  assert.ok(existsSync(`${rehearsal}/evals.json`), 'RH2 has an evals.json');
  const r = run(['verify', 'eval', rehearsal, '--definition']);
  const result = lastResult(r.stdout);
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
});

test('GAP1: RH2 tests authoring: every task is an authoring task with predeclared quality criteria, and every cell is repeated', () => {
  const d = definition();
  assert.ok(d.evals.length >= 3, 'at least three tasks');
  assert.ok(d.kaal.repeats >= 3, 'each cell is run at least three times');
  for (const item of d.evals) {
    const task = d.kaal.tasks[item.id];
    assert.equal(task.kind, 'authoring', `task ${item.id}`);
    const ids = (task.quality ?? []).map((c: { id: string }) => c.id);
    for (const needed of ['correctness', 'usability', 'fitness']) assert.ok(ids.includes(needed), `task ${item.id} judges ${needed}`);
  }
});

test('GAP1: RH2 climbs the four arms and pins no evaluator or model', () => {
  const d = definition();
  assert.deepEqual(d.kaal.arms.map((a: { id: string }) => a.id), ['bare', 'agents', 'skill', 'script']);
  assert.ok(!/antigravity|claude|gemini|gpt/i.test(JSON.stringify(d)), 'no evaluator or model is named');
});

test('GAP1: the Evaluator chapter of RH2 says the evaluator never re-pins and stops and reports on a digest mismatch', () => {
  const marker = readFileSync(`${rehearsal}/RH2.md`, 'utf8');
  const chapter = marker.split(/^## Evaluator\s*$/m)[1] ?? '';
  assert.ok(chapter.trim() !== '', 'RH2.md has an Evaluator chapter');
  assert.match(chapter, /never re-?pin/i, 'the evaluator never re-pins');
  assert.match(chapter, /stop/i, 'on a mismatch the evaluator stops');
  assert.match(chapter, /report/i, 'and reports to the capability');
});
