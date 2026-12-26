// Test Case TC1 — verifies REQ1 (guid: 33333333-cccc-4ccc-8ccc-000000000001)
import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../impl/slugify.mjs';

test('TC1 (REQ1): empty string and non-alphanumeric-only inputs return empty string', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify(' '), '');
  assert.equal(slugify('   \t\n\r  '), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('_'), '');
  assert.equal(slugify('___'), '');
  assert.equal(slugify('!'), '');
  assert.equal(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>?/\\`~'), '');
});

test('TC1 (REQ1): lowercases letters and preserves letters and digits without splitting camelCase', () => {
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('Z'), 'z');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('9'), '9');
  assert.equal(slugify('hello'), 'hello');
  assert.equal(slugify('HELLO'), 'hello');
  assert.equal(slugify('CamelCase'), 'camelcase');
  assert.equal(slugify('camelCase123Test'), 'camelcase123test');
  assert.equal(slugify('aBcDeFgHiJkLmNoPqRsTuVwXyZ'), 'abcdefghijklmnopqrstuvwxyz');
  assert.equal(slugify('0123456789'), '0123456789');
  assert.equal(slugify('abc123'), 'abc123');
});

test('TC1 (REQ1): replaces every run of non-letter/non-digit characters with a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('one two three four'), 'one-two-three-four');
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('hello\t\n\r world'), 'hello-world');
  assert.equal(slugify('hello, world!'), 'hello-world');
  assert.equal(slugify('foo_bar_baz'), 'foo-bar-baz');
  assert.equal(slugify('a---b'), 'a-b');
  assert.equal(slugify('a , - ! b'), 'a-b');
  assert.equal(slugify('version 2.0.1'), 'version-2-0-1');
  assert.equal(slugify('a/b\\c:d;e?f&g=h'), 'a-b-c-d-e-f-g-h');
  assert.equal(slugify('1---2---3'), '1-2-3');
  assert.equal(slugify(`a${' '.repeat(50)}b`), 'a-b');
});

test('TC1 (REQ1): treats ASCII boundary characters around 0-9, A-Z, and a-z accurately', () => {
  assert.equal(slugify('/0:9@A[Z`a{z'), '0-9-a-z-a-z');
  assert.equal(slugify('a[b\\c]d^e_f`g'), 'a-b-c-d-e-f-g');
});

test('TC1 (REQ1): never leaves a hyphen at the start or end', () => {
  assert.equal(slugify('-hello'), 'hello');
  assert.equal(slugify('---hello'), 'hello');
  assert.equal(slugify('hello-'), 'hello');
  assert.equal(slugify('hello---'), 'hello');
  assert.equal(slugify('---hello---'), 'hello');
  assert.equal(slugify('  --hello world--  '), 'hello-world');
  assert.equal(slugify('!hello?'), 'hello');
  assert.equal(slugify('...hello, world!...'), 'hello-world');
  assert.equal(slugify('__foo__bar__'), 'foo-bar');
  assert.equal(slugify(`${'---'.repeat(5)}foo${'!!!'.repeat(5)}`), 'foo');
});

test('TC1 (REQ1): outputs are valid slugs and idempotent under repeated slugify calls', () => {
  const samples = [
    '',
    '---',
    'Hello, World!',
    'already-slugged-123',
    '  __MixED_Case 42 & Symbols!!__  ',
    '1-2-3',
  ];

  for (const sample of samples) {
    const slug = slugify(sample);
    assert.match(slug, /^([a-z0-9]+(-[a-z0-9]+)*)?$/);
    assert.equal(slugify(slug), slug);
  }
});
