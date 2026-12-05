/*---
id: TB1
guid: cb34f9b6-291d-4078-93aa-51651576526d
verifies: [23b9b30c-04d3-4440-88c7-3f7043bd91b1]
---*/
// Change Case of C5: it dies with the Change. The owner of the need may adopt or replace it.
// The supplier confirms the guid of its own Case that shows package identity (SemVer and digest) on its own fixture.
// Until it does, there is no confirmed supplier Case and the need is open, so this Case is RED.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const supplierCaseGuid: string | null = null;

test('B1: the supplier of package identity has confirmed a Case showing SemVer and digest', () => {
  assert.ok(supplierCaseGuid, 'PACKAGES has not confirmed the guid of its Case for package identity');
});
