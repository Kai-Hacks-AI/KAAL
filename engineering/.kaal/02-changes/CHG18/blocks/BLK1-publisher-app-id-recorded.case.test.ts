/*---
id: TC36
guid: 0d0dd992-c268-4677-ad3c-8336d441e9b2
verifies: [d85da44a-56d6-48ee-86ae-75c6bd2c93e4]
---*/
// Block Case of CHG18: reads the declaration. The Owner has not recorded the App id: UNKNOWN (todo), never GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../../../actors/publisher/publisher.json', import.meta.url));

test('BLK1: the Publisher App id is recorded', (context) => {
  let appId: unknown;
  try { appId = JSON.parse(readFileSync(file, 'utf8')).appId; } catch { return context.todo('UNKNOWN: the Publisher declaration cannot be read'); }
  if (appId === null || appId === undefined) return context.todo('UNKNOWN: the Owner has not recorded the Publisher App id');
  assert.ok(Number.isInteger(appId) && (appId as number) > 0);
});
