// Case controls/T1952 tests: controls/F257
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { problems, read, refs } from '../F255-the-skill-teaches-strategy-selection/tree.mjs';
export const id = 'controls/T1952';
export const tests = ['controls/F257'];
export const title = 'a subject is added by one edge from start, one edge to a strategy, a directive or an outlet, and one scenario row, and the diagram stays sound; a subject that breaks that shape is found';
export async function run() {
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  const text = read(join(refs, 'strategy-selection.md'));
  assert.deepEqual(problems(text), [], 'the diagram is not sound as it is');
  const add = (t, { edges, row }) => {
    let o = t.replace(/(\n  ratchet --> )/, `\n${edges.join('\n')}$1`);
    if (row) o = o.replace(/\n*$/, `\n${row}\n`);
    return o;
  };
  const row = (subject, type, strategies) => `| ${subject} | A new situation | ${type} | ${strategies} |`;
  // extensions that keep the diagram sound, including a second strategy and an outlet
  const good = [
    { edges: ['  start --> sx[Is the setting what was declared]', '  sx --> drift'], row: row('Is the setting what was declared', 'detective', 'drift') },
    { edges: ['  start --> sx[Who may change the list]', '  sx --> ratchet', '  sx --> trustedsteps'], row: row('Who may change the list', 'preventive', 'ratchet, trusted steps') },
    { edges: ['  start --> sx[Is anyone reading the result]', '  sx --> outcase'], row: row('Is anyone reading the result', 'none', 'none') },
  ];
  for (const g of good) {
    assert.deepEqual(problems(add(text, g)), [], `a sound extension is refused: ${g.edges[0]}`);
  }
  // extensions that break the shape are found
  const bad = [
    ['a subject with no scenario', { edges: ['  start --> sx[Is the setting what was declared]', '  sx --> drift'] }],
    ['a subject that leads nowhere', { edges: ['  start --> sx[Is the setting what was declared]'], row: row('Is the setting what was declared', 'detective', 'drift') }],
    ['a subject that names a type', { edges: ['  start --> sx[Is it a detective question]', '  sx --> drift'], row: row('Is it a detective question', 'detective', 'drift') }],
    ['a subject that names a response', { edges: ['  start --> sx[How do we stop the change]', '  sx --> drift'], row: row('How do we stop the change', 'detective', 'drift') }],
    ['a subject that is a sentence', { edges: ['  start --> sx[Check that the live state matches.]', '  sx --> drift'], row: row('Check that the live state matches.', 'detective', 'drift') }],
    ['a type that leads on to a strategy', { edges: ['  detective --> ratchet'] }],
    ['a scenario of a type the strategy does not lead to', { edges: ['  start --> sx[Who made the call]', '  sx --> mergeroute'], row: row('Who made the call', 'detective', 'merge route') }],
    ['a scenario of a subject that is not in the diagram', { edges: [], row: row('A subject nobody drew', 'preventive', 'ratchet') }],
    ['a subject that has two ways in', { edges: ['  start --> sx[Is the setting what was declared]', '  sx --> drift', '  drift --> sx'], row: row('Is the setting what was declared', 'detective', 'drift') }],
  ];
  for (const [what, b] of bad) assert.notDeepEqual(problems(add(text, b)), [], `${what} is not found`);
}
