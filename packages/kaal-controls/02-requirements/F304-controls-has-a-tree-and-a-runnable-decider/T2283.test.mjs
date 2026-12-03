// Case controls/T2283 tests: controls/F304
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
export const id = 'controls/T2283';
export const tests = ['controls/F304'];
export const title = "strategies.json is a tree that checks, asks one multiple intent question first and a tactic question after it, names Ratchet, Drift and Routing with the reference and library they have, ends UNKNOWN on none of these, and no answer leads to a strategy that is not on the branch";
export async function run() {
  assert.ok(existsSync(treeFile), 'references/strategies.json is absent');
  assert.ok(existsSync(lib), 'scripts/lib/decide.mjs is absent');
  const { checkTree, decideStrategy: d } = await import(pathToFileURL(lib).href);
  const tree = JSON.parse(readFileSync(treeFile, 'utf8'));
  assert.deepEqual(checkTree(tree), [], 'the tree does not check');
  const first = d({ tree });
  assert.equal(first.status, 'ask');
  assert.equal(first.question.multiple, true, 'the first question does not take several answers');
  const every = first.question.options.map((o) => o.id);
  assert.ok(every.includes('none'), 'there is no explicit none of these');
  const none = d({ tree, answers: { [first.question.id]: ['none'] } });
  assert.equal(none.status, 'unknown'); assert.deepEqual(none.strategies, []);
  const tactic = d({ tree, answers: { [first.question.id]: ['stop-new-keep-old'] } });
  assert.equal(tactic.status, 'ask'); assert.notEqual(tactic.question.id, first.question.id, 'a strategy with a choice does not ask for the tactic');
  const names = new Set();
  const reach = (answers) => { const r = d({ tree, answers }); if (r.status === 'ask') { for (const o of r.question.options) reach({ ...answers, [r.question.id]: r.question.multiple ? [o.id] : o.id }); } else for (const s of r.strategies) { names.add(s.strategy); assert.ok(existsSync(join(skill, s.reference)), `${s.strategy}: reference absent`); assert.ok(existsSync(join(skill, s.library)), `${s.strategy}: library absent`); } };
  reach({});
  assert.deepEqual([...names].sort(), ['Drift', 'Ratchet', 'Routing'], 'the tree does not reach exactly the strategies that exist');
  const all = d({ tree, answers: { [first.question.id]: ['stop-new-keep-old', 'live-vs-declared', 'merge-route'] } });
  assert.equal(all.status, 'ask', 'the tactic questions of two strategies are not both asked');
}
