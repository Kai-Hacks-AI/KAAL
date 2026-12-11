/*---
id: TC41
guid: 3eeb5d98-8aa8-4fcc-8046-268debf3bf54
verifies: [a554d0ff-9f63-4d40-b220-97018f6b5b43]
---*/
// Change Test Case of CHG14: it verifies the delta of GAP1 directly and dies with the Change. It runs no other Test Case.
// Delta: RH2 exists as a four-arm definition where RH1 was a two-arm stub.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const base = join(import.meta.dirname, '..', '..', '..', '20-learnings', 'rehearsals');
test('TC41: RH2 climbs the four BASS arms and the old RH1 stub is left as history', () => {
  const d = JSON.parse(readFileSync(join(base, 'RH2', 'evals.json'), 'utf8'));
  assert.deepEqual(d.kaal.arms.map((a: { id: string }) => a.id), ['bare', 'agents', 'skill', 'script']);
  assert.ok(existsSync(join(base, 'RH1', 'evals.json')));
});

// The empty runs folder is a condition of this definition-only Change, not a product requirement: it dies with the Change.
test('TC41: this Change makes no run, so runs/ of RH2 holds none', () => {
  assert.deepEqual(readdirSync(join(base, 'RH2', 'runs')).filter((n) => n !== '.gitkeep'), []);
});
