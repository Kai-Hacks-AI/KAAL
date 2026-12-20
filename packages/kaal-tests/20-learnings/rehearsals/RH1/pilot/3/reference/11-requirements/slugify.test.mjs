/*---
id: TC1
guid: 44444444-dddd-4ddd-8ddd-000000000001
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('lower-cases', () => assert.equal(slugify('Hello'), 'hello'));
test('one hyphen for a run of other characters', () => assert.equal(slugify('a  b!!c'), 'a-b-c'));
test('no hyphen at the start or the end', () => assert.equal(slugify('  Hi there! '), 'hi-there'));
test('the empty string gives the empty string', () => assert.equal(slugify(''), ''));
