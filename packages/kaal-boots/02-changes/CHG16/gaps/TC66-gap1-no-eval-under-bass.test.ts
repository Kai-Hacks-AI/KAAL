/*---
id: TC66
guid: 6d6ad7c0-2af7-4bf3-b4f6-50c59d7e187c
verifies: [f9d278bf-b1d9-4a4b-9ed8-d326972a7d69]
---*/
// Change Case of CHG16: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const rh3 = fileURLToPath(new URL('../../../20-learnings/rehearsals/RH3/', import.meta.url));

// The standard itself is judged by GUIDES (`verify eval --definition`, BLK1). This Case reads only that BOOTS holds the definition:
// the two files, and the four arms in order. It restates no other rule of the standard.
test('TC66 verifies GAP1: BOOTS holds an RH3 eval definition with the four BASS arms', () => {
  assert.ok(existsSync(rh3 + 'RH3.md') && existsSync(rh3 + 'evals.json'), 'RH3 holds evals.json and RH3.md');
  const definition = JSON.parse(readFileSync(rh3 + 'evals.json', 'utf8'));
  assert.deepEqual(definition.kaal?.arms?.map((arm: { id: string }) => arm.id), ['bare', 'agents', 'skill', 'script']);
});
