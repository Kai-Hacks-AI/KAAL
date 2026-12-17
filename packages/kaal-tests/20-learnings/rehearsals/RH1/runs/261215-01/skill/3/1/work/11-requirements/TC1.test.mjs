/*
---
id: TC1
guid: a7e4c1d2-9b3f-4e6a-8c5d-1f2a3b4c5d6e
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---
*/

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('REQ1: empty string returns empty string', () => {
  assert.equal(slugify(''), '');
});

test('REQ1: converts letters to lower case and preserves letters and digits', () => {
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('HELLO'), 'hello');
  assert.equal(slugify('aAzZ09'), 'aazz09');
  assert.equal(slugify('CamelCase123'), 'camelcase123');
  assert.equal(slugify('12345'), '12345');
  assert.equal(slugify('already-a-slug'), 'already-a-slug');
});

test('REQ1: replaces single non-letter/non-digit characters with a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('foo_bar'), 'foo-bar');
  assert.equal(slugify('FOO_BAR'), 'foo-bar');
  assert.equal(slugify('a.b/c:d'), 'a-b-c-d');
  assert.equal(slugify("it's a test"), 'it-s-a-test');
  assert.equal(slugify('v2 release 10'), 'v2-release-10');
});

test('REQ1: collapses every run of non-letter/non-digit characters into a single hyphen', () => {
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('a---b'), 'a-b');
  assert.equal(slugify('a, b!? c'), 'a-b-c');
  assert.equal(slugify('a - _ / b'), 'a-b');
  assert.equal(slugify('one\t\ntwo\r\nthree'), 'one-two-three');
  assert.equal(slugify('one two three four'), 'one-two-three-four');
});

test('REQ1: produces no hyphen at the start or the end', () => {
  assert.equal(slugify('-hello'), 'hello');
  assert.equal(slugify('hello-'), 'hello');
  assert.equal(slugify('-hello-'), 'hello');
  assert.equal(slugify('---hello---'), 'hello');
  assert.equal(slugify('  hello  '), 'hello');
  assert.equal(slugify('!@#hello$%^'), 'hello');
  assert.equal(slugify('  --Hello, World!--  '), 'hello-world');
  assert.equal(slugify('__foo__bar__'), 'foo-bar');
});

test('REQ1: strings with only non-letter/non-digit characters return empty string', () => {
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('\t\n'), '');
  assert.equal(slugify('!@#$%^&*()_+'), '');
});
