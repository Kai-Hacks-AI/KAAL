// Case defect/T1247 tests: defect/I2
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const skillFile = join(root, 'packages/kaal-defect/skills/kaal-defect/SKILL.md');
const skill = () => {
  assert.ok(existsSync(skillFile), 'the Skill packages/kaal-defect/skills/kaal-defect/SKILL.md is absent');
  const refs = join(skillFile, '..', 'references');
  return [skillFile, ...(existsSync(refs) ? readdirSync(refs).sort().map((f) => join(refs, f)) : [])].map((f) => readFileSync(f, 'utf8')).join('\n'); // the Skill is SKILL.md and its references/
};
export const id = 'defect/T1247';
export const tests = ['defect/I2'];

export const title = 'the Skill says that knowing a Defect is not accepting its red, that acceptance is the adopter\'s deliberate record, and that Defect reports evidence only';
export async function run() {
  const t = skill();
  assert.match(t, /A pointer is not acceptance/, 'a pointer from a Case to a Defect is not acceptance');
  assert.match(t, /Knowing a Defect is not accepting its red/, 'knowing is not accepting');
  assert.match(t, /deliberate record that the adopter owns/, 'acceptance is a deliberate record the adopter owns');
  assert.match(t, /never in a package/, 'the accept list lives in the adopter\'s instance, never in a package');
  assert.match(t, /holds no state, evidence or reason/, 'the list holds no state');
  assert.match(t, /fixing a Defect voids its acceptance/, 'fixing a Defect voids its acceptance');
  assert.match(t, /Defect reports evidence only/, 'Defect reports evidence only and the gate judges what main tolerates');
}
