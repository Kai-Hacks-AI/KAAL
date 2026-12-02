// Case controls/T2173 tests: controls/F295
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = async (f) => import(pathToFileURL(join(skill, 'scripts/lib', f)).href);
const item = (o = {}) => { const f = { id: 'shop/CTL1', title: 'price approval', description: 'A price change is approved by a second person.', type: 'directive', status: 'designed', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
export const id = 'controls/T2173';
export const tests = ['controls/F295'];
export const title = 'the Cases of a control can be handed in as links, which are then the only source, and links that are not a list make the controls invalid and never an empty set of Cases';
export async function run() {
  const { findControls } = await lib('find-controls.mjs');
  const control = { path: 'x/CTL1.md', text: item({ intent: 'x' }) };
  const byLine = { path: 'x/T1.test.mjs', text: '// Case shop/T1 tests: shop/CTL1\n' };
  const first = findControls([control, byLine]).controls[0];
  assert.deepEqual(first.tests.map((t) => t.id), ['shop/T1'], 'the first line was not read when no links were handed in');
  const linked = findControls([control, byLine], { links: [{ case: 'shop/T9', tests: ['shop/CTL1'] }] }).controls[0];
  assert.deepEqual(linked.tests.map((t) => t.id), ['shop/T9'], 'links were not the only source');
  const none = findControls([control, byLine], { links: [] }).controls[0];
  assert.deepEqual(none.tests, [], 'an empty list of links fell back to the first line');
  assert.equal(none.valid, true);
  const two = findControls([control], { links: [{ case: 'shop/T1', tests: ['shop/CTL1', 'shop/CTL2'] }, { case: 'shop/T2', tests: ['shop/CTL2'] }] }).controls[0];
  assert.deepEqual(two.tests.map((t) => t.id), ['shop/T1'], 'a link of another control counted');
  for (const bad of ['x', [{ case: '', tests: [] }], [{ case: 'shop/T1' }], [{ case: 'shop/T1', tests: 'shop/CTL1' }], [null], [{ case: 'shop/T1', tests: [1] }]]) {
    const c = findControls([control, byLine], { links: bad }).controls[0];
    assert.equal(c.valid, false, `links ${JSON.stringify(bad)} passed validation`);
    assert.ok(c.problems.some((p) => p.field === 'links'), 'the problem does not name links');
    assert.deepEqual(c.tests, [], 'bad links fell back to the first line');
  }
}
