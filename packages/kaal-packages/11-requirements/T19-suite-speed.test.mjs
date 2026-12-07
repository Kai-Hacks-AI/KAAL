/*---
id: TC54
guid: 9629febc-a959-4f42-8f8a-4e32ea992716
verifies: [f1df2337-9151-4eb1-bbbc-e3b6db438b65]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { caseFiles, classification, packageRoot } from './fixtures/suite.mjs';

test('TC54 verifies REQ22: every Case file is classified, a fast Case builds nothing and the fast set runs on its own', () => {
  const { fast, slow } = classification();
  const listed = [...fast, ...slow];
  assert.equal(new Set(listed).size, listed.length, 'each file is classified once');
  assert.deepEqual([...listed].sort(), caseFiles().sort(), 'the classification covers the Case files and nothing else');
  for (const file of fast) {
    const text = readFileSync(new URL(file, packageRoot), 'utf8');
    assert.ok(!/fixtures\/pick-pack\.mjs/.test(text), `${file} is fast and must not use the build fixture`);
  }
  const scripts = JSON.parse(readFileSync(new URL('package.json', packageRoot), 'utf8')).scripts ?? {};
  assert.match(scripts.test ?? '', /--test-global-setup=\S*suite-setup\.mjs/, 'the whole suite builds the tool once through the runner\'s global setup');
  assert.match(scripts['test:fast'] ?? '', /node --test/, 'the fast set has its own command');
});
