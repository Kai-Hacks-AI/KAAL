// Case controls/T1951 tests: controls/F257
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseTree, problems, read, refs } from '../F255-the-skill-teaches-strategy-selection/tree.mjs';
export const id = 'controls/T1951';
export const tests = ['controls/F257'];
export const title = 'the diagram of strategy-selection.md starts at What do you want to control, leads subjects to strategies and strategies to types, never a type on, holds the seed subjects and the three outlets, and its scenarios follow the diagram';
const SEED = ['How much is wrong, and must it not grow', 'Does what is live match the record', 'What path did a change take', 'Who did the step', 'What behaviour is required'];
const OUTLETS = [['How sure are you that the control is right', /lifecycle/i], ['Does the thing work', /a Case, not a control/i], ['How is the work done', /a work method, not a control/i]];
export async function run() {
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  const text = read(join(refs, 'strategy-selection.md'));
  assert.deepEqual(problems(text), []);
  const { labels, edges } = parseTree(text);
  const all = [...labels.values()];
  SEED.forEach((s) => assert.ok(all.includes(s), `the seed subject "${s}" is absent`));
  for (const [subject, leaf] of OUTLETS) {
    const id = [...labels].find(([, l]) => l === subject)?.[0];
    assert.ok(id, `the subject "${subject}" is absent`);
    const to = edges.filter((e) => e.from === id).map((e) => labels.get(e.to) ?? '');
    assert.ok(to.some((l) => leaf.test(l)), `"${subject}" does not lead to ${leaf}`);
    for (const e of edges.filter((x) => x.from === id)) assert.ok(!edges.some((x) => x.from === e.to), `the outlet ${e.to} leads on`);
  }
}
