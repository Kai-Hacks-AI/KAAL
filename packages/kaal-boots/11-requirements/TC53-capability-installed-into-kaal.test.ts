/*---
id: TC53
guid: 8cb2dcec-c99a-4789-a935-8339f865e60d
verifies: [2b93d90b-8764-49c2-8b45-86c84213b749]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

const snapshot = (directory: string) => (readdirSync(directory, { recursive: true }) as string[]).sort().map(name => name + ':' + (existsSync(join(directory, name)) ? '' : '?'));

test('TC53 verifies REQ18: init <package> installs the capability into .kaal and it stays when the package leaves node_modules', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const run = consumer.kaal('init', '@boots-fixture/workspace-greeting');
  assert.equal(run.status, 0);
  assert.equal(consumer.result(run.stdout).parsed.outcome, 'PASS');
  const installed = join(consumer.consumer, '.kaal');
  const before = snapshot(installed);
  assert.ok(before.length > 0);

  // The package leaves node_modules; the installed truth stays, and a repeat changes nothing.
  rmSync(join(consumer.consumer, 'node_modules', '@boots-fixture'), { recursive: true, force: true });
  assert.deepEqual(snapshot(installed), before);
  const repeat = consumer.kaal('init', '@boots-fixture/workspace-greeting');
  assert.equal(repeat.status, 1, 'a package that is not installed is a finding');
  assert.equal(consumer.result(repeat.stdout).parsed.outcome, 'FAIL');

  const missing = consumer.kaal('init', '@boots-fixture/absent');
  assert.equal(missing.status, 1);
});
