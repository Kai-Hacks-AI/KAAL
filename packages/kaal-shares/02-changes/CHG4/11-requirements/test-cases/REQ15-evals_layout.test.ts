/*---
id: TC316
guid: 4f12b3b0-e15c-43e1-93bb-f8b0e72d5f79
verifies: [9a1e2524-a649-496a-a751-2720f6926745]
---*/
// Target Case, RED until the DO moves the external eval definition into references/. It observes the built Skill and its run spec only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot, pkg } from './support.ts';

test('REQ15: evals/ holds only agentskills.io evals and the external definition ships in references/', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const skill = join(root, 'skills', 'kaal-shares');
  const evals = readdirSync(join(skill, 'evals')).sort();
  assert.ok(evals.every((f) => f === 'evals.json' || f === 'files'), `evals/ holds only evals.json and files/, found: ${evals.join(', ')}`);
  const path = join(skill, 'references', 'external-eval.json');
  assert.ok(existsSync(path), 'the external eval definition ships in references/');
  const def = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(def.external, true, 'it is the external eval definition');
  assert.ok(Array.isArray(def.arms) && def.arms.length >= 3, 'its arms are intact');
  assert.ok(def.conformance && typeof def.conformance === 'object', 'its conformance checks are intact');
  const rh = join(pkg, '20-learnings', 'rehearsals');
  const specs = existsSync(rh) ? readdirSync(rh).map((d) => join(rh, d, 'run-spec.json')).filter((f) => existsSync(f)) : [];
  assert.ok(specs.length > 0, 'a run spec exists');
  for (const f of specs) assert.equal(JSON.parse(readFileSync(f, 'utf8')).definition, 'skills/kaal-shares/references/external-eval.json', 'the run spec names the definition at its new path');
});
