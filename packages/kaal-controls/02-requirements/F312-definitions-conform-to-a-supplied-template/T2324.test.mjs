// Case controls/T2324 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2324';
export const tests = ['controls/F312'];
export const title = 'the Template module is a supplier: it imports nothing, reaches no file, process or network, names no platform, consumer, strategy or policy, changes no input and gives the same answer for the same inputs';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|jira|kaal|release|hosting|human|agent|approve|inspect|dispatch|merge|execute|permit(?!ted)|polic/i, 'the module names a platform, a consumer, a strategy or a policy');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const template = { id: 't1', revision: 'v1', actor: 'a1', workflow: ['judge'], roles: [{ role: 'r1', required: true }], configuration: [{ name: 'c', allowed: ['x'] }], additional: false };
  const definition = { id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'c' }], configuration: { c: 'x' } };
  const before = JSON.stringify([template, definition]); const a = judgeDefinitionConformance({ definition, template });
  assert.equal(JSON.stringify([template, definition]), before, 'an input was changed'); assert.deepEqual(judgeDefinitionConformance({ definition, template }), a);
}
