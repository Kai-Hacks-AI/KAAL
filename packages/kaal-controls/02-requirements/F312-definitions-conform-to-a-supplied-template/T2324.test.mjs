// Case controls/T2324 tests: controls/F312
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2324';
export const tests = ['controls/F312'];
export const title = 'the Template module is independent: it imports nothing, reaches no file, process or network and names no platform (KAAL terminology is permitted), its judgement is the same whatever Actor, strategy or consumer a Template names, it changes no input and gives the same answer for the same inputs';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/template.mjs');
  assert.ok(existsSync(file), 'template.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|slack|teams|jira/i, 'the module names a platform');
  const { judgeDefinitionConformance } = await import(pathToFileURL(file).href);
  const make = (actor) => ({ template: { id: 't1', revision: 'v1', actor, workflow: ['judge'], roles: [{ role: 'r1', required: true, achieves: 'x-is-checked', type: 'detective' }], configuration: [{ name: 'c', allowed: ['x'] }], additional: false }, definition: { id: 'd1', revision: 'v1', template: { id: 't1', revision: 'v1' }, controls: [{ role: 'r1', control: 'CTL9' }], configuration: { c: 'x' } }, declarations: [{ id: 'CTL9', type: 'detective', description: 'It reveals that x-is-checked.', valid: true }] });
  const actors = ['approve', 'inspect', 'dispatch', 'publish', 'some-other-actor'];
  const same = (alter) => new Set(actors.map((a) => { const m = make(a); alter(m); return JSON.stringify(judgeDefinitionConformance(m)); })).size === 1;
  assert.ok(same(() => {}), 'the judgement of a conforming Definition depends on the Actor named');
  assert.ok(same((m) => { m.definition.configuration.c = 'z'; }), 'the judgement of a failing Definition depends on the Actor named');
  assert.ok(same((m) => { m.declarations = []; }), 'the judgement without suitability evidence depends on the Actor named');
  const input = make('a1'); const before = JSON.stringify(input); const a = judgeDefinitionConformance(input);
  assert.equal(JSON.stringify(input), before, 'an input was changed'); assert.deepEqual(judgeDefinitionConformance(input), a);
}
