/*---
id: P10
guid: 06ed8669-44f9-437e-9f3a-22a2dba5fd47
verifies: [00c2ded3-731a-4e50-aa24-a3c55628d9ac]
---*/
// every requirement Case sits in the same folder as every requirement it verifies
// RED at PLAN: the requirement Cases are all in 11-requirements/test-cases/ (G9).
import assert from 'node:assert/strict';
import { dirname } from 'node:path';
import { test } from 'node:test';
import { elements, own } from './conformance.ts';

test('P10: requirement Cases sit beside every requirement they verify', () => {
  const els = elements(own);
  const where = new Map(els.map((e) => [String(e.meta.guid), dirname(e.path)]));
  const apart = els.filter((c) => c.kind === 'case' && !c.rel.startsWith('02-changes/')).flatMap((c) => {
    const t = (Array.isArray(c.meta.verifies) ? c.meta.verifies : [String(c.meta.verifies ?? '')]).filter((g) => where.has(g));
    return t.length && !t.every((g) => where.get(g) === dirname(c.path)) ? [`${c.rel} is not beside every target it verifies`] : [];
  });
  assert.deepEqual(apart, []);
});
