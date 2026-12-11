/*---
id: TC34
guid: 153102f4-cb5a-4ea8-8081-a39c31e3db73
verifies: [3d7804ca-b72d-4809-9048-df43a969594e]
---*/
// Change Case of GAP1: the build declares the Skill and the source-folder entry the build replaces is gone from files.
// RED at PLAN: the build declares no Skill yet (CHG8).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: the Skill is declared and shipped from the build, not from its source folder', () => {
  const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
  assert.ok(manifest.kaalBuild?.skill?.name, 'kaalBuild.skill is declared');
  assert.ok(!(manifest.files as string[]).some((entry) => entry.startsWith('13-source/skill')), 'the source folder is not shipped');
});
