// Case controls/T2112 tests: controls/F274
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2112';
export const tests = ['controls/F274'];
export const title = 'A233 keeps the original HAPTIC definition (the ladder Human < Agent < Program, ordering determinism) and its origin commit exists in the repository history';
export function run() {
  const r = JSON.parse(/```json relations\n([\s\S]*?)\n```/.exec(readFileSync(join(pkg, '03-architecture/A233-haptic-definition/A233.md'), 'utf8'))[1]);
  assert.equal(r.mnemonic, 'Human < Agent < Program To Improve Controls');
  assert.equal(r.origin.text, r.mnemonic, 'the mnemonic differs from the October original');
  assert.deepEqual(r.origin.ladder, ['human', 'agent', 'program']);
  assert.equal(r.origin.orders, 'determinism');
  assert.deepEqual(r.origin.ladder, r.kinds, 'the actors are not the original ladder');
  // The recovered origin must be real. Skipped only where history is absent (a shallow checkout).
  let shallow = 'true';
  try { shallow = execFileSync('git', ['-C', pkg, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim(); } catch { return; }
  if (shallow === 'true') return;
  execFileSync('git', ['-C', pkg, 'cat-file', '-e', `${r.origin.commit}^{commit}`]);
}
