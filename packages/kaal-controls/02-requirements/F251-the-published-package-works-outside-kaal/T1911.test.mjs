// Case controls/T1911 tests: controls/F251
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const SK = join(pkg, 'skills');
const FILE = join(SK, 'kaal-controls/scripts/demand-record.mjs');
export const id = 'controls/T1911';
export const tests = ['controls/F251'];
export const title = 'the demand record names the owner of a change, not a pull request: a lag or overclaim is applicable only to the owner\'s change, pr and capability are not read, and no published script uses either word for it';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
export async function run() {
  assert.ok(existsSync(FILE), 'scripts/demand-record.mjs is absent');
  const { findRecordDue } = await import(pathToFileURL(FILE).href);
  const obs = (control) => ({ control, revision: 's', installed: true, operationalEvidence: true, testing: 'operational' });
  const tm = ['defined', 'implemented', 'running', 'tested'].map((fact) => ({ control: 'c/CTL1', fact, revision: 's', followsEvidence: true }));
  const due = (change, extra = {}) => findRecordDue({ discrepancies: ['running:lags:c/CTL1'], unknown: [], owners: { 'c/CTL1': 'alpha' }, timing: tm, observed: [obs('c/CTL1')], revision: 's', change, ...extra });
  // a library that cannot take the shape fails by assertion, not by an error that would leave the Case UNKNOWN
  const safe = (f) => { try { return f(); } catch (e) { return `threw: ${e.message}`; } };
  assert.deepEqual(safe(() => due({ owner: 'alpha' })), ['record-due:running:lags:c/CTL1'], 'the owner\'s change was not applicable');
  assert.deepEqual(safe(() => due({ owner: 'beta' })), [], 'an unrelated owner\'s change owed a record');
  for (const bad of [undefined, null, {}, { owner: '' }, { owner: 3 }, 'alpha']) assert.throws(() => due(bad), /findRecordDue/, `${JSON.stringify(bad)} was not refused`);
  // the old shape is not read: a pull request naming a capability is no change
  assert.throws(() => due(undefined, { pr: { capability: 'alpha' } }), /findRecordDue/, 'a pull request with a capability was read');
  const src = readFileSync(FILE, 'utf8');
  assert.doesNotMatch(src, /\bpr\b|capability/i, 'demand-record.mjs still names a pull request or a capability');
  const left = walk(SK).filter((f) => /\.(mjs)$/.test(f) && /\bpr\.capability\b/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(left, [], 'a published script still reads pr.capability');
}
