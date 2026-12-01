// Case controls/T2096 tests: controls/F266
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2096';
export const tests = ['controls/F266'];
export const title = 'I68 records AID CONTROLS and names CONTROL DIRT WITH CARE beside it, and I16 still expands CONTROL as it did';
export async function run() {
  const aid = readFileSync(join(pkg, '01-intent/I68-aid-controls-mnemonic/I68.md'), 'utf8');
  assert.match(aid, /Approve, Inspect, Dispatch/, 'I68 does not state AID');
  assert.match(aid, /Controls Observe Noncompliance, Testing Reliable Optimised Lifecycle System/, 'I68 does not state CONTROLS');
  assert.match(aid, /CONTROL DIRT WITH CARE/, 'I68 does not name CONTROL DIRT WITH CARE beside it');
  assert.match(aid, /controls\/I16/, 'I68 does not name the intent that holds it');
  const care = readFileSync(join(pkg, '01-intent/I16-care-decision-model/I16.md'), 'utf8');
  assert.match(care, /\*\*CONTROL\*\*: Controls Observe Noncompliance, Testing Reliable Optimised Lifecycles\b(?! System)/, 'I16 no longer expands CONTROL as it did');
  assert.match(care, /\*\*DIRT\*\*[\s\S]*\*\*WITH\*\*[\s\S]*\*\*CARE\*\*/, 'I16 lost a word of CONTROL DIRT WITH CARE');
}
