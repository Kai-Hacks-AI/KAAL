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

test('Engineering can build, deploy and run one consumer test', (context) => {
  const work = mkdtempSync(join(tmpdir(), 'kaal-tests-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const npm = process.env.npm_execpath;
  command(npm, ['run', 'build'], source);
  const built = join(source, 'dist', 'skills', 'kaal-tests', 'scripts', 'kaal-tests.js');

  const consumer = join(work, 'engineering');
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), '{"name":"engineering-fixture","private":true}\n');
  writeFileSync(join(consumer, 'AGENTS.md'), 'Use the [KAAL TESTS skill](.kaal/kaal-tests/SKILL.md) when asked to run a test.\n');
  writeFileSync(join(consumer, 'fixture.test.mjs'), "import { test } from 'node:test';\ntest('Engineering fixture', () => {});\n");
  command(built, ['init'], consumer);

  const entry = readFileSync(join(consumer, 'AGENTS.md'), 'utf8');
  const [, skillPath] = entry.match(/\[KAAL TESTS skill\]\(([^)]+)\)/) ?? [];
  assert.ok(skillPath, 'The agent instructions point to the deployed skill');
  const skill = readFileSync(join(consumer, skillPath), 'utf8');
  assert.match(skill, /`scripts\/` directory/, 'The deployed skill points to its scripts directory');
  const instructions = readFileSync(join(consumer, skillPath, '..', 'scripts', 'AGENTS.md'), 'utf8');
  const [, scriptPath] = instructions.match(/^node (\S+) run <test-file>$/m) ?? [];
  assert.ok(scriptPath, 'The deployed scripts instructions name the test command');
  const result = command(join(consumer, scriptPath), ['run', 'fixture.test.mjs'], consumer);
  assert.match(result, /Engineering fixture/);
  // The deployed script is what the Skill recommends, so help and verify work from it with SHARES deployed beside it.
  assert.match(command(join(consumer, scriptPath), ['help'], consumer), /kaal-tests verify/);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const verified = spawnSync(process.execPath, [join(consumer, scriptPath), 'verify', '--record', join(consumer, 'missing-record.json')], { cwd: consumer, env, encoding: 'utf8' });
  assert.equal(JSON.parse(verified.stdout).schema, 'kaal-tests/observer@1');
  assert.equal(verified.status, 2, 'a record that cannot be read is UNKNOWN');
  const own = spawnSync(process.execPath, [join(consumer, scriptPath), 'verify', 'self'], { cwd: consumer, env, encoding: 'utf8' });
  assert.equal(own.status, 0, own.stdout + own.stderr);
});
