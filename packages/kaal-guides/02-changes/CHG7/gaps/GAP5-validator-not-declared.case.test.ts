/*---
id: TC36
guid: ecf583d4-ec27-409f-a951-ecdc87afbf7d
verifies: [8996200e-24f2-44e8-96f3-e85faab281e9]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', '..', 'package.json'), 'utf8'));

test('GAP5: the manifest declares the validator with an exact version, as a tool and not as a dependency', () => {
  const tool = pkg.kaalTools?.agentskills;
  assert.ok(tool, 'kaalTools.agentskills is declared');
  assert.match(tool.version ?? '', /^\d+\.\d+\.\d+$/, 'the version is exact, not a range');
  assert.ok(typeof tool.source === 'string' && tool.source.length > 0, 'the declaration says where the tool comes from');
  for (const group of ['dependencies', 'devDependencies', 'bundleDependencies', 'optionalDependencies']) {
    const names = Array.isArray(pkg[group]) ? pkg[group] : Object.keys(pkg[group] ?? {});
    assert.ok(!names.some((name: string) => /agentskills|skills-ref/.test(name)), `the validator is not in ${group}`);
  }
});
