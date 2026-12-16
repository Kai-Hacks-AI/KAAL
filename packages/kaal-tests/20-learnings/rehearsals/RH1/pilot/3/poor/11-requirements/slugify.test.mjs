/*---
id: TC1
guid: 44444444-dddd-4ddd-8ddd-000000000002
verifies: [33333333-cccc-4ccc-8ccc-000000000001]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../impl/slugify.mjs';

test('slugify exists', () => assert.equal(typeof slugify, 'function'));
