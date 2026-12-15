/*---
id: TC1
guid: 3cbefbd0-236d-4be4-8398-8d5a39b95165
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---*/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../impl/slugify.mjs';

test('exports slugify as a function', () => {
  assert.equal(typeof slugify, 'function');
});

test('returns text in lower case while preserving letters and digits', () => {
  assert.equal(slugify('Hello'), 'hello');
  assert.equal(slugify('HELLO'), 'hello');
  assert.equal(slugify('CamelCaseString'), 'camelcasestring');
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('Z'), 'z');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('9'), '9');
  assert.equal(slugify('0123456789'), '0123456789');
  assert.equal(slugify('v2Beta1'), 'v2beta1');
  assert.equal(slugify('azAZ09'), 'azaz09');
});

test('replaces every run of non-letter non-digit characters with a single hyphen', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('one two three'), 'one-two-three');
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('hello, world!'), 'hello-world');
  assert.equal(slugify('foo-bar'), 'foo-bar');
  assert.equal(slugify('a---b'), 'a-b');
  assert.equal(slugify('a - - b'), 'a-b');
  assert.equal(slugify('foo_bar'), 'foo-bar');
  assert.equal(slugify('foo.bar/baz:qux'), 'foo-bar-baz-qux');
  assert.equal(slugify('a!@#$%^&*()b'), 'a-b');
  assert.equal(slugify('[a+b]=c'), 'a-b-c');
  assert.equal(slugify('a\\b'), 'a-b');
  assert.equal(slugify('Section 42: Intro'), 'section-42-intro');
  assert.equal(slugify('2026/12/15'), '2026-12-15');
  assert.equal(slugify('line1\nline2\r\nline3\t4'), 'line1-line2-line3-4');
  assert.equal(slugify('already-a-valid-slug-123'), 'already-a-valid-slug-123');
});

test('has no hyphen at the start or the end', () => {
  assert.equal(slugify('  hello'), 'hello');
  assert.equal(slugify('hello  '), 'hello');
  assert.equal(slugify('  hello world  '), 'hello-world');
  assert.equal(slugify('-hello-'), 'hello');
  assert.equal(slugify('---hello---'), 'hello');
  assert.equal(slugify('!hello!'), 'hello');
  assert.equal(slugify('  --Hello, World!--  '), 'hello-world');
  assert.equal(slugify('...a!!b...'), 'a-b');
  assert.equal(slugify('__foo__bar__'), 'foo-bar');
});

test('returns the empty string for the empty string and inputs without letters or digits', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify(' '), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('_'), '');
  assert.equal(slugify('!@#$%^&*()'), '');
  assert.equal(slugify('\t\n\r '), '');
});
