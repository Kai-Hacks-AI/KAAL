// The check this Skill ships: it runs the installed script on small fixtures and needs nothing but the Skill itself.
// `verify self` runs it with KAAL_TESTS_SCRIPT set to the script of this same copy.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const script = process.env.KAAL_TESTS_SCRIPT;
const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-self-'));
const fixture = (name, text) => { const file = join(dir, name); writeFileSync(file, text); return file; };

test('the script is known', () => {
  assert.ok(script, 'KAAL_TESTS_SCRIPT names the script of this copy');
});

test('help is answered', () => {
  assert.equal(run('help').status, 0);
});

test('a passing test file exits 0 and a failing one exits 1', () => {
  assert.equal(run('run', fixture('ok.test.mjs', "import {test} from 'node:test';test('ok',()=>{});")).status, 0);
  assert.equal(run('run', fixture('bad.test.mjs', "import {test} from 'node:test';import a from 'node:assert/strict';test('bad',()=>{a.equal(1,2);});")).status, 1);
});

test('a missing record is UNKNOWN (exit 2), never a pass', () => {
  assert.equal(run('verify', '--record', join(dir, 'missing.json')).status, 2);
});
