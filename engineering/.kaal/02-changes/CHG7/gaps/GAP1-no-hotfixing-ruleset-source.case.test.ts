/*---
id: TC13
guid: f32a5713-c0b9-412d-a78d-0b210b7c8b3e
verifies: [c2784cf3-72cb-43d1-a46f-fb63606a8684]
---*/
// Change Case of CHG7: it dies with the Change. It reads the ruleset source and runs nothing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../../../config/rulesets/hotfixing.json', import.meta.url);

test('GAP1: the hotfixing ruleset source targets only refs/heads/hotfixing, queues entries and allows no bypass', () => {
  const r = JSON.parse(readFileSync(src, 'utf8'));
  assert.equal(r.name, '00 - hotfixing');
  assert.equal(r.target, 'branch');
  assert.deepEqual(r.conditions.ref_name.include, ['refs/heads/hotfixing']);
  assert.deepEqual(r.conditions.ref_name.exclude, []);
  assert.deepEqual(r.rules.map((x: { type: string }) => x.type).sort(), ['deletion', 'merge_queue', 'non_fast_forward', 'pull_request', 'required_status_checks']);
  assert.deepEqual(r.bypass_actors, []);
  const checks = r.rules.find((x: { type: string }) => x.type === 'required_status_checks').parameters.required_status_checks;
  assert.ok(!checks.some((c: { context: string }) => c.context === 'KAAL tests - verify packages'), 'hotfixing is tested on the hotfix and its boundary, not on verify packages');
  assert.ok(checks.some((c: { context: string }) => c.context === 'KAAL tests - hotfix'), 'the isolated observation (kaal-tests executes) is required');
  assert.ok(checks.some((c: { context: string }) => c.context === 'KAAL Engineering - hotfix judgement'), 'the interim judgement (Engineering executes) is required, until KAAL controls - hotfix replaces it');
  for (const c of checks) assert.match(c.context, /^KAAL (Engineering|tests|controls|guards) - /, `${c.context} is not a KAAL check name`);
});
