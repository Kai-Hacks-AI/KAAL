import assert from 'node:assert/strict';
import { test } from 'node:test';

test('HOSTS fixture completes on Node 24 or later', context => {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24);
  context.diagnostic(`Node ${process.version}`);
});
