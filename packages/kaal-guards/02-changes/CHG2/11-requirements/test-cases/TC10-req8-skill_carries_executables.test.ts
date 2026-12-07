/*---
id: TC10
guid: 065f1430-e4c5-4f3c-b707-c3edc74cb8e6
verifies: [99d14f9e-ffa8-480b-adb7-420d3a14c81d]
---*/
// Target Case, RED until the DO moves the command and the library into the Skill. It observes the built package through its manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binRel, builtRoot, declaration, library, libRel, manifest, run, skillOnly, topLevel } from './support.ts';

test('REQ8: the Skill carries the command and the library', async () => {
  const m = manifest();
  assert.equal(m.name, '@kaihacksai/kaal-guards');
  assert.deepEqual(Object.keys(m.bin ?? {}), ['kaal-guards'], 'the bin name is unchanged');
  assert.ok(binRel()?.startsWith('skills/kaal-guards/scripts/'), 'bin points into the Skill scripts');
  assert.ok(libRel()?.replace(/^\.\//, '').startsWith('skills/kaal-guards/libs/'), 'exports points into the Skill libs');
  assert.ok(!(m.files ?? []).some((f: string) => /^dist(\/|$)/.test(f)), 'files lists no dist');
  const root = builtRoot();
  assert.ok(root, 'the built package holds the command');
  assert.ok(!topLevel(root).includes('dist'), 'the built package has no dist folder');
  assert.ok(topLevel(root).every((f) => !/\.(js|mjs)$/.test(f)), 'no runtime file sits outside skills/');
  // the Skill folder alone is enough: no manifest and no dependency beside it
  const alone = skillOnly(root);
  const help = run(alone, ['help']);
  assert.equal(help.status, 0, 'help works from the Skill folder alone');
  assert.ok(help.stdout.includes('register'), 'and names the commands');
  const lib = await library(alone);
  assert.ok(lib, 'the library loads from the Skill alone');
  const registered = run(alone, ['register', declaration()]);
  assert.ok(registered.result?.detail?.points?.some((p: any) => p.id === 'P1'), 'register answers from the Skill alone');
});
