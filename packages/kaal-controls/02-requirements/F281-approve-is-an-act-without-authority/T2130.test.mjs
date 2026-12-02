// Case controls/T2130 tests: controls/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2130';
export const tests = ['controls/F281'];
export const title = 'the approval decision performs nothing: it imports nothing, touches no file, process or network, answers only approve or no-act with the Work and the cause, and names no dispatching, merging or executing';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /\b(dispatch|merge|execute|auto-merge)\b/i, 'the module speaks of dispatching or executing');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const w = { id: 'w', revision: 'r' };
  const yes = decideApprove({ work: w, authorization: { work: w, verdict: 'PASS' }, approved: [] });
  const no = decideApprove({ work: w, approved: [] });
  for (const r of [yes, no]) assert.deepEqual(Object.keys(r).sort(), ['act', 'cause', 'work']);
  assert.deepEqual([yes.act, no.act], ['approve', 'no-act']);
}
