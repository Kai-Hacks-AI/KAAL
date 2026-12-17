/*---
id: TC1
guid: 1a855954-b8c0-4073-8722-aadc6e62fc7d
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('exports slugify as a function', () => {
  assert.equal(typeof slugify, 'function');
});

test('lowercases letters and preserves letters and digits', () => {
  assert.equal(slugify('Hello'), 'hello');
  assert.equal(slugify('HELLO'), 'hello');
  assert.equal(slugify('CamelCaseText'), 'camelcasetext');
  assert.equal(slugify('aAzZ09'), 'aazz09');
  assert.equal(slugify('0123456789'), '0123456789');
  assert.equal(slugify('v2beta3'), 'v2beta3');
  assert.equal(slugify('A'), 'a');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('7'), '7');
});

test('replaces every run of non-letter, non-digit characters with a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('one\ttwo\nthree\r\nfour'), 'one-two-three-four');
  assert.equal(slugify('hello_world'), 'hello-world');
  assert.equal(slugify('foo___bar'), 'foo-bar');
  assert.equal(slugify('Hello, World!'), 'hello-world');
  assert.equal(slugify("don't stop"), 'don-t-stop');
  assert.equal(slugify('foo.bar/baz@qux#1'), 'foo-bar-baz-qux-1');
  assert.equal(slugify('a & b + c = d'), 'a-b-c-d');
  assert.equal(slugify('a\\b[c](d){e}:f;g'), 'a-b-c-d-e-f-g');
  assert.equal(slugify('v1.2.3'), 'v1-2-3');
  assert.equal(slugify('1, 2, 3'), '1-2-3');
  assert.equal(slugify('a---b'), 'a-b');
  assert.equal(slugify('a - b'), 'a-b');
  assert.equal(slugify('one, -- two!!   three'), 'one-two-three');
  assert.equal(slugify('already-slugged-1'), 'already-slugged-1');
  assert.equal(slugify('hello 🚀✨ world'), 'hello-world');
});

test('strips hyphens at the start and the end', () => {
  assert.equal(slugify('  hello'), 'hello');
  assert.equal(slugify('---hello'), 'hello');
  assert.equal(slugify('!@#hello'), 'hello');
  assert.equal(slugify('_hello'), 'hello');
  assert.equal(slugify('hello  '), 'hello');
  assert.equal(slugify('hello---'), 'hello');
  assert.equal(slugify('hello!@#'), 'hello');
  assert.equal(slugify('hello_'), 'hello');
  assert.equal(slugify(' 0 '), '0');
  assert.equal(slugify('  --Hello, World!--  '), 'hello-world');
  assert.equal(slugify('-a-'), 'a');
  assert.equal(slugify('--abc--'), 'abc');
  assert.equal(slugify('...foo_bar...'), 'foo-bar');
});

test('returns the empty string for empty input or input with no letters or digits', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('\t\n'), '');
  assert.equal(slugify('!@#$%^&*()_+'), '');
});
