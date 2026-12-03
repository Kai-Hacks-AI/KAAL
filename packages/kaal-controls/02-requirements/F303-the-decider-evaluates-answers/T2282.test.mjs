// Case controls/T2282 tests: controls/F303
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
export const id = 'controls/T2282';
export const tests = ['controls/F303'];
export const title = "checkTree finds a missing start, a dangling to, a cycle, a repeated option, a question without options and an unreadable node, decideStrategy then says tree-malformed, and the decider is a pure library of exactly two exports that imports nothing and names no strategy";
const ok = () => ({ start: 'a', nodes: { a: { question: 'q', options: [{ id: 'x', label: 'X', to: 'o' }] }, o: { outcome: [{ strategy: 'S' }] } } });
export async function run() {
  assert.ok(existsSync(lib), 'scripts/lib/decide.mjs is absent');
  assert.ok(!existsSync(join(skill, 'scripts/lib/decide.mjs.bak')));
  const mod = await import(pathToFileURL(lib).href);
  assert.deepEqual(Object.keys(mod).sort(), ['checkTree', 'decideStrategy'], 'decide.mjs has other exports than its two');
  const { checkTree: c, decideStrategy: d } = mod;
  assert.deepEqual(c(ok()), []);
  const mut = (f) => { const t = ok(); f(t); return t; };
  const cases = [
    ['start-missing', mut((t) => { t.start = 'nope'; })],
    ['dangling:a:x', mut((t) => { t.nodes.a.options[0].to = 'nope'; })],
    ['cycle', mut((t) => { t.nodes.a.options[0].to = 'a'; })],
    ['option-repeated:a:x', mut((t) => { t.nodes.a.options.push({ id: 'x', label: 'again', to: 'o' }); })],
    ['question-without-options:a', mut((t) => { t.nodes.a.options = []; })],
    ['node-unreadable:o', mut((t) => { t.nodes.o = { question: 'q', outcome: [] }; })],
  ];
  for (const [problem, t] of cases) { assert.ok(c(t).includes(problem), `${problem} is not found`); assert.equal(d({ tree: t }).reason, 'tree-malformed'); assert.equal(d({ tree: t }).status, 'unknown'); }
  assert.deepEqual(c(null), ['tree-malformed']);
  const text = readFileSync(lib, 'utf8');
  assert.deepEqual([...text.matchAll(/^\s*import\s[^;]*?from\s+'([^']+)'|import\(\s*'([^']+)'\s*\)/gm)], [], 'decide.mjs imports something');
  assert.doesNotMatch(text, /['"]node:|process\.|require\(|readFile|writeFile|spawn|\bfetch\(|Date\.now|new Date/, 'decide.mjs reads, runs or uses the platform');
  assert.doesNotMatch(text, /Ratchet|Drift|Routing|Assignment|\bART\b|KAAL|GitHub|\.github|packages\//, 'decide.mjs names a strategy or a platform');
  const frozen = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(frozen); Object.freeze(x); } return x; };
  const t = frozen(ok()), a = frozen({ a: 'x' });
  assert.deepEqual(d({ tree: t, answers: a }), d({ tree: t, answers: a }), 'the answer is not repeatable');
}
