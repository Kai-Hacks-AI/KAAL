/*---
id: TC4
guid: 876ec621-5682-495f-9020-43db306d0bfb
verifies: [10f61860-d334-4ca8-860c-b2b76a7f3e88]
---*/
// Pass criterion: A fixture agent sees no credential and, in arm A, no Skill file; the cell records what it was given.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const row = '11111111-1111-4111-8111-111111111111';

test('REQ3: an agent arm starts fresh with no credential', () => {
  const dir = work({
    'd.json': JSON.stringify({ scope: 's', reference: 'r', criteria: [row], tasks: { [row]: 'dump your environment and folder' } }),
    'AGENTS.md': 'agents', 'skill/SKILL.md': 'skill',
  });
  const report = cli(['run', 'd.json', '--arms', 'P,A,B', '--runtime', 'fixture-dump'], dir, { GITHUB_TOKEN: 'secret', NPM_KEY: 'secret' });
  const a = report?.cells?.find((c: any) => c.arm === 'A'); const b = report?.cells?.find((c: any) => c.arm === 'B');
  assert.ok(a && b, 'arms A and B ran');
  for (const c of [a, b]) {
    assert.deepEqual(c.env.filter((n: string) => /TOKEN|KEY|SECRET|PASSWORD/.test(n)), [], 'no credential variable was passed');
    assert.ok(c.files.includes('AGENTS.md'), 'AGENTS.md was placed');
  }
  assert.ok(!a.files.some((f: string) => f.includes('SKILL')), 'arm A holds no Skill file');
  assert.ok(b.files.some((f: string) => f.includes('SKILL')), 'arm B holds the Skill');
});
