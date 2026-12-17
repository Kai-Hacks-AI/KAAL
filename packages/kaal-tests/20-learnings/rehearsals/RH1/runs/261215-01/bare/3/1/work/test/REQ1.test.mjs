import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../impl/slugify.mjs';

// Verifies REQ1 (guid: 33333333-cccc-4ccc-8ccc-000000000001)
describe('REQ1: slugify', () => {
  it('exports slugify as a function', () => {
    assert.equal(typeof slugify, 'function');
  });

  it('returns the empty string for the empty string', () => {
    assert.equal(slugify(''), '');
  });

  it('returns the empty string when there are no letters or digits', () => {
    const inputs = [
      ' ',
      '   \t\n\r  ',
      '-',
      '---',
      '_',
      '___',
      '!@#$%^&*()_+-=[]{}|;:\'",.<>?/\\~`',
    ];
    for (const input of inputs) {
      assert.equal(slugify(input), '');
    }
  });

  it('converts uppercase letters to lower case without splitting adjacent letters', () => {
    assert.equal(slugify('a'), 'a');
    assert.equal(slugify('Z'), 'z');
    assert.equal(slugify('HELLO'), 'hello');
    assert.equal(slugify('HelloWorld'), 'helloworld');
    assert.equal(slugify('camelCaseHTMLParser'), 'camelcasehtmlparser');
    assert.equal(slugify('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'abcdefghijklmnopqrstuvwxyz');
    assert.equal(slugify('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnopqrstuvwxyz');
  });

  it('preserves digits alongside letters and on their own', () => {
    assert.equal(slugify('0'), '0');
    assert.equal(slugify('9'), '9');
    assert.equal(slugify('0123456789'), '0123456789');
    assert.equal(slugify('v2'), 'v2');
    assert.equal(slugify('42-answers'), '42-answers');
    assert.equal(slugify('Item 007 Bond'), 'item-007-bond');
  });

  it('keeps already-valid slugs unchanged', () => {
    assert.equal(slugify('hello-world'), 'hello-world');
    assert.equal(slugify('a-1-b-2-c'), 'a-1-b-2-c');
  });

  it('replaces individual non-letter, non-digit characters including underscores with a hyphen', () => {
    assert.equal(slugify('hello world'), 'hello-world');
    assert.equal(slugify('one two three four'), 'one-two-three-four');
    assert.equal(slugify('hello_world'), 'hello-world');
    assert.equal(slugify('foo.bar/baz:qux'), 'foo-bar-baz-qux');
    assert.equal(slugify("don't stop"), 'don-t-stop');
    assert.equal(slugify('a+b=c*d'), 'a-b-c-d');
    assert.equal(slugify('user@example.com'), 'user-example-com');
  });

  it('collapses runs of non-letter, non-digit characters into a single hyphen', () => {
    assert.equal(slugify('hello   world'), 'hello-world');
    assert.equal(slugify('a---b'), 'a-b');
    assert.equal(slugify('foo___bar'), 'foo-bar');
    assert.equal(slugify('Hello, World! How are you?'), 'hello-world-how-are-you');
    assert.equal(slugify('a - b -- c --- d'), 'a-b-c-d');
    assert.equal(slugify('line1\n\n\t\r  line2\f\vline3'), 'line1-line2-line3');
    assert.equal(slugify('foo!@#$%^&*()bar'), 'foo-bar');
  });

  it('does not leave a hyphen at the start or the end', () => {
    assert.equal(slugify(' hello'), 'hello');
    assert.equal(slugify('   hello'), 'hello');
    assert.equal(slugify('hello '), 'hello');
    assert.equal(slugify('hello   '), 'hello');
    assert.equal(slugify('--hello'), 'hello');
    assert.equal(slugify('hello--'), 'hello');
    assert.equal(slugify('--hello--'), 'hello');
    assert.equal(slugify('---a---b---'), 'a-b');
    assert.equal(slugify('  --Hello, World! 123--  '), 'hello-world-123');
    assert.equal(slugify('__init__'), 'init');
    assert.equal(slugify('!a!'), 'a');
  });

  it('handles ASCII boundary characters around digits and letters', () => {
    assert.equal(slugify('/0:9@A[Z`a{z~'), '0-9-a-z-a-z');
  });

  it('returns strings and is idempotent under repeated calls', () => {
    const samples = [
      '',
      '---',
      'Hello, World!',
      '  --Foo_Bar 123--  ',
      'a-b-c',
    ];
    for (const sample of samples) {
      const first = slugify(sample);
      assert.equal(typeof first, 'string');
      assert.equal(slugify(first), first);
    }
  });
});
