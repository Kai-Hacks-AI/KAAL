/*---
id: TC313
guid: bd6e3e24-653b-4eb6-a901-d37b927bd145
verifies: [14c08572-4262-4c6e-96a3-ec30aa651408]
---*/
// Target Case, RED until the DO moves the command and the library into the Skill. It observes the built package through its manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { binRel, builtRoot, library, libRel, manifest, run, skillOnly, topLevel } from './support.ts';

test('REQ12: the Skill carries the command and the library', async () => {
  const m = manifest();
  assert.equal(m.name, '@kaihacksai/kaal-shares');
  assert.deepEqual(Object.keys(m.bin ?? {}), ['kaal-shares'], 'the bin name is unchanged');
  assert.ok(binRel()?.startsWith('skills/kaal-shares/scripts/'), 'bin points into the Skill scripts');
  assert.ok(libRel()?.replace(/^\.\//, '').startsWith('skills/kaal-shares/libs/'), 'exports points into the Skill libs');
  assert.ok(!(m.files ?? []).some((f: string) => /^dist(\/|$)/.test(f)), 'files lists no dist');
  const root = builtRoot();
  assert.ok(root, 'the built package holds the command');
  assert.ok(!topLevel(root).includes('dist'), 'the built package has no dist folder');
  assert.ok(topLevel(root).every((f) => !/\.(js|mjs)$/.test(f)), 'no runtime file sits outside skills/');
  // the Skill folder alone is enough: no root manifest, nothing else of the package
  const alone = skillOnly(root);
  assert.ok(!existsSync(join(alone, 'package.json')), 'the copy holds no root manifest');
  const help = run(alone, ['help']);
  assert.equal(help.status, 0, 'help works from the Skill alone');
  const s = await library(alone);
  assert.ok(s, 'the library loads from the Skill alone');
  const result = s.createResult({ tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' });
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const verified = spawnSync(process.execPath, [join(alone, binRel() ?? 'missing'), 'verify', 'result'], { input: s.serialize(result), encoding: 'utf8', env });
  assert.equal(verified.status, 0, 'verify result works from the Skill alone, on standard input');
});
