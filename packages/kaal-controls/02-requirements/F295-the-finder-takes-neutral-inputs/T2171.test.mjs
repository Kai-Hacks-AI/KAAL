// Case controls/T2171 tests: controls/F295
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = async (f) => import(pathToFileURL(join(skill, 'scripts/lib', f)).href);
const item = (o = {}) => { const f = { id: 'shop/CTL1', title: 'price approval', description: 'A price change is approved by a second person.', type: 'directive', status: 'designed', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
export const id = 'controls/T2171';
export const tests = ['controls/F295'];
export const title = 'a control names its Intent as has or as intent, exactly one, the finder gives intentForm and resolves nothing, and a control with neither, an empty intent or both stays listed with the problem';
export async function run() {
  const { findControls } = await lib('find-controls.mjs');
  const one = (o) => findControls([{ path: 'x/CTL1.md', text: item(o) }]).controls[0];
  const linked = one({ has: '[shop/I1]' });
  assert.equal(linked.valid, true, 'a control with has was refused');
  assert.equal(linked.intentForm, 'linked');
  const stated = one({ intent: 'Prices are never changed by one person alone.' });
  assert.equal(stated.valid, true, 'a control with intent was refused');
  assert.equal(stated.intentForm, 'stated', 'a stated Intent was read as linked');
  assert.equal(stated.intent, 'Prices are never changed by one person alone.');
  assert.deepEqual(stated.has, [], 'a stated Intent was resolved to ids');
  for (const [name, o, field] of [['neither', {}, 'has'], ['an empty intent', { intent: '' }, 'intent'], ['both', { has: '[shop/I1]', intent: 'Prices are approved.' }, 'intent']]) {
    const r = findControls([{ path: 'x/CTL1.md', text: item(o) }]);
    assert.equal(r.controls.length, 1, `${name} dropped the control`);
    const c = r.controls[0];
    assert.equal(c.valid, false, `${name} passed validation`);
    assert.equal(c.problems.length, 1, `${name} gave ${c.problems.length} problems`);
    assert.equal(c.problems[0].field, field);
    assert.ok(c.problems[0].recovery.includes('intent') && c.problems[0].recovery.includes('has'), `the recovery of ${name} does not name both forms`);
    assert.match(c.problems[0].recovery, /exactly one form/, `the recovery of ${name} does not say exactly one form`);
  }
  assert.equal(one({ has: '[]' }).valid, false, 'an empty has passed');
}
