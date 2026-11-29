// Case engineering/T1819 tests: engineering/C52. Acceptance evidence of the flip, not an enduring rule: RED until the DO, removed by the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
export const id = 'engineering/T1819';
export const tests = ['engineering/C52'];
export const title = 'adoption-ready reports ready: the sixteen flags of checks 1 and 2 stand on, and the flags of CTL23, CTL40 and CTL41 are as they were';
export async function run() {
  const { cli } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/lib/adoption-ready.mjs')).href);
  const lines = [];
  const code = cli({ argv: ['--root', repo], out: (l) => lines.push(l) });
  assert.equal(code, 0, 'adoption-ready is not ready:\n' + lines.join('\n'));
  assert.match(lines.at(-1), /^ready:/);
  const flags = JSON.parse(readFileSync(join(repo, 'engineering/14-operations/controls/flags.json'), 'utf8')).flags;
  const of = (c) => flags.filter((f) => f.control === c);
  for (const c of ['release/CTL37', 'release/CTL38', 'release/CTL39', 'release/CTL42']) {
    assert.deepEqual(of(c).map((f) => f.place).sort(), ['Collecting', 'Hotfixing', 'Promoting', 'Wiring'], `${c} lost a place`);
    assert.ok(of(c).every((f) => f.value === 'on'), `${c} is not on at every place`);
  }
  assert.ok(of('release/CTL23').length === 4 && of('release/CTL23').every((f) => f.value === 'advisory'), 'CTL23 is detective and stays advisory');
  for (const c of ['release/CTL40', 'release/CTL41']) assert.ok(of(c).every((f) => f.value === 'on'), `${c} changed`);
  assert.equal(flags.length, 28, 'a flag entry was added or removed');
}
