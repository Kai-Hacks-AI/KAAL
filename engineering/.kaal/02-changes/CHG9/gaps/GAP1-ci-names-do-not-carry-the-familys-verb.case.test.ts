/*---
id: TC20
guid: 1f404718-5f4d-40f1-8335-a3628e1295d2
verifies: [5f462384-34af-4022-9504-8a6601db65aa]
---*/
// Change Case of CHG9: it dies with the Change. It reads the workflow sources and the ruleset sources of Engineering's machine content and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflows = new URL('../../../wiring/workflows/', import.meta.url);
const rulesets = new URL('../../../config/rulesets/', import.meta.url);
const verb: Record<string, string> = { tests: 'verify', controls: 'check', guards: 'protect', engineers: 'compose', reviews: 'validate' };

test("GAP1: workflow names are 'KAAL <family>', job names start with the family's verb and are unique, and rulesets require only such job names", () => {
  const jobs: string[] = [];
  for (const f of readdirSync(workflows).filter((x) => /\.ya?ml$/.test(x))) {
    const text = readFileSync(new URL(f, workflows), 'utf8');
    const wf = /^name:\s*(.+?)\s*$/m.exec(text)?.[1] ?? '';
    const m = /^KAAL (tests|controls|guards|engineers|reviews)$/.exec(wf);
    assert.ok(m, `${f}: workflow name "${wf}" is not one of KAAL tests, controls, guards, engineers, reviews`);
    // Every job under `jobs:` (a key at two spaces) must carry its own explicit `name:` at four spaces; a workflow with named and unnamed jobs fails.
    const after = text.split(/^jobs:\s*$/m)[1] ?? '';
    const blocks = after.split(/^ {2}(?=[A-Za-z0-9_-]+:\s*$)/m).slice(1);
    assert.ok(blocks.length > 0, `${f}: no job found under jobs:`);
    const names: string[] = [];
    for (const b of blocks) {
      const key = /^([A-Za-z0-9_-]+):/.exec(b)?.[1] ?? '?';
      const n = /^ {4}name:\s*(.+?)\s*$/m.exec(b)?.[1];
      assert.ok(n, `${f}: job "${key}" has no explicit name`);
      names.push(n);
    }
    for (const n of names) {
      assert.match(n, new RegExp(`^${verb[m[1]]} \\S`), `${f}: job "${n}" does not start with "${verb[m[1]]} <name>"`);
      assert.ok(!/KAAL| - /.test(n), `${f}: job "${n}" carries KAAL or " - "`);
      jobs.push(n);
    }
  }
  assert.equal(new Set(jobs).size, jobs.length, 'a job name is not unique among the workflow sources');
  for (const f of readdirSync(rulesets).filter((x) => x.endsWith('.json'))) {
    const r = JSON.parse(readFileSync(new URL(f, rulesets), 'utf8'));
    for (const rule of r.rules) if (rule.type === 'required_status_checks') for (const c of rule.parameters.required_status_checks) assert.ok(jobs.includes(c.context), `${f}: required context "${c.context}" is not a job name of a workflow source`);
  }
});
