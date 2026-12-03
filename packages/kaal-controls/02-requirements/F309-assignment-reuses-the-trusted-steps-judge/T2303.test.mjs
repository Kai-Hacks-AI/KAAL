// Case controls/T2303 tests: controls/F309
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
export const id = 'controls/T2303';
export const tests = ['controls/F309'];
export const title = "no second judge decides who did a step: judgeTrustedSteps is the only export of trusted-steps.mjs and no assignment script or library exists (a guard that holds today)";
export async function run() {
  const mod = await import(pathToFileURL(join(skill, 'scripts/trusted-steps.mjs')).href);
  assert.deepEqual(Object.keys(mod), ['judgeTrustedSteps'], 'trusted-steps.mjs has other exports than its judge');
  for (const dir of [join(skill, 'scripts'), join(skill, 'scripts/lib')]) assert.deepEqual(readdirSync(dir).filter((f) => /assign/i.test(f)), [], `${dir} holds a second Assignment judge`);
}
