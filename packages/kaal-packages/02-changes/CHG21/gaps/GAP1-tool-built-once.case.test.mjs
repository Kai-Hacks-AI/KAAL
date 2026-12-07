/*---
id: TC51
guid: 32a37d6c-e4f4-4322-b588-ef6900ab41ac
verifies: [bf0b3e01-9bac-4ac6-8422-b006a5eeea66]
---*/
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

test('TC51 verifies CHG21/GAP1: a prepared tool tarball is used without npm ci or npm pack', context => {
  const prepared = setup(context);
  const bin = mkdtempSync(join(tmpdir(), 'kaal-npm-shim-'));
  context.after(() => rmSync(bin, { recursive: true, force: true }));
  const log = join(bin, 'calls.log');
  writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$1" >> "${log}"\nPATH="\${PATH#${bin}:}" exec npm "$@"\n`);
  chmodSync(join(bin, 'npm'), 0o755);
  const env = { ...process.env };
  context.after(() => { process.env.PATH = env.PATH; delete process.env.KAAL_PACKAGES_TOOL_TARBALL; });
  process.env.KAAL_PACKAGES_TOOL_TARBALL = prepared.toolTarball;
  process.env.PATH = bin + delimiter + env.PATH;
  const reused = setup(context);
  const calls = readFileSync(log, 'utf8').split('\n').filter(Boolean);
  assert.ok(!calls.includes('ci'), 'no npm ci of the package');
  assert.ok(!calls.includes('pack'), 'no npm pack of the package');
  const picked = reused.pick('source');
  assert.equal(picked.verdict, 'ready-to-pack');
});
