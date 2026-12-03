// Case controls/T2294 tests: controls/F305
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2294';
export const tests = ['controls/F305'];
export const title = 'the ledger module is a supplier: it imports only ./job.mjs, reaches no file, process or network, and names no platform, consumer, performer, strategy or policy, and it records and enforces nothing';
export function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/ledger.mjs');
  assert.ok(existsSync(file), 'ledger.mjs is absent');
  const src = readFileSync(file, 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ['./job.mjs'], 'it imports something besides ./job.mjs');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\s*\(/, 'a dynamic import');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|jira|kaal|release|hosting|human|agent|approve|inspect|dispatch|merge|execute|permit|target|polic/i, 'the module names a platform, a consumer, a performer, a strategy or a policy');
  assert.doesNotMatch(src, /\b(write|append|record|store|save|enforce)[A-Za-z]*\s*\(/, 'the module records or enforces');
}
