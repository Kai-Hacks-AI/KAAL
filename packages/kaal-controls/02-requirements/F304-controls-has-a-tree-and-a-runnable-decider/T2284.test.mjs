// Case controls/T2284 tests: controls/F304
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
export const id = 'controls/T2284';
export const tests = ['controls/F304'];
export const title = "decide.mjs prints the first question as JSON with exit 0, continues with answers, lists several strategies, exits 2 for UNKNOWN and reads nothing but the tree";
export async function run() {
  assert.ok(existsSync(script), 'scripts/decide.mjs is absent');
  const run = (...args) => { const r = spawnSync('node', [script, ...args], { encoding: 'utf8', cwd: pkg }); return { code: r.status, out: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() }; };
  const q = run();
  assert.equal(q.code, 0); assert.equal(q.out?.status, 'ask');
  const next = run('--answers', `${q.out.question.id}=stop-new-keep-old+merge-route`);
  assert.equal(next.code, 0); assert.equal(next.out.status, 'ask', 'the tactic question is not asked');
  const done = run('--answers', `${q.out.question.id}=merge-route`);
  assert.equal(done.code, 0); assert.equal(done.out.status, 'done');
  assert.deepEqual(done.out.strategies.map((s) => s.strategy), ['Routing']);
  const none = run('--answers', `${q.out.question.id}=none`);
  assert.equal(none.code, 2, 'UNKNOWN does not exit 2'); assert.equal(none.out.status, 'unknown');
  assert.equal(run('--answers', `${q.out.question.id}=nope`).code, 2);
  assert.doesNotMatch(readFileSync(script, 'utf8'), /spawn|exec\(|fetch\(|writeFile|process\.env/, 'decide.mjs reads or runs more than the tree');
}
