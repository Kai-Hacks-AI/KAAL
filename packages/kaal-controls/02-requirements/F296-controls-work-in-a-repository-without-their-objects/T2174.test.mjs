// Case controls/T2174 tests: controls/F296
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const lib = async (f) => import(pathToFileURL(join(skill, 'scripts/lib', f)).href);
const item = (o = {}) => { const f = { id: 'shop/CTL1', title: 'price approval', description: 'A price change is approved by a second person.', type: 'directive', status: 'designed', ...o }; return '---\n' + Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n---\n# ' + f.id + '\n'; };
export const id = 'controls/T2174';
export const tests = ['controls/F296'];
export const title = 'on the files of a consumer repository that uses none of the vocabulary of KAAL, the library finds, registers, checks and reports its controls';
const VOCAB = /KAAL|kaal|Developing|Collecting|Integrating|Hotfixing|Wiring|Promoting|Publishing|\bPLAN\b|\bDO\b|\bACT\b|\bCTL\b|\b[CITF]\d{2,}\b|\.github|packages\/|engineering\//;
export async function run() {
  const { findControls } = await lib('find-controls.mjs');
  const { registryAt } = await lib('registry.mjs');
  const { checkControls } = await lib('check-controls.mjs');
  const { judgeEvidence, stateLine } = await lib('evidence.mjs');
  const files = [
    { path: 'controls/price-approval.md', text: item({ id: 'bakery/CTL1', title: 'price approval', type: 'directive', status: 'running', intent: 'No price goes live that only one person has seen.', stations: '[review:preventive]' }) },
    { path: 'controls/price-tests.md', text: item({ id: 'bakery/CTL2', title: 'price tests', type: 'preventive', status: 'tested', intent: 'A change with a failing price test cannot go live.', stations: '[merge-gate:preventive]', evidence: '[fixture:2, broken-price:1:fail]' }) },
    { path: 'controls/unmatched-orders.md', text: item({ id: 'bakery/CTL3', title: 'unmatched orders report', type: 'detective', status: 'designed', intent: 'Paid orders that were not baked, and baked orders that were not paid, are seen before opening.', stations: '[nightly:detective]' }) },
    { path: 'controls/resync.md', text: item({ id: 'bakery/CTL4', title: 'till resync', type: 'corrective', status: 'designed', intent: 'A till that disagrees with the books is put back in line.', stations: '[closing:detective]' }) },
  ];
  const links = [{ case: 'bakery/price-test-1', tests: ['bakery/CTL2'] }];
  const found = findControls(files, { links });
  assert.deepEqual(found.refused, [], 'a control was refused');
  assert.deepEqual(found.controls.map((c) => [c.id, c.valid, c.intentForm]), [['bakery/CTL1', true, 'stated'], ['bakery/CTL2', true, 'stated'], ['bakery/CTL3', true, 'stated'], ['bakery/CTL4', true, 'stated']]);
  assert.deepEqual(found.controls[1].tests.map((t) => t.id), ['bakery/price-test-1'], 'the linked Case was not found');
  assert.deepEqual(found.controls[0].stations, [{ station: 'review', mode: 'preventive' }]);
  assert.deepEqual(registryAt(files, 'merge-gate', { links }).map((r) => [r.id, r.mode]), [['bakery/CTL2', 'preventive']], 'the registry does not list the control at the station the consumer named');
  const checked = checkControls(files, null, { links });
  assert.equal(checked.ok, true, 'the check found a problem: ' + JSON.stringify(checked.problems));
  const price = found.controls[1];
  const rec = (x, run, o = {}) => ({ case: 'bakery/price-test-1', x, run, outcome: 'GREEN', by: 'runner', ...o });
  const records = [rec('fixture', 1), rec('fixture', 2), rec('broken-price', 'h', { base: { run: 'b', outcome: 'RED' } })];
  const verdict = judgeEvidence(price, records);
  assert.equal(verdict.verdict, 'PASS', 'a met minimum did not pass');
  const line = stateLine(price, verdict);
  assert.ok(line.startsWith('bakery/CTL2 · price tests · preventive · claimed tested'), 'the report line does not say which control and of what type: ' + line);
  const seen = JSON.stringify([files, found, checked, line]);
  assert.doesNotMatch(seen, VOCAB, 'the files or the report use the vocabulary of KAAL');
}
