/*---
id: TC37
guid: 279baa98-c98e-4fbe-868b-9a03ec2adafd
verifies: [443eeaaf-54ba-4196-9626-f837ceae1daf]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { buildBoots, install, run } from './fixtures/boots-build.ts';
import { cpSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

test('TC37 verifies REQ12: the BOOTS command is a script of its Skill', context => {
  const { work, tarball } = buildBoots(context);
  const consumer = join(mkdtempSync(join(tmpdir(), 'kaal-boots-tc37-')), 'consumer');
  install(consumer, work, [tarball]);
  const root = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.bin?.kaal, 'skills/kaal-boots/scripts/kaal.js');
  assert.ok(existsSync(join(root, 'skills', 'kaal-boots', 'scripts', 'kaal.js')), 'the command is a script of the Skill');
  assert.ok(!existsSync(join(root, 'dist', 'kaal.js')), 'dist carries no entry point');
  run(process.execPath, [join(root, manifest.bin.kaal), 'help'], consumer);
  // Skill-only portability: the Skill folder copied alone still runs.
  const alone = join(mkdtempSync(join(tmpdir(), 'kaal-boots-tc37-skill-')), 'kaal-boots');
  cpSync(join(root, 'skills', 'kaal-boots'), alone, { recursive: true });
  run(process.execPath, [join(alone, 'scripts', 'kaal.js'), 'help'], dirname(alone));
});
