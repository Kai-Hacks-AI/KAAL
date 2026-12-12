/*---
id: TC40
guid: 3c1cd17d-2572-45f6-9ee7-847b97ea3182
verifies: [1f71c180-8961-461a-a2df-8ec100601bdc]
---*/
// Change Case of GAP1: the build declares a consumer AGENTS.md.
// RED at PLAN: no consumer AGENTS.md is declared yet (CHG10).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: kaalBuild.agents.source is declared', () => {
  const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
  assert.ok(manifest.kaalBuild?.agents?.source);
});
