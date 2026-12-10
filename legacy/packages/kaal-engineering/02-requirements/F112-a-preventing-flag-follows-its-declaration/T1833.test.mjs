// Case engineering/T1833 tests: engineering/F112
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/controls/flags.json');
const scripts = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts');
export const id = 'engineering/T1833';
export const tests = ['engineering/F112'];
export const title = 'every flag entry that is effectively PREVENTING names a control whose record, found by its exact id, declares preventive at that place; an ADVISORY or STOPPED entry needs none; a preventing entry with another mode, no place or no record is refused naming the control and place';
// An enduring Case: it follows the library's own flagState and the records' own stations line, never a list of its own, so any later flip that is declared passes and one that is ahead of its declaration does not.
const records = () => {
  const out = new Map();
  const base = join(repo, 'engineering');
  for (const d of readdirSync(base)) {
    const c = join(base, d, '04-controls');
    if (!existsSync(c)) continue;
    for (const r of readdirSync(c)) {
      const f = join(c, r, `${r.split('-')[0]}.md`);
      if (!existsSync(f)) continue;
      const text = readFileSync(f, 'utf8');
      const id = /^id:\s*(\S+)\s*$/m.exec(text);
      if (!id) continue;
      const st = /^stations:\s*\[(.*)\]\s*$/m.exec(text);
      out.set(id[1], st ? st[1].split(',').map((s) => s.trim()).filter(Boolean) : []);
    }
  }
  return out;
};
export function problemsOf(entries, declared, flagState) {
  const problems = [];
  for (const e of entries) {
    if (flagState(e.value) !== 'PREVENTING') continue;
    if (!declared.has(e.control)) problems.push(`${e.control}@${e.place}: no record with that id`);
    else if (!declared.get(e.control).includes(`${e.place}:preventive`)) problems.push(`${e.control}@${e.place}: the record does not declare preventive there`);
  }
  return problems;
}
export async function run() {
  assert.ok(existsSync(FILE), 'engineering/14-operations/controls/flags.json is absent');
  const { parseFlags } = await import(pathToFileURL(join(scripts, 'flags.mjs')).href);
  const { flagState } = await import(pathToFileURL(join(scripts, 'stamp.mjs')).href);
  assert.deepEqual(problemsOf(parseFlags(readFileSync(FILE, 'utf8')), records(), flagState), [], 'no preventing flag is ahead of its declaration');
  // The judge itself, over made-up facts.
  const declared = new Map([['release/CTL1', ['Promoting:preventive', 'Wiring:detective']]]);
  const e = (control, place, value) => ({ control, place, name: 'KAAL_X_Y', value });
  assert.deepEqual(problemsOf([e('release/CTL1', 'Promoting', 'on')], declared, flagState), [], 'on where declared preventive passes');
  assert.deepEqual(problemsOf([e('release/CTL1', 'Promoting', 'preventing')], declared, flagState), [], 'preventing is the same effective state');
  assert.deepEqual(problemsOf([e('release/CTL1', 'Promoting', 'advisory'), e('release/CTL1', 'Wiring', 'stopped'), e('release/CTL1', 'Collecting', 'off')], declared, flagState), [], 'advisory and stopped need no declaration');
  assert.equal(problemsOf([e('release/CTL1', 'Wiring', 'on')], declared, flagState).length, 1, 'another mode at that place is refused');
  assert.equal(problemsOf([e('release/CTL1', 'Collecting', 'on')], declared, flagState).length, 1, 'no declaration at that place is refused');
  assert.equal(problemsOf([e('core/CTL1', 'Promoting', 'on')], declared, flagState).length, 1, 'the same number of another capability is refused');
}
