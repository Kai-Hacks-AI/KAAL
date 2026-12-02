// Case controls/T2130 tests: controls/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2130';
export const tests = ['controls/F281'];
export const title = 'the approval decision performs nothing: it imports only the shared Job functions, touches no file, process or network, answers only approve or no-act with the Job Run and the cause, and names no dispatching, merging or executing';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const src = readFileSync(file, 'utf8');
  const imports = src.match(/^\s*import\s.*$/gm) ?? [];
  assert.ok(imports.every((l) => /from\s+'\.\/job\.mjs'/.test(l)), 'the module imports something other than the shared Job functions');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\s*\(/, 'the module loads something dynamically');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /\b(inspect|dispatch|merge|execute|auto-merge|consent)\b/i, 'the module speaks of dispatching or executing');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const j = { id: 'r', definition: { id: 'd', revision: 'v' }, work: { id: 'w', revision: 'r' }, parameters: '' };
  const yes = decideApprove({ run: j, authorization: { run: j, verdict: 'PASS' } });
  const no = decideApprove({ run: j });
  for (const r of [yes, no]) assert.deepEqual(Object.keys(r).sort(), ['act', 'cause', 'run']);
  assert.deepEqual([yes.act, no.act], ['approve', 'no-act']);
}
