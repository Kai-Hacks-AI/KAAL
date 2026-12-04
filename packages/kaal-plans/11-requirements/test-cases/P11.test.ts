/*---
id: P11
guid: 9b217c39-82ca-4927-b32e-4c492c049ec6
verifies: [2294a123-7728-4f50-b160-c95740135772]
---*/
// requirement Cases test only through the public interface: they neither import nor name a path under 13-source
// RED at PLAN: P4, P5, P6 and P8 reach 13-source by path (G10).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { elements, own } from './conformance.ts';

test('P11: requirement Cases do not reach the internals', () => {
  const reach = elements(own).filter((c) => c.kind === 'case' && !c.rel.startsWith('02-changes/')).flatMap((c) => {
    const text = readFileSync(c.path, 'utf8');
    return /13-source/.test(text) || /import\s*\{[^}]*\bstandard\b[^}]*\}/.test(text) ? [`${c.rel} reaches 13-source`] : [];
  });
  assert.deepEqual(reach, []);
});
