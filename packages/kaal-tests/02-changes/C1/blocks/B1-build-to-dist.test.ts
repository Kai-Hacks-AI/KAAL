/*---
id: TC17
guid: bc5a4330-49a3-4e4a-b5d6-ddb42c9ae6ce
verifies: [6eacdf31-11b7-479c-806a-dc99d6560f98]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

// A declared TypeScript build gives a dist of compiled .js only, two clean builds give one content digest,
// the receipt names the compiler and exact version, and the packed output runs from node_modules on Node >=24.
test('B1: the supplier builds a declared TypeScript package into a reproducible, runnable dist', (t) => {
  assertSupplierCaseGreen('kaal-packages', '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build', t);
});
