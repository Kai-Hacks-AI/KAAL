/*---
id: TC56
guid: a74e1a5e-b60d-4edf-93f3-746f6974a10f
verifies: [ad47f762-ebc0-4c21-b066-b68a705e09cf]
---*/
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { npmRun, output, setup as realSetup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup as sourceSetup } from '../../../11-requirements/fixtures/source.mjs';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));

// The run's prepare step, played here: the tool tarball is made once, with its integrity.
function prepare(context) {
  const directory = mkdtempSync(join(tmpdir(), 'kaal-prepared-tool-'));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const [tool] = output(npmRun(['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', directory], packageRoot));
  return { directory, tarball: join(directory, tool.filename), integrity: tool.integrity };
}

function supplied(context, values) {
  const before = { path: process.env.KAAL_PACKAGES_TOOL_TARBALL, integrity: process.env.KAAL_PACKAGES_TOOL_INTEGRITY };
  Object.assign(process.env, { KAAL_PACKAGES_TOOL_TARBALL: values.path, KAAL_PACKAGES_TOOL_INTEGRITY: values.integrity });
  context.after(() => {
    for (const [name, value] of [['KAAL_PACKAGES_TOOL_TARBALL', before.path], ['KAAL_PACKAGES_TOOL_INTEGRITY', before.integrity]]) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
}

test('TC56 verifies CHG24/GAP2: the source tier setup given a prepared tool tarball uses that very file and does not pack again', context => {
  const prepared = prepare(context);
  supplied(context, { path: prepared.tarball, integrity: prepared.integrity });
  const { work, toolTarball, installed } = sourceSetup(context);
  assert.equal(toolTarball, prepared.tarball, 'the Case holds the prepared file, not a new one');
  assert.deepEqual(readdirSync(work).filter(name => name.endsWith('.tgz')), [], 'no tarball was created in the Case directory');
  assert.ok(installed, 'the tool is installed from the prepared tarball');
});

test('TC56 verifies CHG24/GAP2: the source tier setup refuses a prepared tool tarball whose bytes differ from the supplied integrity', context => {
  const prepared = prepare(context);
  writeFileSync(join(prepared.directory, 'tampered.tgz'), 'not the tarball that was prepared\n');
  supplied(context, { path: join(prepared.directory, 'tampered.tgz'), integrity: prepared.integrity });
  assert.throws(() => sourceSetup(context), /integrity/i);
});

test('TC56 verifies CHG24/GAP2: the end to end setup given a prepared tool tarball uses that very file and does not pack again', context => {
  const prepared = prepare(context);
  supplied(context, { path: prepared.tarball, integrity: prepared.integrity });
  const { work, toolTarball, installed } = realSetup(context);
  assert.equal(toolTarball, prepared.tarball, 'the Case holds the prepared file, not a new one');
  assert.deepEqual(readdirSync(work).filter(name => name.endsWith('.tgz')), [], 'no tarball was created in the Case directory');
  assert.ok(installed, 'the tool is installed from the prepared tarball');
});

test('TC56 verifies CHG24/GAP2: the end to end setup refuses a prepared tool tarball whose bytes differ from the supplied integrity', context => {
  const prepared = prepare(context);
  writeFileSync(join(prepared.directory, 'tampered.tgz'), 'not the tarball that was prepared\n');
  supplied(context, { path: join(prepared.directory, 'tampered.tgz'), integrity: prepared.integrity });
  assert.throws(() => realSetup(context), /integrity/i);
});
