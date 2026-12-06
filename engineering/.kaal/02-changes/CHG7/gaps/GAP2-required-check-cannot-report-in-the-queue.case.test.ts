/*---
id: TC14
guid: 2cd34bd5-7d4a-4212-ae83-2917cf961393
verifies: [04439a77-0945-4900-9d80-8cee2bb1b07a]
---*/
// Change Case of CHG7: it dies with the Change. It reads ruleset and workflow sources and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const rulesets = new URL('../../../config/rulesets/', import.meta.url);
const workflows = new URL('../../../wiring/workflows/', import.meta.url);

test('GAP2: every context a ruleset source requires is a job of a workflow source that triggers on merge_group', () => {
  const sources = readdirSync(workflows).filter((f) => /\.ya?ml$/.test(f)).map((f) => readFileSync(new URL(f, workflows), 'utf8'));
  const required: string[] = [];
  for (const f of readdirSync(rulesets).filter((x) => x.endsWith('.json'))) {
    const r = JSON.parse(readFileSync(new URL(f, rulesets), 'utf8'));
    for (const rule of r.rules) if (rule.type === 'required_status_checks') for (const c of rule.parameters.required_status_checks) required.push(c.context);
  }
  assert.ok(required.length > 0, 'no ruleset source requires a check');
  for (const ctx of required) {
    const file = sources.find((s) => s.includes(`name: ${ctx}`));
    assert.ok(file, `no workflow source has a job named "${ctx}"`);
    assert.match(file, /^\s*merge_group:/m, `the workflow of "${ctx}" does not trigger on merge_group`);
  }
});
