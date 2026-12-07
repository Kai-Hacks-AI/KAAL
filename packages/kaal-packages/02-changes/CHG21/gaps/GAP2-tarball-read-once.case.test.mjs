/*---
id: TC52
guid: 7334f174-8cc4-4491-a99e-677a36b0a804
verifies: [e066287c-7b2c-4590-b89e-1fd6fa025c96]
---*/
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

function packWith(count, context) {
  const { work, command, toolTarball, pick } = setup(context);
  const source = join(work, `many-${count}`);
  mkdirSync(source);
  const names = [];
  for (let i = 0; i < count; i++) { names.push(`f${String(i).padStart(3, '0')}.js`); writeFileSync(join(source, names[i]), `export const n${i} = ${i};\n`); }
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: `many-${count}`, version: '1.0.0', license: 'MIT', files: names }));
  writeFileSync(join(source, 'README.md'), '# many\n');
  writeFileSync(join(source, 'LICENSE'), 'MIT fixture\n');
  const picked = output(command('pick', source));
  const bin = mkdtempSync(join(tmpdir(), 'kaal-tar-shim-'));
  context.after(() => rmSync(bin, { recursive: true, force: true }));
  const log = join(bin, 'calls.log');
  writeFileSync(join(bin, 'tar'), `#!/bin/sh\necho x >> "${log}"\nPATH="\${PATH#${bin}:}" exec tar "$@"\n`);
  chmodSync(join(bin, 'tar'), 0o755);
  const saved = process.env.PATH;
  process.env.PATH = bin + delimiter + saved;
  try {
    const packed = command('pack', picked.handoff, '--tool-tarball', toolTarball);
    assert.equal(packed.status, 0, packed.stderr);
  } finally { process.env.PATH = saved; }
  return readFileSync(log, 'utf8').split('\n').filter(Boolean).length;
}

test('TC52 verifies CHG21/GAP2: tar starts a fixed number of times however many files are selected', context => {
  const few = packWith(3, context);
  const many = packWith(40, context);
  assert.ok(many <= 4, `tar started ${many} times for 40 files`);
  assert.equal(many, few, 'the count does not grow with the number of files');
});
