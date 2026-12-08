/*---
id: TC51
guid: 243f9943-cb5a-43eb-8897-ff39c3a947c3
verifies: [150c72a0-b547-434e-8e70-31dd026d79eb]
---*/
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const retired = [
  '03-changes/CHG18/gaps/GAP1-skill-only-typescript.case.test.mjs',
  '03-changes/C6/gaps/G1-node-typings-not-supplied.case.test.mjs',
  '03-changes/C7/gaps/G1-skill-files-not-carried.case.test.mjs',
  '03-changes/C7/gaps/G2-skill-evals-refused.case.test.mjs',
  '03-changes/C9/gaps/G1-identity-not-reported.case.test.mjs',
  '03-changes/C4/gaps/G1-target-identity.case.test.mjs',
  '03-changes/C4/gaps/G2-stored-reverse-links.case.test.mjs',
  '03-changes/C4/gaps/G3-case-independence.case.test.mjs',
  '03-changes/C4/gaps/G4-publishing-config-test.case.test.mjs',
  '03-changes/C4/blocks/B1-tests-conformance-report.case.test.mjs',
  '03-changes/C8/blocks/BLK1-shares-command-contract.case.test.mjs',
  '03-changes/C10/blocks/BLK1-protected-release-tag.case.test.mjs',
  '03-changes/C10/blocks/BLK2-verified-delivery-mechanism.case.test.mjs',
  '03-changes/C10/blocks/BLK3-immutable-release-tags.case.test.mjs',
];
const kept = [
  '11-requirements/T10-node-typings-supplied.test.mjs',
  '11-requirements/TC11-skill-carried-into-dist.test.mjs',
  '11-requirements/T13-skill-only-build.test.mjs',
  '11-requirements/TC20-package-identity.test.mjs',
  '03-changes/C8/gaps/G1-ship-gate.case.test.mjs',
  '03-changes/C8/gaps/G2-confirm-delivery.case.test.mjs',
  '03-changes/C10/gaps/GAP1-registry-confirm.case.test.mjs',
  '03-changes/C10/gaps/GAP2-pre-publication-binding.case.test.mjs',
];

test('TC51 verifies CHG22/GAP1: the Cases of closed Changes that nothing needs are gone', () => {
  for (const path of retired) assert.equal(existsSync(new URL(path, root)), false, `${path} is retired`);
});

test('TC51 verifies CHG22/GAP1: the Cases that hold the behaviour, and the ones not retired, stay', () => {
  for (const path of kept) assert.equal(existsSync(new URL(path, root)), true, `${path} stays`);
});
