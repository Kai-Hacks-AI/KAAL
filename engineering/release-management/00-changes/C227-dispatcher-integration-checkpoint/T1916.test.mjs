// Case release/T1916 tests: release/C227. The record of release/CTL46 says it is advisory and not an enforced gate, names its Intent, station and judgment, and the Intent keeps the Dispatcher without approval or merge authority.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const read = (p) => readFileSync(join(repo, 'engineering/release-management', p), 'utf8');
export const id = 'release/T1916';
export const tests = ['release/C227'];
export const title = 'the record of CTL46 declares itself advisory and not a gate, names Promoting, release/I71 and decideNext, and the Intent gives the Dispatcher no approval or merge authority';
export async function run() {
  const ctl = read('04-controls/CTL46-verify-integration-checkpoint/CTL46.md');
  assert.match(ctl, /^id: release\/CTL46$/m);
  assert.match(ctl, /^has: \[release\/I71\]$/m);
  assert.match(ctl, /^stations: \[Promoting:preventive\]$/m);
  assert.ok(/advisory, not an enforced gate/.test(ctl), 'the record does not say it is advisory and not a gate');
  assert.ok(/flags\.json/.test(ctl) && /without a row it does not run/i.test(ctl), 'the record does not tie running to the flag');
  assert.ok(/decideNext/.test(ctl) && /release\/CTL37/.test(ctl) && /release\/CTL41/.test(ctl), 'the record does not name its judgment and the evidence it reads');
  const intent = read('01-intent/I71-integration-verified-before-promotion/I71.md');
  assert.match(intent, /^id: release\/I71$/m);
  for (const word of ['approves nothing', 'merges nothing']) assert.ok(intent.includes(word), `the Intent does not say: ${word}`);
  assert.ok(/changes no approval authority, protection, merge policy or promotion order/.test(intent), 'the Intent does not keep the authorities');
}
