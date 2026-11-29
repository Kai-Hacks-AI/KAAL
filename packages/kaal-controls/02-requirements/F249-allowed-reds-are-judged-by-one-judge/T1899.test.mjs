// Case controls/T1899 tests: controls/F249
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const S = join(pkg, 'skills/kaal-controls');
export const id = 'controls/T1899';
export const tests = ['controls/F249'];
export const title = 'a control declares strategy: tdd with allows, an allowed accepted kind carries the ratchet fields, the wrong declarations are refused with their recovery, and the Skill guides tdd setup-agnostically without register or expected-red';
const item = (o = {}) => { const f = { id: 'demo/CTL1', title: 'check layout', description: 'The layout is in spec.', type: 'preventive', status: 'designed', has: '[demo/I1]', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => k + ': ' + v).join('\n') + '\n---\n# a control\n'; };
const ratchet = { 'baseline-source': 'x/accepted-red.json', owner: 'release', exit: 'it becomes plain preventive when the baseline is empty' };
export async function run() {
  const { findControls } = await import(pathToFileURL(join(S, 'scripts/lib/find-controls.mjs')).href);
  const one = (o) => findControls([{ path: 'x/CTL1.md', text: item(o) }, { path: 'x/accepted-red.json', text: '["a"]' }]).controls[0];
  assert.equal(one({ strategy: 'tdd', allows: '[planned, known, regression]' }).valid, true, 'a tdd control was refused');
  assert.equal(one({ strategy: 'tdd', type: 'detective', allows: '[planned]' }).valid, true, 'a detective tdd control was refused');
  assert.equal(one({ strategy: 'tdd', allows: '[planned, accepted]', ...ratchet }).valid, true, 'a tdd control that allows accepted, with the ratchet fields, was refused');
  const bad = [['no allows', { strategy: 'tdd' }, 'allows'], ['an unknown kind', { strategy: 'tdd', allows: '[planned, wished]' }, 'allows'], ['a kind twice', { strategy: 'tdd', allows: '[planned, planned]' }, 'allows'], ['an empty list', { strategy: 'tdd', allows: '[]' }, 'allows'],
    ['accepted without the ratchet fields', { strategy: 'tdd', allows: '[accepted]' }, 'baseline-source'], ['ratchet fields without accepted', { strategy: 'tdd', allows: '[planned]', ...ratchet }, 'owner'],
    ['allows without the strategy', { allows: '[planned]' }, 'allows'], ['a directive tdd control', { strategy: 'tdd', type: 'directive', allows: '[planned]' }, 'strategy']];
  for (const [label, o, field] of bad) { const c = one(o); assert.equal(c.valid, false, `${label} was accepted`); assert.ok(c.problems.some((p) => p.field === field && p.recovery), `${label}: ${field} is not named with a recovery`); }
  const guide = join(S, 'references/tdd.md');
  assert.ok(existsSync(guide), 'skills/kaal-controls/references/tdd.md is absent');
  const text = readFileSync(guide, 'utf8');
  for (const term of ['judgeAllowedRed', 'judgeWeakened', 'planned', 'accepted', 'known', 'regression', '-red.json', 'unallowed', 'stale', 'overlap', 'closed', 'absent', 'plain run', 'complete', 'strategy: tdd', 'allows:']) assert.ok(text.includes(term), `tdd.md does not name ${term}`);
  assert.match(text, /plain run[^.]*RED/i, 'tdd.md does not say a plain run is RED');
  assert.match(text, /GREEN/, 'tdd.md does not say the judged run is GREEN');
  assert.match(text, /UNKNOWN[^.]*never[^.]*(clean|pass)/i, 'tdd.md does not say UNKNOWN is never clean');
  assert.match(text, /complete[^.]*never[^.]*(pass)/i, 'tdd.md does not say a run not stated complete never passes');
  assert.match(text, /(runner|lane)[^.]*(observ|hand)[^.]*judgeAllowedRed|one judge/i, 'tdd.md does not say the runner or lane only observes and hands over, and judgeAllowedRed is the one judge');
  assert.match(text, /removed[^.]*never/i, 'tdd.md does not say a removed Case is never allowed');
  assert.match(text, /helper/i, 'tdd.md does not state the helper limit of the fingerprints');
  assert.doesNotMatch(text, /register|expected-red|OutOfSync/i, 'tdd.md uses a retired word');
  assert.doesNotMatch(text, /KAAL|\.github|GitHub|workflow|ruleset/, 'tdd.md is not setup-agnostic');
}
