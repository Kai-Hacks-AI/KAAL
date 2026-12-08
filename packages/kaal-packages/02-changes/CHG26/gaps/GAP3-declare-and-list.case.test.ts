/*---
id: TC62
guid: e25b7d04-9c1a-4f68-a3d7-60b8f4c19e72
verifies: [c71e8f30-5a2d-49b4-b6e0-14f9d3a5c7e2]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.ts';

// The contract belongs to SHARES; without the library this observation is UNKNOWN (skipped), never GREEN.
let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}
const resultOf = (run: { stdout: string }) => JSON.parse(run.stdout.trim().split('\n').pop() ?? '');

function folder(root: string, name: string, manifest?: unknown) {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  if (manifest !== undefined) writeFileSync(join(dir, 'package.json'), typeof manifest === 'string' ? manifest : JSON.stringify(manifest));
}

test('TC62 verifies CHG26/GAP3: list reports the declared packages and no others, as a conforming result', { skip: !shares }, context => {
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
  assert.deepEqual(result.detail.packages.map((item: any) => [item.name, item.version, item.folder]), [
    ['@x/alpha', '2.0.0-rc.0', 'alpha'],
    ['@x/beta', '1.0.0', 'beta'],
  ], 'the declared packages, in a stable order, and nothing else');
});

test('TC62 verifies CHG26/GAP3: a malformed declaration is FAIL and an unreadable manifest is UNKNOWN, never a quiet listing', { skip: !shares }, context => {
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
