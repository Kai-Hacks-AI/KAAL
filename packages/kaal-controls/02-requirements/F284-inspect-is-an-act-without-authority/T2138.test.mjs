// Case controls/T2138 tests: controls/F284
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2138';
export const tests = ['controls/F284'];
export const title = 'the inspection decision performs nothing: it imports only the shared Job functions, touches no file, process or network, answers only inspect or no-act with the Job Run and the cause, and names no dispatching, merging or executing';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const src = readFileSync(file, 'utf8');
  const imports = src.match(/^\s*import\s.*$/gm) ?? [];
  assert.ok(imports.every((l) => /from\s+'\.\/job\.mjs'/.test(l)), 'the module imports something other than the shared Job functions');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\s*\(/, 'the module loads something dynamically');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /\b(approve|dispatch|merge|execute|auto-merge|consent)\b/i, 'the module speaks of dispatching or executing');
  const { decideInspect } = await import(pathToFileURL(file).href);
  const j = { id: 'r', definition: { id: 'd', revision: 'v' }, work: { id: 'w', revision: 'r' }, parameters: '' };
  const yes = decideInspect({ run: j, authorization: { run: j, verdict: 'PASS' } });
  const no = decideInspect({ run: j });
  for (const r of [yes, no]) assert.deepEqual(Object.keys(r).sort(), ['act', 'cause', 'run']);
  assert.deepEqual([yes.act, no.act], ['inspect', 'no-act']);
}
