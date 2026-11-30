// Case controls/T1910 tests: controls/F251
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const SK = join(pkg, 'skills');
const lib = (n) => import(pathToFileURL(join(SK, 'kaal-controls/scripts/lib', n)).href);
export const id = 'controls/T1910';
export const tests = ['controls/F251'];
export const title = 'stations are the adopter\'s: with a list given only its stations are valid and the recovery names them, without a list any capitalised name is a station, the registry takes the list too, and no published file names two of the seven stations of this repository';
const item = (o = {}) => { const f = { id: 'demo/CTL1', title: 'check the build', description: 'The build is checked.', type: 'detective', status: 'designed', has: '[demo/I1]', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# a control\n'; };
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
export async function run() {
  const { findControls } = await lib('find-controls.mjs');
  const { registryAt } = await lib('registry.mjs');
  const one = (stations, options) => findControls([{ path: 'x/CTL1.md', text: item({ stations }) }], options).controls[0];
  const mine = { stations: ['Build', 'Review'] };
  // a list given: only its stations are valid
  assert.equal(one('[Review:preventive, Build:detective]', mine).valid, true, 'a station of the adopter\'s list was refused');
  assert.deepEqual(one('[Review:preventive]', mine).stations, [{ station: 'Review', mode: 'preventive' }]);
  for (const bad of ['[Deploy:preventive]', '[Integrating:preventive]']) {
    const c = one(bad, mine);
    assert.equal(c.valid, false, `${bad} passed against the adopter's list`);
    assert.equal(c.problems.length, 1); assert.equal(c.problems[0].field, 'stations');
    for (const w of ['Build', 'Review', 'preventive', 'detective']) assert.ok(c.problems[0].recovery.includes(w), `the recovery does not name ${w}`);
    assert.ok(!/Integrating|Hotfixing|Wiring/.test(c.problems[0].recovery), 'the recovery names a station of this repository');
  }
  // no list given: the library holds none, a station is a capitalised name
  assert.equal(one('[Deploy:preventive, Integrating:detective]').valid, true, 'a capitalised name was refused without a list');
  for (const bad of ['[deploy:preventive]', '[Deploy:blocking]', '[Deploy]', '[Deploy:preventive, Deploy:detective]', '[:preventive]', '[Two Words:preventive]', 'Deploy:preventive']) {
    const c = one(bad);
    assert.equal(c.valid, false, `${bad} passed`);
    assert.equal(c.problems[0].field, 'stations');
    assert.ok(/preventive/.test(c.problems[0].recovery) && /detective/.test(c.problems[0].recovery), `${bad}: the recovery does not name the modes`);
  }
  // the registry takes the list too
  const files = [{ path: 'x/CTL1.md', text: item({ stations: '[Review:preventive]' }) }, { path: 'x/CTL2.md', text: item({ id: 'demo/CTL2', stations: '[Build:detective]' }) }];
  assert.deepEqual(registryAt(files, 'Review', mine).map((r) => r.id), ['demo/CTL1']);
  assert.deepEqual(registryAt(files, 'Build').map((r) => r.id), ['demo/CTL2'], 'the registry without a list did not read the stations');
  assert.deepEqual(registryAt([{ path: 'x/CTL3.md', text: item({ id: 'demo/CTL3', stations: '[Deploy:preventive]' }) }], 'Deploy', mine), [], 'a control at a station outside the list was registered');
  // has: names the adopter's own Intents, each as <owner>/I<n>
  const hasOf = (has) => findControls([{ path: 'x/CTL1.md', text: item({ has }) }]).controls[0];
  assert.equal(hasOf('[acme/I7, shop/I12]').valid, true, 'Intents of the adopter\'s own owners were refused');
  for (const bad of ['[I7]', '[acme/I]', '[acme/7]', '[Acme/I7]', '[https://example.org/intent]', '[acme/I7, nope]']) {
    const c = hasOf(bad);
    assert.equal(c.valid, false, `${bad} passed as has:`);
    assert.equal(c.problems[0].field, 'has');
    assert.ok(/<owner>\/I<n>/.test(c.problems[0].recovery), `${bad}: the recovery does not name the shape`);
  }
  // no published file names two of the seven stations of this repository
  const seven = ['Developing', 'Collecting', 'Integrating', 'Hotfixing', 'Wiring', 'Promoting', 'Publishing'];
  const offenders = walk(SK).filter((f) => /\.(md|mjs|json)$/.test(f)).filter((f) => seven.filter((s) => readFileSync(f, 'utf8').includes(s)).length >= 2).map((f) => relative(pkg, f));
  assert.deepEqual(offenders, [], `published files name the stations of this repository: ${offenders.join(', ')}`);
}
