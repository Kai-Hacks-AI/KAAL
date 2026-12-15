import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../impl/slugify.mjs';

test('REQ1: exports slugify function', () => {
  assert.equal(typeof slugify, 'function');
});

test('REQ1: empty string gives empty string', () => {
  assert.equal(slugify(''), '');
});

test('REQ1: strings containing only non-alphanumeric characters give empty string', () => {
  assert.equal(slugify(' '), '');
  assert.equal(slugify('   \t\n\r  '), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('_'), '');
  assert.equal(slugify('___'), '');
  assert.equal(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>?/\\`~'), '');
});

test('REQ1: converts letters to lower case and preserves ASCII letters and digits', () => {
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('A'), 'a');
  assert.equal(slugify('z'), 'z');
  assert.equal(slugify('Z'), 'z');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('9'), '9');
  assert.equal(slugify('UPPERCASE'), 'uppercase');
  assert.equal(slugify('CamelCaseTitle'), 'camelcasetitle');
  assert.equal(slugify('azAZ09'), 'azaz09');
  assert.equal(slugify('Version2Release09'), 'version2release09');
});

test('REQ1: replaces every run of non-letter/non-digit characters with a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('a-b'), 'a-b');
  assert.equal(slugify('a---b'), 'a-b');
  assert.equal(slugify('foo_bar'), 'foo-bar');
  assert.equal(slugify('foo___bar'), 'foo-bar');
  assert.equal(slugify('one two three four'), 'one-two-three-four');
  assert.equal(slugify('a!@#b$%^c&*(d'), 'a-b-c-d');
  assert.equal(slugify('line1\nline2\tline3\r\nline4'), 'line1-line2-line3-line4');
  assert.equal(slugify('a/0:9@A[Z`a{z'), 'a-0-9-a-z-a-z');
});

test('REQ1: removes hyphens at the start and end', () => {
  assert.equal(slugify('-hello'), 'hello');
  assert.equal(slugify('---hello'), 'hello');
  assert.equal(slugify('hello-'), 'hello');
  assert.equal(slugify('hello---'), 'hello');
  assert.equal(slugify('-hello-world-'), 'hello-world');
  assert.equal(slugify('  --Hello, World!--  '), 'hello-world');
  assert.equal(slugify('...Item 42...'), 'item-42');
  assert.equal(slugify('_leading_and_trailing_'), 'leading-and-trailing');
});

test('REQ1: already normalized slugs are unchanged', () => {
  assert.equal(slugify('already-a-valid-slug-123'), 'already-a-valid-slug-123');
});
