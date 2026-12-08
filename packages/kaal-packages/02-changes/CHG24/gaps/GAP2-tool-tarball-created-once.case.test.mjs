/*---
id: TC56
guid: a74e1a5e-b60d-4edf-93f3-746f6974a10f
verifies: [ad47f762-ebc0-4c21-b066-b68a705e09cf]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import * as fixtures from '../../../11-requirements/fixtures/pick-pack.mjs';

const integrity = bytes => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

function prepared(context, name) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-prepared-tool-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const tarball = join(work, name);
  writeFileSync(tarball, 'not a real tarball, only bytes to identify\n');
  return { work, tarball, digest: integrity(readFileSync(tarball)) };
}

test('TC56 verifies CHG24/GAP2: a prepared tool tarball is read and checked by its integrity, not packed again', context => {
  assert.equal(typeof fixtures.preparedToolTarball, 'function', 'the fixtures offer one place that decides whether to reuse');
  const { tarball, digest } = prepared(context, 'prepared.tgz');
  const reused = fixtures.preparedToolTarball({ KAAL_PACKAGES_TOOL_TARBALL: tarball, KAAL_PACKAGES_TOOL_INTEGRITY: digest });
  assert.equal(reused?.path, tarball);
  assert.equal(reused?.integrity, digest);
});

test('TC56 verifies CHG24/GAP2: a prepared tool tarball whose bytes differ from the supplied integrity is refused', context => {
  assert.equal(typeof fixtures.preparedToolTarball, 'function');
  const { tarball } = prepared(context, 'tampered.tgz');
  assert.throws(() => fixtures.preparedToolTarball({ KAAL_PACKAGES_TOOL_TARBALL: tarball, KAAL_PACKAGES_TOOL_INTEGRITY: integrity('other bytes') }), /integrity/i);
});

test('TC56 verifies CHG24/GAP2: with nothing prepared the fixtures say so and pack for this Case', () => {
  assert.equal(typeof fixtures.preparedToolTarball, 'function');
  assert.equal(fixtures.preparedToolTarball({}), undefined);
});
