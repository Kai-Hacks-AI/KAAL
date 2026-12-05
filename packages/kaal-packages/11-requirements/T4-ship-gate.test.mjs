/*---
id: TC4
guid: 39050b32-9d99-4e04-b070-dd3b922acbcb
verifies: [9011d41c-5e54-441a-b9e1-373efdb0f5ac]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from './fixtures/pick-pack.mjs';

// A trial delivery to a local directory. The consumer policy, the authorization and the protection result are fixture
// evidence for the trial: the protection result records a probe of a second write to an existing version.
test('TC4 verifies REQ4: Ship delivers the exact Pack bytes only when every prerequisite is present and satisfied', context => {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick('ship-gate');
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  let count = 0;
  const record = (name, content) => {
    const file = join(work, `${name}-${count++}.json`);
    writeFileSync(file, JSON.stringify(content));
    return file;
  };
  const attempt = (missing, changes = {}) => {
    const destination = join(work, `destination-${count++}`);
    mkdirSync(destination);
    const records = {
      authorization: { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', ...changes.authorization },
      policy: { destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'], ...changes.policy },
      protection: { destination, protection: 'no-overwrite', verified: true, ...changes.protection },
    };
    const args = Object.entries(records).filter(([name]) => name !== missing).flatMap(([name, content]) => [`--${name}`, record(name, content)]);
    return { destination, result: command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next', ...args) };
  };

  const good = attempt();
  assert.equal(good.result.status, 0, good.result.stderr);
  const [staged] = readdirSync(join(good.destination, 'staging')).filter(name => name.endsWith('.tgz'));
  assert.deepEqual(readFileSync(join(good.destination, 'staging', staged)), readFileSync(receipt.tarball), 'staging holds exactly the Pack bytes');
  assert.deepEqual(readdirSync(good.destination), ['staging'], 'Ship publishes nothing');

  for (const missing of ['authorization', 'policy', 'protection']) {
    const refused = attempt(missing);
    assert.notEqual(refused.result.status, 0, `a delivery without the ${missing} is refused`);
    assert.match(refused.result.stderr, new RegExp(missing, 'i'));
    assert.deepEqual(readdirSync(refused.destination), [], `nothing is delivered without the ${missing}`);
  }
  for (const [what, changes] of [
    ['protection', { protection: { verified: false } }],
    ['protection', { protection: { destination: join(work, 'another-destination') } }],
    ['authorization', { authorization: { integrity: 'sha512-AAAA' } }],
  ]) {
    const refused = attempt(undefined, changes);
    assert.notEqual(refused.result.status, 0, `a failed or out-of-scope ${what} is refused`);
    assert.match(refused.result.stderr, new RegExp(what, 'i'));
    assert.deepEqual(readdirSync(refused.destination), [], `nothing is delivered with a failed ${what}`);
  }
});
