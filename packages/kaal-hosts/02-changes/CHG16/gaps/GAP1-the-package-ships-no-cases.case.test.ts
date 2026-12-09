/*---
id: TC53
guid: 3cff20a0-a9be-4607-944d-2fe7d58f62dc
verifies: [866c6b0f-a394-438e-94b5-fb72ef018b9b]
---*/
// Change Case of CHG16: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));

test('TC53 verifies GAP1: the shipped files hold more than the library and its guidance', () => {
  const shipped: string[] = pkg.files;
  assert.ok(shipped.some((entry) => entry !== 'dist/' && entry !== 'AGENTS.md'), 'files lists the Cases');
});
