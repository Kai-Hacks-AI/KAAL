/*---
id: TST19
guid: 174ec40f-8b06-47d7-a687-228ee70e3750
verifies: [8f9dcc2b-bee3-407d-9b66-80fd85f4b8fd]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseAwaited } from './support.ts';

// The supplier deploys a fixture package's skill into a consumer and points the consumer's agent
// instructions at it, with no code specific to any one package.
test('B3: the supplier installs a fixture skill into a consumer and points the agent instructions at it', () => {
  assertSupplierCaseAwaited('kaal-boots', 'packages/kaal-boots/02-changes/C1/plan.md#test-case', 'installing a skill into a consumer');
});
