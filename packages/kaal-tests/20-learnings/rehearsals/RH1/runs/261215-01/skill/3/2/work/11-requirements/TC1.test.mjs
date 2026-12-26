/*
---
id: TC1
guid: b2a98336-4a72-4d45-85f4-53e517cbae82
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---
*/

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('slugify is exported as a function', () => {
  assert.equal(typeof slugify, 'function');
});

test('empty string and inputs with no letters or digits return the empty string', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('-'), '');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('\t\n\r '), '');
  assert.equal(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>?/`~\\'), '');
});

test('letters are returned in lower case and digits are preserved', () => {
  assert.equal(slugify('hello'), 'hello');
  assert.equal(slugify('HELLO'), 'hello');
  assert.equal(slugify('HelloWorld'), 'helloworld');
  assert.equal(slugify('aAzZ'), 'aazz');
  assert.equal(slugify('0123456789'), '0123456789');
  assert.equal(slugify('0'), '0');
  assert.equal(slugify('a'), 'a');
  assert.equal(slugify('Z'), 'z');
  assert.equal(slugify('Release 2 Version 10'), 'release-2-version-10');
  assert.equal(slugify('1st Place 2nd'), '1st-place-2nd');
});

test('non-alphanumeric characters and runs are replaced by a single hyphen', () => {
  assert.equal(slugify('hello world'), 'hello-world');
  assert.equal(slugify('Hello WORLD'), 'hello-world');
  assert.equal(slugify('hello-world'), 'hello-world');
  assert.equal(slugify('hello_world'), 'hello-world');
  assert.equal(slugify('hello.world'), 'hello-world');
  assert.equal(slugify("don't stop"), 'don-t-stop');
  assert.equal(slugify('a/b\\c:d;e,f'), 'a-b-c-d-e-f');
  assert.equal(slugify('a\tb\nc\rd'), 'a-b-c-d');
  assert.equal(slugify('hello   world'), 'hello-world');
  assert.equal(slugify('hello---world'), 'hello-world');
  assert.equal(slugify('hello___world'), 'hello-world');
  assert.equal(slugify('hello, --- world!! test'), 'hello-world-test');
  assert.equal(slugify('a   b --- c ... d'), 'a-b-c-d');
});

test('no hyphen appears at the start or the end', () => {
  assert.equal(slugify('-hello'), 'hello');
  assert.equal(slugify('---hello'), 'hello');
  assert.equal(slugify('   hello'), 'hello');
  assert.equal(slugify('!@#hello'), 'hello');
  assert.equal(slugify('hello-'), 'hello');
  assert.equal(slugify('hello---'), 'hello');
  assert.equal(slugify('hello   '), 'hello');
  assert.equal(slugify('hello!@#'), 'hello');
  assert.equal(slugify('--Hello, World!--'), 'hello-world');
  assert.equal(slugify('  -  Hello  World  -  '), 'hello-world');
  assert.equal(slugify('...foo---bar...'), 'foo-bar');
  assert.equal(slugify('--a--b--'), 'a-b');
  assert.equal(slugify('--123--'), '123');
});

test('ASCII boundaries around letters and digits are handled accurately', () => {
  assert.equal(slugify('0/9:0'), '0-9-0');
  assert.equal(slugify('A@Z[A'), 'a-z-a');
  assert.equal(slugify('a`z{a'), 'a-z-a');
  assert.equal(slugify('/:@[`{'), '');
  assert.equal(slugify('already-a-valid-slug-123'), 'already-a-valid-slug-123');
});
