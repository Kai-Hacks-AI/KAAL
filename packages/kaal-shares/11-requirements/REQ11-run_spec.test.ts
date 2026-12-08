/*---
id: TC312
guid: 3197f085-4738-4602-b228-60cb94d8eac2
verifies: [ac37a07e-8492-4ec8-a9db-1164caab7141]
---*/
// Target Case, RED until the DO records a run spec. It checks the recorded allow-list, never discovers packages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runSpecs } from './eval-support.ts';

const KEYS = ['BOOTS', 'SHARES', 'HOSTS', 'PACKAGES', 'TESTS', 'CONTROLS', 'GUARDS', 'REVIEWS', 'PLANS', 'CHANGES', 'LEARNS', 'GUIDES'];

test('REQ11: the run spec carries an explicit allow-list and scope rules', () => {
  const spec = runSpecs()[0];
  assert.ok(spec, 'a run-spec.json is recorded in a rehearsal');
  assert.ok(spec.definition, 'it names the definition');
  assert.deepEqual(spec.allowList.map((e: any) => e.package).sort(), [...KEYS].sort(), 'exactly the twelve packages');
  for (const e of spec.allowList) {
    assert.ok(typeof e.name === 'string' && e.name.length > 0, 'an npm name');
    assert.ok(typeof e.version === 'string' && e.version.length > 0, 'an exact version');
    assert.ok(e.digest === null || /^[0-9a-f]{64}$/.test(e.digest), 'a SHA-256 digest, or null which runs as UNKNOWN (not pinned)');
  }
  assert.ok(typeof spec.instructions === 'string' && spec.instructions.length > 0, 'standalone written instructions for an external agent');
  assert.equal(spec.scope?.discovery, 'none', 'no repository discovery');
  assert.equal(spec.scope?.outsideAllowList, 'report', 'anything outside the list is reported, never run');
  assert.equal(spec.scope?.unpackable, 'UNKNOWN', 'a package not packed is UNKNOWN');
});
