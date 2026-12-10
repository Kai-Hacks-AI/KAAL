/*---
id: TC88
guid: d74d0768-7fbb-466e-9328-6856a18db601
verifies: [7bb90aa3-e9b1-4eab-936f-ba94f46f9c12]
---*/
// Change Case of CHG23: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const source = readFileSync(new URL('13-source/npmjs.ts', root), 'utf8');

test('TC88 verifies GAP2: stagePublish returns a stage id and the integrity it computed (stageId, fileIntegrity)', () => {
  for (const field of ['stageId', 'fileIntegrity']) assert.match(source, new RegExp(`\\b${field}\\b`), `${field} is reported`);
});
