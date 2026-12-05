/*---
id: TC23
guid: 2befc176-4203-414b-bdf9-6279ed2bcf42
verifies: [a32fc0b2-d585-4155-9628-a8ea5f0b44f2]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

test('TC23 verifies CHG8/GAP2: Confirm observes the delivered artifact and names every discrepancy', context => {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick('confirm-source');
  const packed = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const destination = join(work, 'destination');
  mkdirSync(destination);

  const missing = command('confirm', picked.handoff, '--destination', destination);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stdout + missing.stderr, /missing|not found|unconfirmed/i);

  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: packed.name, version: packed.version, integrity: packed.tarballIntegrity, destination }));
  assert.equal(command('ship', picked.handoff, '--destination', destination, '--authorization', authorization).status, 0);
  const confirmed = command('confirm', picked.handoff, '--destination', destination);
  assert.equal(confirmed.status, 0, confirmed.stderr);
  assert.match(confirmed.stdout, /confirmed/i);

  const [file] = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  const bytes = readFileSync(join(destination, file));
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(join(destination, file), bytes);
  const changed = command('confirm', picked.handoff, '--destination', destination);
  assert.notEqual(changed.status, 0);
  assert.match(changed.stdout + changed.stderr, /integrity/i);
});
