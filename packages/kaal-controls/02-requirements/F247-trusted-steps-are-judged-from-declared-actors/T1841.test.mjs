// Case controls/T1841 tests: controls/F247
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/trusted-steps.mjs');
export const id = 'controls/T1841';
export const tests = ['controls/F247'];
export const title = 'judgeTrustedSteps is pure and deterministic: it imports nothing, names no setup, leaves its arguments unchanged, runs on frozen arguments, and gives the same answer whatever the order of the steps, of the declaration and of the keys';
const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/trusted-steps.mjs is absent');
  const src = readFileSync(FILE, 'utf8');
  assert.doesNotMatch(src, /^\s*(import|export\s.*from)\b/m, 'trusted-steps.mjs imports a module');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\b|\bprocess\b|\bfetch\b|\bDate\b|Math\.random/, 'trusted-steps.mjs reads the environment, the clock or a service');
  assert.doesNotMatch(src, /KAAL|GitHub|github|workflow|ruleset|Release|WIRE|Promot|\bApp\b/, 'trusted-steps.mjs names a setup');
  const { judgeTrustedSteps } = await import(pathToFileURL(FILE).href);
  const steps = [{ id: 's2', strategy: 'drift', action: 'correct', actor: 'x' }, { id: 's1', strategy: 'ratchet', action: 'tighten', actor: 'a' }, { id: 's3', strategy: 'census', action: 'gather', actor: 'a' }];
  const trust = [{ strategy: 'ratchet', action: 'tighten', actor: 'a' }, { strategy: 'drift', action: 'correct', actor: 'b' }];
  const args = { complete: true, steps, trust };
  const before = JSON.stringify(args);
  const first = judgeTrustedSteps(args);
  assert.equal(first.verdict, 'FAIL');
  assert.equal(JSON.stringify(args), before, 'the arguments were changed');
  assert.deepEqual(judgeTrustedSteps(deepFreeze(structuredClone(args))), first, 'frozen arguments gave another answer');
  assert.deepEqual(judgeTrustedSteps({ trust: [...trust].reverse(), steps: [...steps].reverse(), complete: true }), first, 'the order of the steps, the declaration or the keys changed the answer');
}
