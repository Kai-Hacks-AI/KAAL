import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const json = path => JSON.parse(readFileSync(path, 'utf8'));

function run(command, args) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    env: { ...process.env, NODE_TEST_CONTEXT: '' },
    shell: command === 'npm.cmd',
  });
  assert.ifError(result.error);
  return result;
}

function output(result) {
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('standalone PACKAGES picks a repeatable dist and packs only an intact handoff', context => {
  const work = mkdtempSync(join(tmpdir(), 'kaal-pick-pack-test-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const [tool] = output(run(npm, ['pack', packageRoot, '--offline', '--ignore-scripts', '--json', '--pack-destination', work]));
  const toolTarball = join(work, tool.filename);
  const consumer = join(work, 'tool');
  const install = run(npm, ['install', '--prefix', consumer, '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', toolTarball]);
  assert.equal(install.status, 0, install.stderr);
  const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-packages');
  const cli = join(installed, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
  const command = (...args) => run(process.execPath, [cli, ...args]);

  function pick(folder) {
    const source = join(work, folder);
    mkdirSync(source);
    writeFileSync(join(source, 'package.json'), JSON.stringify({
      name: 'pick-pack-fixture',
      version: '1.0.0',
      license: 'MIT',
      files: ['index.js'],
    }));
    writeFileSync(join(source, 'README.md'), '# Fixture\n');
    writeFileSync(join(source, 'LICENSE'), 'MIT fixture\n');
    writeFileSync(join(source, 'index.js'), 'module.exports = 1;\n');
    const result = output(command('pick', source));
    context.after(() => rmSync(dirname(result.handoff), { recursive: true, force: true }));
    assert.equal(result.dist, join(dirname(result.handoff), 'dist'));
    return result;
  }

  const first = pick('first');
  const second = pick('second');
  assert.equal(first.contentIntegrity, second.contentIntegrity);
  assert.deepEqual(first.files, second.files);

  const packed = output(command('pack', first.handoff, '--tool-tarball', toolTarball));
  assert.deepEqual(packed.tool, {
    version: json(join(installed, 'package.json')).version,
    tarballIntegrity: tool.integrity,
  });

  const missing = command('pack', second.handoff + '.missing', '--tool-tarball', toolTarball);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /pick\.json\.missing/);
  const mismatch = command('pack', second.handoff, '--tool-tarball', packed.tarball);
  assert.notEqual(mismatch.status, 0);
  assert.match(mismatch.stderr, /does not match the running PACKAGES installation/);
  writeFileSync(join(second.dist, 'index.js'), 'module.exports = 2;\n');
  const changed = command('pack', second.handoff, '--tool-tarball', toolTarball);
  assert.notEqual(changed.status, 0);
  assert.match(changed.stderr, /Selected content changed after Pick/);
  assert.equal(existsSync(join(dirname(second.handoff), 'pick-pack-fixture-1.0.0.tgz')), false);
});
