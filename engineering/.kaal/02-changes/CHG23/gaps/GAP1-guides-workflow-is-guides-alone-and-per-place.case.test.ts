/*---
id: TC42
guid: d4a91e27-85fb-4c06-a3b9-1e7c52f0968d
verifies: [0f3d7b4c-6a29-4e81-b5c3-92a1d8e60f47]
---*/
// Change Case of CHG23: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP1: GUIDES is verified with nothing but GUIDES', () => {
  assert.match(y, /name: identify guides change$/m);
  assert.match(y, /name: verify guides$/m);
  assert.match(y, /npm run build/);
  assert.match(y, /npm test/);
  assert.doesNotMatch(y, /kaal-shares|kaal-tests|BASE_SHA|observer/i, 'no supplier is placed or observed');
  assert.match(y, /name: prepare guides$/m, 'the one GUIDES artifact is made once, as the gate');
  assert.match(y, /kaal-guides verify self/, 'the installed self test runs from the prepared tarball');
  assert.match(y, /needs: \[?[^\n]*prepare-guides/, 'everything after prepare waits for it');
  assert.doesNotMatch(y, /if: always\(\)/, 'a failed prepare stops the rows');
});

test('GAP1: each place has its identify job and its dynamic matrix, with no Skill names written', () => {
  for (const place of ['.kaal', '.claude', '.agents']) {
    assert.ok(y.includes(`name: identify ${place} skill change`), place + ' identify');
    assert.ok(y.includes(`name: verify ${place} skill (\${{ matrix.skill }})`), place + ' matrix');
    assert.ok(y.includes(`${place}/skills`), place + ' folder');
  }
  assert.equal((y.match(/fromJSON\(needs\./g) ?? []).length, 3, 'three matrices from the identify outputs');
  assert.match(y, /kaal-guides verify skill/);
  assert.equal((y.match(/if: needs\.[\w-]+\.outputs\.\w+ != '\[\]'/g) ?? []).length, 3, 'nothing changed is skipped');
});

test('GAP1: nothing widened', () => {
  assert.match(y, /^name: KAAL guides$/m);
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true/);
  assert.doesNotMatch(y, /secrets\.|write/);
});

test('GAP1: removed Skills are not verified, surviving changed ones are', () => {
  assert.match(y, /test -d [^\n]*skills\//, 'every changed path counts, so partial deletions list the Skill, but only when its folder survives at the head');
});
