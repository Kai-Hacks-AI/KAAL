/*---
id: TC34
guid: b1de5372-c400-482f-b55f-0938e508ba6c
verifies: [6bac2245-6299-477a-a85a-50c2e9a601a1]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

// The contract belongs to SHARES; without the library this observation is UNKNOWN (skipped), never GREEN.
let shares;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}
const resultOf = run => JSON.parse(run.stdout.trim().split('\n').pop());

function folder(root, name, manifest) {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  if (manifest !== undefined) writeFileSync(join(dir, 'package.json'), typeof manifest === 'string' ? manifest : JSON.stringify(manifest));
}

test('TC34 verifies CHG17/GAP1: list reports the declared packages and no others, as a conforming result', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const root = join(work, 'packages');
  folder(root, 'beta', { name: '@x/beta', version: '1.0.0', kaal: {} });
  folder(root, 'alpha', { name: '@x/alpha', version: '2.0.0-rc.0', kaal: { later: 'keys allowed' } });
  folder(root, 'other', { name: 'other', version: '1.0.0' });
  folder(root, 'not-a-package');
  const run = command('list', root);
  const result = resultOf(run);
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(run.status, shares.exitCodeOf(result));
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.deepEqual(result.detail.packages.map(item => [item.name, item.version, item.folder]), [
    ['@x/alpha', '2.0.0-rc.0', 'alpha'],
    ['@x/beta', '1.0.0', 'beta'],
  ], 'the declared packages, in a stable order, and nothing else');
});

test('TC34 verifies CHG17/GAP1: a malformed declaration is a FAIL and an unreadable manifest is UNKNOWN, never a quiet listing', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const malformed = join(work, 'malformed');
  folder(malformed, 'good', { name: 'good', version: '1.0.0', kaal: {} });
  folder(malformed, 'bad', { name: 'bad', version: '1.0.0', kaal: true });
  const failed = command('list', malformed);
  assert.equal(resultOf(failed).outcome, 'FAIL');
  assert.equal(failed.status, shares.exitCodeOf(resultOf(failed)));
  assert.notEqual(failed.status, 0);

  const unreadable = join(work, 'unreadable');
  folder(unreadable, 'good', { name: 'good', version: '1.0.0', kaal: {} });
  folder(unreadable, 'broken', '{ not json');
  const unknown = command('list', unreadable);
  assert.equal(resultOf(unknown).outcome, 'UNKNOWN');
  assert.equal(unknown.status, shares.exitCodeOf(resultOf(unknown)));
});
