// Case controls/T2111 tests: controls/F274
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2111';
export const tests = ['controls/F274'];
export const title = 'A233 states HAPTIC as three actor kinds, any kind for any strategy, the Judge / Actor / HAPTIC split, and the kind never authorizing';
export function run() {
  const text = readFileSync(join(pkg, '03-architecture/A233-haptic-definition/A233.md'), 'utf8');
  const m = /```json relations\n([\s\S]*?)\n```/.exec(text);
  assert.ok(m, 'A233 has no relations record');
  const r = JSON.parse(m[1]);
  assert.equal(r.owner, 'controls');
  assert.deepEqual(r.kinds, ['human', 'agent', 'program']);
  assert.deepEqual(Object.keys(r.families), ['judge', 'actor', 'haptic']);
  assert.equal(r['any-kind-any-strategy'], true);
  assert.equal(r['kind-authorizes'], false);
    assert.equal(r.principle, true);
  assert.deepEqual(r.determinism, { human: 'non-deterministic', agent: 'non-deterministic', program: 'deterministic' });
  assert.equal(r.classifies, 'the-judgement-or-action'); assert.equal(r.taxonomy, false);
  assert.ok(!('strategies' in r) && !('requires-kind' in r), 'the definition fixes no kind for a strategy');
}
