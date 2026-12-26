/*---
id: TC1
guid: 99f1fd76-b263-41c7-b705-f9b4bc293990
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('exports slugify as a function', () => {
  assert.equal(typeof slugify, 'function');
});

test('returns empty string for empty input and non-alphanumeric-only inputs', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify(' '), '');
  assert.equal(slugify('   \t\r\n  '), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('_'), '');
  assert.equal(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`\\'), '');
});

test('lowercases all letters and preserves all digits', () => {
  assert.equal(slugify('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnopqrstuvwxyz');
  assert.equal(slugify('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'abcdefghijklmnopqrstuvwxyz');
  assert.equal(slugify('0123456789'), '0123456789');
  assert.equal(slugify('HelloWorld123'), 'helloworld123');
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('Z'), 'z');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('9'), '9');
});

test('replaces every run of non-letter, non-digit characters with a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('Hello    World'), 'hello-world');
  assert.equal(slugify('Hello, world! How are you?'), 'hello-world-how-are-you');
  assert.equal(slugify('foo_bar_baz'), 'foo-bar-baz');
  assert.equal(slugify('foo--bar---baz'), 'foo-bar-baz');
  assert.equal(slugify('a -.- b\t\nc'), 'a-b-c');
  assert.equal(slugify('v2 / 2026: beta-3'), 'v2-2026-beta-3');
  assert.equal(slugify('a/0:9@A[Z`a{z'), 'a-0-9-a-z-a-z');
});

test('produces no hyphen at the start or end', () => {
  assert.equal(slugify(' hello'), 'hello');
  assert.equal(slugify('hello '), 'hello');
  assert.equal(slugify('  hello world  '), 'hello-world');
  assert.equal(slugify('-hello-'), 'hello');
  assert.equal(slugify('---Hello, World!---'), 'hello-world');
  assert.equal(slugify('!a!'), 'a');
  assert.equal(slugify('  -a-  '), 'a');
  assert.equal(slugify('!@#foo_bar$%^'), 'foo-bar');
  assert.equal(slugify('__123__456__'), '123-456');
});

test('preserves already-slugified strings and is idempotent', () => {
  const inputs = [
    '',
    'already-a-slug',
    'release-0-0-1-rc-0',
    '  --Hello, World! 2026--  ',
    '___',
  ];
  for (const input of inputs) {
    const first = slugify(input);
    assert.equal(slugify(first), first);
  }
  assert.equal(slugify('already-a-slug'), 'already-a-slug');
  assert.equal(slugify('release-0-0-1-rc-0'), 'release-0-0-1-rc-0');
});
