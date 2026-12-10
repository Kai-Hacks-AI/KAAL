/*---
id: TC53
guid: 8cb2dcec-c99a-4789-a935-8339f865e60d
verifies: [2b93d90b-8764-49c2-8b45-86c84213b749]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

const files = (directory: string) => (readdirSync(directory, { recursive: true }) as string[]).filter(name => statSync(join(directory, name)).isFile()).sort();
const bytes = (directory: string) => files(directory).map(name => [name, readFileSync(join(directory, name)).toString('base64')]);

// Where BOOTS puts the capability under .kaal is its own choice (the DO states it): the Case finds the directory whose files equal the package's, byte for byte.
function installedCopy(kaal: string, source: string): string | undefined {
  const expected = bytes(source);
  const candidates = [kaal, ...(readdirSync(kaal, { recursive: true }) as string[]).map(name => join(kaal, name))].filter(path => statSync(path).isDirectory());
  return candidates.find(path => {
    const found = bytes(path);
    return expected.every(([name, content]) => found.some(([other, otherContent]) => other === name && otherContent === content));
  });
}

test('TC53 verifies REQ18: init <package> installs the package into .kaal byte for byte and it stays when the package leaves node_modules', context => {
  const consumer = sharesConsumer(context, { skill: true });
  const source = join(consumer.consumer, 'node_modules', '@boots-fixture', 'workspace-greeting');
  assert.ok(bytes(source).length > 0);

  const run = consumer.kaal('init', '@boots-fixture/workspace-greeting');
  assert.equal(run.status, 0);
  assert.equal(consumer.result(run.stdout).parsed.outcome, 'PASS');
  const kaal = join(consumer.consumer, '.kaal');
  const copy = installedCopy(kaal, source);
  assert.ok(copy, 'every file of the package is under .kaal with the same bytes');
  const before = bytes(kaal);

  // The package leaves node_modules: the installed truth stays. A repeat is refused (the package is not installed) and changes nothing.
  rmSync(source, { recursive: true, force: true });
  assert.ok(existsSync(copy));
  assert.deepEqual(bytes(kaal), before);
  const repeat = consumer.kaal('init', '@boots-fixture/workspace-greeting');
  assert.equal(repeat.status, 1, 'a package that is not installed is a finding');
  assert.equal(consumer.result(repeat.stdout).parsed.outcome, 'FAIL');
  assert.deepEqual(bytes(kaal), before);
});
