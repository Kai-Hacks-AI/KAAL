/*---
id: TC6
guid: 7c459378-3151-455a-832c-c4be9ae84ecb
verifies: [b6ca128f-44c4-4fb3-af9d-6f99c6167458]
---*/
// Pass criterion: With inputs and safeguard outputs held constant, two runs and a run on the same tree created in a different order give equal complete reports once timing fields are removed.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { run, declare } from './support.ts';

// Only timing facts are removed; every other field of the report is compared.
const strip = (r: any, root: string) =>
  JSON.parse(JSON.stringify(r, (k, v) => (/^(duration|durationMs|elapsed|elapsedMs|startedAt|finishedAt)$/.test(k) ? undefined : v)).split(root).join('<root>'));
const constant = `node -e "console.log('same');console.error('also same')"`;
const tree = (names: string[]) => Object.fromEntries(names.map((n) => [`${n}/guards.json`, declare(n, constant)]));

test('the complete report is deterministic', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-guards-det-'));
  const one = run(tree(['z', 'a', 'm']), 'promotion', {}, root);
  const two = run(tree(['z', 'a', 'm']), 'promotion', {}, root);
  assert.ok(one.report && two.report, 'a report is printed');
  assert.deepEqual(strip(one.report, root), strip(two.report, root));
  const other = run(tree(['m', 'a', 'z']));
  assert.ok(other.report, 'a report is printed');
  assert.deepEqual(strip(other.report, other.dir), strip(one.report, root));
});
