import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../', import.meta.url));

function command(script, args, cwd) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, [result.stdout, result.stderr].join('\n'));
  return result.stdout;
}

test('Engineering can install, discover and run one consumer test', (context) => {
  const work = mkdtempSync(join(tmpdir(), 'kaal-tests-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const npm = process.env.npm_execpath;
  const pack = command(npm, ['pack', '--json', '--pack-destination', work], source);
  const [{ filename }] = JSON.parse(pack);

  const consumer = join(work, 'engineering');
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), '{"name":"engineering-fixture","private":true}\n');
  writeFileSync(join(consumer, 'AGENTS.md'), 'Use the [KAAL TESTS skill](.kaal/kaal-tests/SKILL.md) when asked to run a test.\n');
  writeFileSync(join(consumer, 'fixture.test.mjs'), "import { test } from 'node:test';\ntest('Engineering fixture', () => {});\n");
  command(npm, ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', join(work, filename)], consumer);

  const scope = join(consumer, 'node_modules', '@kaihacksai');
  assert.deepEqual(readdirSync(scope), ['kaal-tests']);
  const installed = join(scope, 'kaal-tests');
  const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
  assert.equal(manifest.name, '@kaihacksai/kaal-tests');
  assert.equal(manifest.version, '0.0.1-rc.0');
  assert.match(readFileSync(join(installed, 'README.md'), 'utf8'),
    /^# KHAIs Artificial Agent League - Tracing Enabled Smart Testing System$/m);
  command(npm, ['exec', '--offline', '--', 'kaal-tests', 'init'], consumer);

  const entry = readFileSync(join(consumer, 'AGENTS.md'), 'utf8');
  const [, skillPath] = entry.match(/\[KAAL TESTS skill\]\(([^)]+)\)/) ?? [];
  assert.ok(skillPath, 'The agent instructions point to the deployed skill');
  const skill = readFileSync(join(consumer, skillPath), 'utf8');
  const [, scriptPath] = skill.match(/^node (\S+) run <test-file>$/m) ?? [];
  assert.ok(scriptPath, 'The deployed skill names the test command');
  const result = command(join(consumer, scriptPath), ['run', 'fixture.test.mjs'], consumer);
  assert.match(result, /Engineering fixture/);
  // The installed script is what the Skill recommends, so help and verify work from it with SHARES installed beside it.
  assert.match(command(join(consumer, scriptPath), ['help'], consumer), /kaal-tests verify/);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const verified = spawnSync(process.execPath, [join(consumer, scriptPath), 'verify', '--record', join(consumer, 'missing-record.json')], { cwd: consumer, env, encoding: 'utf8' });
  assert.equal(JSON.parse(verified.stdout).schema, 'kaal-tests/observer@1');
  assert.equal(verified.status, 2, 'a record that cannot be read is UNKNOWN');
});
