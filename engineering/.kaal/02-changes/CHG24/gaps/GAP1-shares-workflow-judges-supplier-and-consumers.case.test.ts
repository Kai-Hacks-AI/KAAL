/*---
id: TC43
guid: 3b9d0f64-c2e7-4a15-8f68-d41a7e0b5c93
verifies: [a73c5e08-91b4-4f26-8d0a-6be1f3c92d57]
---*/
// Change Case of CHG24: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const file = new URL('../../../wiring/workflows/kaal-shares.yml', import.meta.url);
const y = existsSync(file) ? readFileSync(file, 'utf8') : '';

test('GAP1: SHARES is verified alone, on Linux, only when it changed', () => {
  assert.ok(y, 'kaal-shares.yml is the source of the workflow');
  assert.match(y, /^name: KAAL shares$/m);
  assert.match(y, /name: identify shares change$/m);
  assert.match(y, /name: verify shares$/m);
  assert.match(y, /packages\/kaal-shares/);
  assert.match(y, /verify self/);
  assert.doesNotMatch(y, /windows-latest|macos-latest/, 'SHARES has no operating-system access');
});

test('GAP1: each consumer is found, never named, and judged with the head SHARES', () => {
  assert.match(y, /name: identify shares consumers$/m);
  assert.ok(y.includes('name: verify consumer compatibility (${{ matrix.consumer }})'), 'one row per consumer');
  assert.match(y, /fromJSON\(needs\./, 'the matrix comes from the identify output');
  assert.match(y, /@kaihacksai\/kaal-shares/, 'consumers are the packages declaring this dependency');
  assert.match(y, /verify self/);
  assert.match(y, /GITHUB_STEP_SUMMARY/);
  for (const w of ['pinned', 'candidate', 'bundled', 'Failed']) assert.match(y, new RegExp(w), 'the summary shows ' + w);
  assert.doesNotMatch(y, /kaal-guides|kaal-hosts|kaal-tests/, 'no consumer name is written in');
});

test('GAP1: the candidate is prepared once, as the gate: verify rows wait for it and do not run without it', () => {
  assert.match(y, /name: prepare shares$/m);
  assert.equal((y.match(/needs: \[?[^\n]*prepare-shares/g) ?? []).length >= 2, true, 'verify shares and the consumer matrix wait for prepare');
  assert.doesNotMatch(y, /if: always\(\)/, 'a failed prepare stops the rows');
});

test('GAP1: the deployed consumer is judged with the candidate actually bundled, bound to its digest', () => {
  assert.match(y, /bundled/i, 'the candidate is bundled into the consumer');
  assert.match(y, /sha512|digest/i, 'evidence is bound to the candidate artifact digest');
  assert.match(y, /bundled[^\n]*(digest|sha512)|(digest|sha512)[^\n]*bundled/i, 'the bundled supplier digest is compared with the candidate');
});

test('GAP1: nothing changed means skipped, and nothing is widened', () => {
  assert.equal((y.match(/if: needs\.[\w-]+\.outputs\.\w+ (==|!=) /g) ?? []).length >= 2, true);
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|secrets\./);
});
