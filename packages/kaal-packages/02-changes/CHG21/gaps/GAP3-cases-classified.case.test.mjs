/*---
id: TC53
guid: 874a1113-044a-4850-b731-fa875d761af1
verifies: [bdf5485f-80f0-4642-9f40-fcd5babec006]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { classification, caseFiles, packageRoot } from '../../../11-requirements/fixtures/suite.mjs';

test('TC53 verifies CHG21/GAP3: every Case file is classified once and a fast file builds nothing', () => {
  const { fast, slow } = classification();
  const listed = [...fast, ...slow];
  assert.equal(new Set(listed).size, listed.length, 'no file is listed twice');
  assert.deepEqual([...listed].sort(), caseFiles().sort(), 'every Case file is listed, and only those');
  for (const file of fast) {
    const text = readFileSync(new URL(file, packageRoot), 'utf8');
    assert.ok(!/fixtures\/pick-pack\.mjs/.test(text), `${file} is fast and must not import the build fixture`);
    assert.ok(!/\bnpm\b/.test(text.replace(/\/\*[\s\S]*?\*\//, '')), `${file} is fast and must not start npm`);
  }
  assert.match(JSON.parse(readFileSync(new URL('package.json', packageRoot), 'utf8')).scripts?.['test:fast'] ?? '', /node --test/);
});
