/*---
id: TC9
guid: d782d6cd-9807-4b11-99af-d923eba188c6
verifies: [d28e5d1b-8806-4915-a122-e376f8f3505b]
---*/
// Pass criterion: The same tree protected with and without a station hint in the environment gives equal reports, and the report names no station.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

const strip = (r: any) => JSON.parse(JSON.stringify(r, (k, v) => (/duration|time|elapsed|folder/i.test(k) ? undefined : v)));

test('the subject is independent of the station', () => {
  const files = { 'guards.json': declare('g', exit(0)) };
  const plain = run(files);
  const ci = run(files, 'promotion', { CI: 'true', GITHUB_ACTIONS: 'true', KAAL_STATION: 'ci' });
  const hook = run(files, 'promotion', { GIT_DIR: '.git', KAAL_STATION: 'hook' });
  assert.ok(plain.report && ci.report && hook.report, 'a report is printed');
  assert.deepEqual(strip(plain.report), strip(ci.report));
  assert.deepEqual(strip(plain.report), strip(hook.report));
  for (const key of ['station', 'stations']) assert.equal(key in plain.report, false);
});
