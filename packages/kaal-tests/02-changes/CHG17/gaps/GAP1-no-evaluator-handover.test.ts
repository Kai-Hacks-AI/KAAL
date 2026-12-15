/*---
id: TC722
guid: 1fa96208-34c2-4a2d-8a11-05771792b319
verifies: [025d3ec8-48e4-4b61-b231-34a005eadfc7]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG17. It tests the delta and neither runs nor reads another Case.
// Pass criterion: the definition files are unchanged since the freeze, the freeze and the pin exist, and runs/ is empty.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const rh = join(import.meta.dirname, '../../..', '20-learnings', 'rehearsals', 'RH1');
const sha = (f: string) => createHash('sha256').update(readFileSync(join(rh, f))).digest('hex');
const def = () => JSON.parse(readFileSync(join(rh, 'evals.json'), 'utf8'));
const exists = (f: string) => existsSync(join(rh, f));

test('GAP1: the handover files exist, the frozen definition is unchanged and no run exists', () => {
  for (const f of ['handover/pin.json', 'handover/freeze.json', 'handover/HANDOVER.md']) assert.ok(exists(f), f + ' is missing');
  const freeze = JSON.parse(readFileSync(join(rh, 'handover', 'freeze.json'), 'utf8'));
  for (const f of ['evals.json', 'RH1.md']) assert.equal(freeze.files?.[f], sha(f), f + ' was edited after the freeze');
  assert.deepEqual(readdirSync(join(rh, 'runs')).filter((n) => !n.startsWith('.')), []);
});
