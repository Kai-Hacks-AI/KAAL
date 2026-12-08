/*---
id: TC311
guid: 1adc0772-82d1-4879-ad60-88992ea90685
verifies: [18f73755-55ab-478f-8b75-33fa5bc6c672]
---*/
// Target Case, RED until the DO ships the external eval definition. It checks what the definition states, not its wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evalFiles } from './support-eval.ts';

const defs = () => evalFiles().map((f) => ({ name: f.name, json: JSON.parse(f.text) }));

test('REQ10: the Skill ships an external eval definition with arms and conformance checks', () => {
  const external = defs().find((d) => d.json.external === true);
  assert.ok(external, 'a definition in the Skill evals/ is marked external');
  const j = external.json;
  assert.equal(j.skill_name, 'kaal-shares');
  assert.deepEqual([...(j.arms ?? []).map((a: any) => a.id)].sort(), ['A', 'B', 'P'], 'arms P, A and B are stated');
  assert.ok(Array.isArray(j.conformance?.checks) && j.conformance.checks.length >= 5, 'at least the five conformance checks');
  for (const c of j.conformance.checks) {
    assert.ok(typeof c.observation === 'string' && c.observation.length > 0, 'each check has a checkable observation');
    assert.deepEqual([...(c.outcomes ?? [])].sort(), ['FAIL', 'PASS', 'UNKNOWN'], 'each check has outcomes PASS, FAIL, UNKNOWN');
  }
  assert.equal(j.conformance.findingPerSubject, true, 'one finding per subject package');
  assert.equal(j.signalNotGate, true, 'findings are a signal, not a gate');
  assert.equal(j.threshold, undefined, 'no pass threshold is defined');
});
