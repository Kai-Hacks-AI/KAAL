/*---
id: T-G9
guid: 05a3316a-d414-4c4e-a806-6872b6f4bf84
verifies: [d7108a94-1b33-4d63-9392-019dc3fff5de]
---*/
// Change Case of C3: it tests the delta itself and dies with the Change. It does not run any target Case.
import assert from 'node:assert/strict';
import { dirname } from 'node:path';
import { test } from 'node:test';
import { elements, own } from '../../../11-requirements/test-cases/conformance.ts';

test('G9 is closed: every requirement Case sits beside every target it verifies', () => {
  const els = elements(own);
  const where = new Map(els.map((e) => [String(e.meta.guid), dirname(e.path)]));
  const apart = els.filter((c) => c.kind === 'case' && !c.rel.startsWith('02-changes/')).filter((c) => {
    const t = (Array.isArray(c.meta.verifies) ? c.meta.verifies : [String(c.meta.verifies ?? '')]).filter((g) => where.has(g));
    return t.length > 0 && !t.every((g) => where.get(g) === dirname(c.path));
  });
  assert.deepEqual(apart.map((c) => c.rel), []);
});
