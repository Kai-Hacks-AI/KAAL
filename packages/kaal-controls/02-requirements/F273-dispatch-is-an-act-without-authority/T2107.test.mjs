// Case controls/T2107 tests: controls/F273
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2107';
export const tests = ['controls/F273'];
export const title = 'the dispatch decision performs nothing: it imports nothing, touches no file, process or network, answers only dispatch or no-act, and names no approving, merging or executing';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs');
  assert.ok(existsSync(file), 'dispatch.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /\b(approve|merge|execute|auto-merge)\b/i, 'the module speaks of authorizing or executing');
  const { decideDispatch } = await import(pathToFileURL(file).href);
  const w = { id: 'w', revision: 'r' };
  const yes = decideDispatch({ work: w, required: ['A'], judgements: [{ control: 'A', work: 'w', revision: 'r', verdict: 'PASS' }], dispatched: [] });
  const no = decideDispatch({ work: w, required: ['A'], judgements: [], dispatched: [] });
  for (const r of [yes, no]) assert.deepEqual(Object.keys(r).sort(), ['act', 'cause', 'controls', 'revision', 'work']);
  assert.deepEqual([yes.act, no.act], ['dispatch', 'no-act']);
}
