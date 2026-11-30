// Case controls/T1950 tests: controls/F257
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { NOT_PORTABLE, read, section, skill } from '../F255-the-skill-teaches-strategy-selection/tree.mjs';
export const id = 'controls/T1950';
export const tests = ['controls/F257'];
export const title = 'the five steps of Choosing a strategy start at what is controlled, name the type in the last step only, and keep no type or response word before it';
const NO_EARLY = /\b(directive|preventive|detective|corrective|prevent|prevents|detect|detects|correct|corrects|type|types)\b/i;
export async function run() {
  const sec = section(read(join(skill, 'SKILL.md')), 'Choosing a strategy');
  assert.ok(sec, 'SKILL.md has no section "## Choosing a strategy"');
  const steps = sec.split('\n').filter((l) => /^\d+\. /.test(l));
  assert.equal(steps.length, 5, 'the section has not five numbered steps');
  const words = [/what you want to control/i, /find (it|the subject) in the tree/i, /every strategy that fits/i, /read the reference/i, /\btype\b/i];
  words.forEach((w, i) => assert.match(steps[i], w, `step ${i + 1} does not speak of ${w}`));
  steps.slice(0, 4).forEach((s, i) => assert.doesNotMatch(s, NO_EARLY, `step ${i + 1} names a type or a response`));
  assert.match(steps[4], /write the control/i, 'the last step does not write the control');
  assert.doesNotMatch(sec, NOT_PORTABLE, 'the section depends on a particular control, record or repository path');
}
