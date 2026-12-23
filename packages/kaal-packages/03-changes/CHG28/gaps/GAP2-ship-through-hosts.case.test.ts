/*---
id: TC69
guid: e21e78a3-4cad-428a-9d18-ab547ba7b5c6
verifies: [0e11c30a-8b31-45b2-9008-a38a0f8c2026]
---*/
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm } from '../../../11-requirements/fixtures/npmjs-double.ts';

// CHG38 (REQ37): a staged release declares the publisher it expects. Every authorization here declares it, so each test still meets the
// gate it is about, and never a refusal for a missing declaration.
const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };

// Ship's library entry takes the npm program as a parameter, as HOSTS' stagePublish does, so a Case can pass the double.
function packed(context: any) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('registry-ship').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  // The release tag stands for the source (REQ34, CHG39), so each gate below is refused for its own reason.
  const release = released(join(work, 'registry-ship'), receipt);
  const registry = 'http://127.0.0.1:9';
  const file = (name: string, value: unknown) => { const path = join(work, name); writeFileSync(path, JSON.stringify(value)); return path; };
  const args = (changes: { authorization?: object; policy?: object; protection?: object } = {}) => [
    '--registry', registry, '--dist-tag', 'next',
    '--authorization', file('authorization.json', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry, distTag: 'next', trustedPublisher: PUBLISHER, sourceRevision: release.sourceRevision, ...changes.authorization }),
    '--policy', file('policy.json', { destination: registry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'], ...changes.policy }),
    '--protection', file('protection.json', { destination: registry, protection: 'trusted-publisher', verified: true, ...changes.protection }),
    ...release.args,
  ];
  return { work, receipt, receiptFile, args };
}

test('TC69 verifies CHG28/GAP2: Ship stages exactly the packed tarball with the explicit dist-tag', async context => {
  const { work, receipt, receiptFile, args } = packed(context);
  const npm = fakeNpm(work);
  const outcome = await ship(receiptFile, args(), { npm: npm.npm });
  assert.equal(outcome.outcome, 'PASS');
  const [call] = npm.calls();
  assert.deepEqual(call?.slice(0, 2), ['stage', 'publish']);
  assert.equal(call?.[2], receipt.tarball, 'exactly the file the Pack receipt names, never a rebuild');
  assert.deepEqual(call?.slice(3, 5), ['--tag', 'next']);
  assert.equal(npm.calls().length, 1);
});

test('TC69 verifies CHG28/GAP2: every gate refuses before npm is asked, and a direct release is not offered', async context => {
  const { work, receiptFile, args } = packed(context);
  const npm = fakeNpm(work);
  for (const [what, changes, outcome] of [
    ['authorization for another integrity', { authorization: { integrity: 'sha512-AAAA' } }, 'FAIL'],
    ['authorization for another registry', { authorization: { destination: 'http://127.0.0.1:10' } }, 'FAIL'],
    ['policy of another registry', { policy: { destination: 'http://127.0.0.1:10' } }, 'FAIL'],
    ['protection not verified', { protection: { verified: false } }, 'FAIL'],
    ['an immediate release', { policy: { release: 'immediate' } }, 'ERROR'],
  ] as const) {
    const refused = await ship(receiptFile, args(changes), { npm: npm.npm }).then(result => result.outcome, () => 'ERROR');
    assert.equal(refused, outcome, what);
  }
  assert.deepEqual(npm.calls(), [], 'npm was never asked');
});

test('TC69 verifies CHG28/GAP2: what npm answers decides the result', async context => {
  const { work, receiptFile, args } = packed(context);
  assert.equal((await ship(receiptFile, args(), { npm: fakeNpm(work, { exit: 1 }).npm })).outcome, 'FAIL', 'npm refused: an established negative');
  assert.equal((await ship(receiptFile, args(), { npm: fakeNpm(work, { version: '10.9.9' }).npm })).outcome, 'UNKNOWN', 'an npm too old to stage');
  assert.equal(readFileSync(receiptFile, 'utf8').length > 0, true);
});
