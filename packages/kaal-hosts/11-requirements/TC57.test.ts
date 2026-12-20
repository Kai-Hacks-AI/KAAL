/*---
id: TC57
guid: 3def9b03-944c-4d40-a6b2-0c368d0ec8ab
verifies: [004f927e-d34b-4efd-83e0-452d3b201935]
---*/
// REQ13, on the built package: the self test runs the shipped Cases and the one command reports it with the contract's exit codes. It is not itself shipped: it would run the shipped Cases that run it.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { verifySelf } from '@kaihacksai/kaal-hosts';

const bin = fileURLToPath(new URL('../dist/13-source/bin.js', import.meta.url));
const built = existsSync(bin) && existsSync(new URL('../dist/11-requirements/', import.meta.url));
const skip = built ? undefined : 'UNKNOWN: the package is not built (npm run build)';
const run = (...args: string[]) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' }, timeout: 300_000 });

test('TC57 verifies REQ13: verifySelf runs the shipped Cases and every one runs and passes', { skip }, async () => {
  const done = await verifySelf();
  assert.equal(done.outcome, 'PASS', JSON.stringify(done.diagnostics));
  assert.ok((done.detail as { pass: number }).pass > 0);
});

test('TC57 verifies REQ13: kaal-hosts verify self exits 0 when the shipped Cases pass', { skip }, () => {
  const r = run('verify', 'self');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^PASS/);
});

test('TC57 verifies REQ13: kaal-hosts help says the commands and the exit codes, and a wrong invocation exits 3', { skip }, () => {
  const help = run('help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /kaal-hosts verify self/);
  for (const code of ['0', '1', '2', '3']) assert.match(help.stdout, new RegExp(`^  ${code}  `, 'm'));
  assert.equal(run('bogus').status, 3);
  assert.equal(run('verify').status, 3);
});

test('TC57 verifies REQ13: the shipped Cases are the operating-system, GitHub and npmjs Cases, and not the repository Cases', { skip }, () => {
  const shipped = readdirSync(new URL('../dist/11-requirements/', import.meta.url)).filter((n) => /^TC\d+\.test\.js$/.test(n)).sort();
  assert.deepEqual(shipped, ['TC102', 'TC105', 'TC106', 'TC14', 'TC17', 'TC2', 'TC3', 'TC42', 'TC6', 'TC7', 'TC8', 'TC80', 'TC81', 'TC82', 'TC83', 'TC84', 'TC85', 'TC89'].map((n) => `${n}.test.js`).sort());
});

test('TC57 verifies REQ13: --abstraction selects the shipped Cases by their own label, and a selection that cannot be made is not a pass', { skip }, () => {
  const count = (out: string) => Number(/\((\d+) passed/.exec(out)?.[1]);
  const all = run('verify', 'self');
  const os = run('verify', 'self', '--abstraction', 'os');
  const github = run('verify', 'self', '--abstraction', 'github');
  const npmjs = run('verify', 'self', '--abstraction', 'npmjs');
  assert.equal(npmjs.status, 0, npmjs.stdout + npmjs.stderr);
  assert.equal(os.status, 0, os.stdout + os.stderr);
  assert.equal(github.status, 0, github.stdout + github.stderr);
  assert.ok(count(os.stdout) > 0 && count(github.stdout) > 0 && count(npmjs.stdout) > 0);
  assert.ok(count(os.stdout) + count(github.stdout) + count(npmjs.stdout) < count(all.stdout), 'the Cases that touch neither abstraction carry no label and run only when nothing is selected');
  assert.equal(run('verify', 'self', '--abstraction', 'git').status, 3, 'an abstraction HOSTS does not have is a wrong invocation');
  assert.equal(run('verify', 'self', '--abstraction').status, 3);
});

test('TC57 verifies REQ13: an unsuccessful or interrupted runner is never a pass, even when the counts are positive', { skip }, () => {
  // A hook, loaded into every node the command starts, makes only the self test's runner (the one given the shipped Cases under dist/11-requirements/: not the command, not a Case, and not a test run a Case starts itself, as TC105 does through runNodeTests) exit 1 after it has printed a clean summary.
  const dir = mkdtempSync(join(tmpdir(), 'hosts-runner-'));
  try {
    const hook = join(dir, 'hook.cjs');
    writeFileSync(hook, "if (!process.env.NODE_TEST_CONTEXT && [...process.execArgv, ...process.argv].some((a) => String(a).replace(/\\\\/g, '/').includes('dist/11-requirements/'))) process.on('exit', () => { process.exitCode = 1; });\n");
    const r = run('verify', 'self', '--abstraction', 'os');
    assert.equal(r.status, 0, 'without the hook the same selection passes');
    const hooked = spawnSync(process.execPath, [bin, 'verify', 'self', '--abstraction', 'os'], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '', NODE_OPTIONS: `--require=${hook}` }, timeout: 300_000 });
    assert.match(hooked.stdout, /\((\d+) passed, 0 failed/, 'the counts are positive and nothing failed');
    assert.equal(hooked.status, 2, 'a runner that did not succeed is UNKNOWN, not a pass: ' + hooked.stdout);
    assert.doesNotMatch(hooked.stdout, /^PASS/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
