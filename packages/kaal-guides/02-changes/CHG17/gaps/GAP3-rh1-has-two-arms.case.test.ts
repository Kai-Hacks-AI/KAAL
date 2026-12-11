/*---
id: TC67
guid: dcf3e5d4-0d73-4730-85ce-bd01beeab782
verifies: [4e2f47b2-2cfc-47a9-a45b-0e6679170e2d]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const rehearsal = new URL('../../../20-learnings/rehearsals/RH1', import.meta.url).pathname;

test('GAP3: RH1 defines Bare, Agents, Skill and Script, in that order, each saying what it gives', () => {
  const arms = JSON.parse(readFileSync(`${rehearsal}/evals.json`, 'utf8')).kaal.arms as { id: string; couldShow?: string; gives?: string }[];
  assert.deepEqual(arms.map((a) => a.id), ['bare', 'agents', 'skill', 'script']);
  for (const a of arms) {
    assert.ok(a.couldShow && a.gives, `arm ${a.id} says what it could show and what it gives`);
  }
});

test('GAP3: RH1 lists the commands its package ships, kaal.binaries, for the definition check', () => {
  const kaal = JSON.parse(readFileSync(`${rehearsal}/evals.json`, 'utf8')).kaal;
  assert.ok(Array.isArray(kaal.binaries) && kaal.binaries.includes('kaal-guides'), 'kaal.binaries names kaal-guides');
});

test('GAP3: every task states an outcome: no prompt or assertion requires that a kaal-guides command was run', () => {
  const tasks = JSON.parse(readFileSync(`${rehearsal}/evals.json`, 'utf8')).evals as { prompt: string; assertions: string[] }[];
  for (const [index, task] of tasks.entries()) {
    for (const text of [task.prompt, ...task.assertions]) assert.doesNotMatch(text, /kaal-guides|npm exec/, `task ${index + 1} names a command: ${text}`);
  }
});
