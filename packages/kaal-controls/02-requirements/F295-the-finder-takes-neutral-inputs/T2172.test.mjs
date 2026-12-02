// Case controls/T2172 tests: controls/F295
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = async (f) => import(pathToFileURL(join(skill, 'scripts/lib', f)).href);
const item = (o = {}) => { const f = { id: 'shop/CTL1', title: 'price approval', description: 'A price change is approved by a second person.', type: 'directive', status: 'designed', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
export const id = 'controls/T2172';
export const tests = ['controls/F295'];
export const title = 'a station is any name of the right shape unless the consumer hands in its own list, the library holds no list of stations, a bad shape stays refused, and the options reach registryAt and checkControls';
export async function run() {
  const { findControls } = await lib('find-controls.mjs');
  const { registryAt } = await lib('registry.mjs');
  const { checkControls } = await lib('check-controls.mjs');
  const text = (stations) => item({ intent: 'x', ...(stations === undefined ? {} : { stations }) });
  const files = (stations) => [{ path: 'x/CTL1.md', text: text(stations) }];
  const c = (stations, options) => findControls(files(stations), options).controls[0];
  const ok = c('[review:preventive, merge-gate:detective, Nightly2:detective]');
  assert.equal(ok.valid, true, 'any station of the right shape was refused');
  assert.deepEqual(ok.stations, [{ station: 'review', mode: 'preventive' }, { station: 'merge-gate', mode: 'detective' }, { station: 'Nightly2', mode: 'detective' }]);
  for (const bad of ['[review:blocking]', '[review]', '[review:preventive, review:detective]', 'review:preventive', '[two words:preventive]', '[-x:preventive]', '[:preventive]']) {
    const r = c(bad);
    assert.equal(r.valid, false, `stations ${bad} passed validation`);
    assert.equal(r.problems.length, 1);
    assert.equal(r.problems[0].field, 'stations');
  }
  const own = { stations: ['review', 'ship'] };
  assert.equal(c('[review:preventive]', own).valid, true, 'a station of the consumer list was refused');
  const out = c('[merge-gate:preventive]', own);
  assert.equal(out.valid, false, 'a station outside the consumer list passed');
  for (const w of ['review', 'ship', 'detective', 'preventive']) assert.ok(out.problems[0].recovery.includes(w), `the recovery does not name ${w}`);
  const free = c('[two words:preventive]');
  assert.ok(!/Developing|Collecting|Integrating|Hotfixing|Wiring|Promoting|Publishing/.test(free.problems[0].recovery), 'the recovery names a list of stations the library holds');
  assert.ok(!/Developing|Collecting|Integrating|Hotfixing|Wiring|Promoting|Publishing/.test(readFileSync(join(skill, 'scripts/lib/find-controls.mjs'), 'utf8')), 'the finder holds a list of stations');
  assert.deepEqual(registryAt(files('[review:preventive]'), 'review').map((r) => r.id), ['shop/CTL1'], 'registryAt does not list a control at a station it names');
  assert.deepEqual(registryAt(files('[ship:preventive]'), 'ship', own).map((r) => r.id), ['shop/CTL1']);
  assert.deepEqual(registryAt(files('[merge-gate:preventive]'), 'merge-gate', own), [], 'registryAt did not pass the options on');
  assert.equal(checkControls(files('[merge-gate:preventive]'), null, own).ok, false, 'checkControls did not pass the options on');
  assert.equal(checkControls(files('[review:preventive]'), null, own).ok, true);
}
