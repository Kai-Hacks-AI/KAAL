// Case controls/T2279 tests: controls/F302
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
export const id = 'controls/T2279';
export const tests = ['controls/F302'];
export const title = "SKILL.md names choose.md as the place to start within its word limit, and choose.md goes from strategy to tactics to operations with why, what, where and how in each, names only strategies whose reference and library exist, tells the agent to run the decider, and states USE (Understand Semantic Evidence) with the three gaps: missing semantics, missing evidence, missing understanding or retrieval";
export async function run() {
  assert.ok(existsSync(choose), 'references/choose.md is absent');
  const md = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  assert.match(md, /references\/choose\.md/, 'SKILL.md does not lead to choose.md');
  assert.ok(md.trim().split(/\s+/).length <= 600, 'SKILL.md is over 600 words');
  const ref = readFileSync(choose, 'utf8');
  const at = ['Strategy', 'Tactics', 'Operations'].map((h) => ref.search(new RegExp(`^## ${h}\\s*$`, 'm')));
  assert.ok(at.every((i) => i >= 0) && at[0] < at[1] && at[1] < at[2], 'choose.md does not go Strategy, Tactics, Operations');
  for (const [i, h] of ['Strategy', 'Tactics', 'Operations'].entries()) {
    const part = ref.slice(at[i], at[i + 1] > 0 ? at[i + 1] : undefined);
    const w = ['Why', 'What', 'Where', 'How'].map((x) => part.search(new RegExp(`\\*\\*${x}\\.\\*\\*`)));
    assert.ok(w.every((j) => j >= 0) && w.every((j, k) => k === 0 || j > w[k - 1]), `${h} does not hold Why, What, Where, How in order`);
  }
  assert.match(ref, /scripts\/decide\.mjs/, 'choose.md does not tell the agent to run the decider');
  assert.match(ref, /You understand the situation; the library evaluates your answers/, 'choose.md does not say who understands and who evaluates');
  const use = (ref.split(/^## USE\s*$/m)[1] ?? '').split(/^## /m)[0];
  assert.notEqual(use, '', 'choose.md has no section "USE"');
  assert.match(use, /Understand Semantic Evidence/, 'USE is not spelled');
  assert.match(use, /missing semantics/i, 'it does not name missing semantics');
  assert.match(use, /missing evidence[\s\S]*UNKNOWN/i, 'it does not say that missing evidence is UNKNOWN');
  assert.match(use, /missing understanding or retrieval/i, 'it does not name missing understanding or retrieval');
  const tree = JSON.parse(readFileSync(treeFile, 'utf8'));
  for (const n of Object.values(tree.nodes)) for (const s of n.outcome ?? []) {
    assert.ok(existsSync(join(skill, s.reference)), `${s.strategy}: reference ${s.reference} is absent`);
    assert.ok(existsSync(join(skill, s.library)), `${s.strategy}: library ${s.library} is absent`);
    assert.ok(ref.includes(s.strategy), `choose.md does not name ${s.strategy}`);
  }
}
