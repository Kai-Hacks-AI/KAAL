// Case controls/T1944 tests: controls/F255
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { NOT_PORTABLE, read, refs, section, skill } from './tree.mjs';
export const id = 'controls/T1944';
export const tests = ['controls/F255'];
export const title = 'SKILL.md has a short section Choosing a strategy of five numbered steps (outcome, type, behaviour, strategies, reference) that says a type does not fix a strategy and more than one strategy may apply, and links the tree';
export async function run() {
  const text = read(join(skill, 'SKILL.md'));
  assert.equal(text.split(/^## Choosing a strategy$/m).length, 2, 'SKILL.md has no single section "## Choosing a strategy"');
  const sec = section(text, 'Choosing a strategy');
  const lines = sec.split('\n').filter((l) => l.trim());
  assert.ok(lines.length <= 20, `the section has ${lines.length} lines, more than 20`);
  const steps = lines.filter((l) => /^\d+\. /.test(l));
  assert.deepEqual(steps.map((l) => l.match(/^\d+/)[0]), ['1', '2', '3', '4', '5'], 'the steps are not numbered 1 to 5');
  const words = [/outcome/i, /\btype\b/i, /behaviou?r/i, /strateg/i, /reference/i];
  words.forEach((w, i) => assert.match(steps[i], w, `step ${i + 1} does not speak of ${w}`));
  assert.match(sec, /a type does not fix a strategy/i, 'the section does not say a type does not fix a strategy');
  assert.match(sec, /more than one strategy/i, 'the section does not say more than one strategy may apply');
  assert.ok(sec.includes('references/strategy-selection.md'), 'the section does not link the tree');
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  assert.doesNotMatch(sec, NOT_PORTABLE, 'the section depends on a particular control, record or repository path');
}
