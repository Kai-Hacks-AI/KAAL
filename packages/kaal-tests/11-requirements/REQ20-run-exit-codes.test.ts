/*---
id: TC63
guid: d49c1fd6-4ec5-4929-8935-8f61f8fad40c
verifies: [19bc3f56-5514-4576-bda3-cda8809cd7a5]
---*/
// Pass criterion: run exits 0 for a passing file, 1 for an assertion failure (also when the run then crashes), 2 for a thrown error, a skipped test, a file that did not load and a file with nothing executable, and 3 for a missing file; an unknown command and a missing argument exit 3. The output is still printed.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: run still uses the old codes.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-run-'));
const head = "import {test} from 'node:test';import a from 'node:assert/strict';\n";

function kaal(...args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [bin(), ...args], { encoding: 'utf8', env });
}
function run(name: string, body: string) {
  const file = join(dir, name);
  writeFileSync(file, body);
  return kaal('run', file);
}

test('run exits through the SHARES meaning', () => {
  assert.equal(run('pass.test.mjs', head + "test('ok',()=>{});\n").status, 0, 'PASS');
  assert.equal(run('fail.test.mjs', head + "test('bad',()=>{a.equal(1,2);});\n").status, 1, 'FAIL');
  assert.equal(run('failcrash.test.mjs', head + "test('bad',()=>{a.equal(1,2);});\nsetTimeout(()=>{throw new Error('late');},50);test('wait',async()=>{await new Promise((r)=>setTimeout(r,200));});\n").status, 1, 'an assertion failure stays FAIL even if the run crashes');
  assert.equal(run('throw.test.mjs', head + "test('boom',()=>{throw new Error('x');});\n").status, 2, 'a thrown error is UNKNOWN');
  assert.equal(run('skip.test.mjs', head + "test.skip('later',()=>{});\ntest('ok',()=>{});\n").status, 2, 'a skipped test is UNKNOWN');
  assert.equal(run('load.test.mjs', "import 'node:does-not-exist';\n").status, 2, 'a file that did not load is UNKNOWN');
  assert.equal(run('empty.test.mjs', '').status, 2, 'an empty file is UNKNOWN');
  const text = join(dir, 'note.txt');
  writeFileSync(text, 'x');
  assert.equal(kaal('run', text).status, 2, 'a file with nothing executable is UNKNOWN');
});

test('a command that failed is ERROR', () => {
  assert.equal(kaal('run', join(dir, 'missing.test.mjs')).status, 3, 'a missing file');
  assert.equal(kaal('run').status, 3, 'a missing argument');
  assert.equal(kaal('no-such-command').status, 3, 'an unknown command');
});

test('the test output is still printed', () => {
  const r = run('say.test.mjs', head + "test('says hello',()=>{});\n");
  assert.match(r.stdout, /says hello/);
});
