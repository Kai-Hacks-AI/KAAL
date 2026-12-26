// ---
// id: TC1
// guid: 30a447c1-7e60-439a-86fd-863ce0191ddc
// verifies: [33333333-cccc-4ccc-8ccc-000000000001]
// ---

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('empty string and strings with no letters or digits give the empty string', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('\t\n\r'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('___'), '');
  assert.equal(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>?/`~\\'), '');
});

test('returns text in lower case', () => {
  assert.equal(slugify('Hello'), 'hello');
  assert.equal(slugify('ALLCAPS'), 'allcaps');
  assert.equal(slugify('CamelCaseMixed'), 'camelcasemixed');
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('AZaz'), 'azaz');
});

test('preserves digits alongside letters and alone', () => {
  assert.equal(slugify('123'), '123');
  assert.equal(slugify('09'), '09');
  assert.equal(slugify('Version 2 Release 10'), 'version-2-release-10');
  assert.equal(slugify('2026-12-15'), '2026-12-15');
  assert.equal(slugify('a1b2c3'), 'a1b2c3');
});

test('replaces every run of non-letter, non-digit characters with a single hyphen', () => {
  assert.equal(slugify('foo   bar'), 'foo-bar');
  assert.equal(slugify('one two three four'), 'one-two-three-four');
  assert.equal(slugify('foo---bar'), 'foo-bar');
  assert.equal(slugify('foo_bar__baz'), 'foo-bar-baz');
  assert.equal(slugify('Hello, World! How... are -- you?'), 'hello-world-how-are-you');
  assert.equal(slugify('line1\t\n\rline2'), 'line1-line2');
  assert.equal(slugify('a/b/c'), 'a-b-c');
  assert.equal(slugify('already-a-slug'), 'already-a-slug');
});

test('produces no hyphen at the start or the end', () => {
  assert.equal(slugify('   hello'), 'hello');
  assert.equal(slugify('hello   '), 'hello');
  assert.equal(slugify('---hello'), 'hello');
  assert.equal(slugify('hello---'), 'hello');
  assert.equal(slugify('!@#hello'), 'hello');
  assert.equal(slugify('hello!@#'), 'hello');
  assert.equal(slugify('-hello-'), 'hello');
  assert.equal(slugify('  --Hello, World!--  '), 'hello-world');
  assert.equal(slugify('__foo_bar__'), 'foo-bar');
  assert.equal(slugify('---a---'), 'a');
  assert.equal(slugify('!9!'), '9');
});

test('is pure and idempotent across repeated calls', () => {
  assert.equal(slugify('a b'), 'a-b');
  assert.equal(slugify('a b'), 'a-b');
  assert.equal(slugify(slugify('  Hello, World! 123  ')), 'hello-world-123');
});
