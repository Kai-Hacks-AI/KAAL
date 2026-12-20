/*---
id: TC98
guid: 12b7a307-2d2f-40bc-8339-2fc2a2c04239
verifies: [9d303fb8-523f-4b01-adb4-065485f1439d]
hosts:
  abstraction: os
target: [real]
---*/
// REQ20, through the public library and the built command: hostile and benign subjects made here, the exit codes, and the same answer whatever the working directory holds.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { findMachinery } from '@kaihacksai/kaal-hosts';

const bin = fileURLToPath(new URL('../dist/13-source/bin.js', import.meta.url));
const made: string[] = [];
function subject(files: Record<string, string | Buffer>): string {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-machinery-'));
  made.push(dir);
  for (const [name, text] of Object.entries(files)) { mkdirSync(join(dir, name, '..'), { recursive: true }); writeFileSync(join(dir, name), text); }
  return dir;
}
test.after(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });
const kinds = (r: any) => r.detail.subjects.flatMap((s: any) => s.findings.map((f: any) => `${f.kind}:${f.file}:${f.line}`));

test('REQ20: each kind of direct machinery is found with its file, line and kind', () => {
  const dir = subject({
    'a.ts': "import { spawnSync } from 'node:child_process';\nconst p = process.platform;\n",
    'b.mjs': "import { execFileSync } from 'node:child_process';\nexecFileSync('git', ['status']);\nexecFileSync('gh', ['pr', 'list']);\n",
    'sub/c.js': "const { exec } = require('child_process');\nexec('npm view x');\nexec('tar -xf a.tgz');\n",
    'sub/d.cts': "fetch('https://api.github.com/repos');\nhttps.get('https://registry.npmjs.org');\n",
    'e.ts': "import * as tar from 'tar';\nimport simpleGit from 'simple-git';\nimport { Octokit } from '@octokit/rest';\n",
  });
  const r = findMachinery(dir) as any;
  assert.equal(r.outcome, 'FAIL');
  const found = kinds(r);
  for (const want of ['os:a.ts:1', 'os:a.ts:2', 'git:b.mjs:2', 'github:b.mjs:3', 'os:sub/c.js:1', 'npm:sub/c.js:2', 'tar:sub/c.js:3', 'github:sub/d.cts:1', 'npm:sub/d.cts:2', 'tar:e.ts:1', 'git:e.ts:2', 'github:e.ts:3']) assert.ok(found.includes(want), `${want} in ${found.join(', ')}`);
});

test('REQ20: a mention in a comment or a string that is no machinery is not a finding, and the result is PASS', () => {
  const dir = subject({ 'ok.ts': "// we never call git or process.platform or require('child_process') here\n/* import os from 'node:os'; */\nimport { join } from 'node:path';\nexport const answer = join('a', 'git');\n" });
  const r = findMachinery(dir);
  assert.deepEqual([r.outcome, kinds(r)], ['PASS', []]);
});

test('REQ20: documentation that mentions an address, a module, a program or the platform is not machinery', () => {
  const dir = subject({ 'doc.ts': [
    "export const help = 'Fetch https://api.github.com/repos or see https://registry.npmjs.org for the registry';",
    "export const example = `import { spawnSync } from 'node:child_process'; spawnSync('git', ['status']); process.platform`;",
    "export const note = \"run exec('npm view x') or require('tar') to see\";",
    "export const link = 'https://example.com/github.com/page';",
    "export const stored = 'https://api.github.com/repos';",
    "export const shown = { docs: 'https://registry.npmjs.org', print: console.log('https://github.com/org/repo') };",
    "/** https://github.com/org/repo, import os from 'node:os' */",
    '',
  ].join('\n') });
  const r = findMachinery(dir);
  assert.deepEqual([r.outcome, kinds(r)], ['PASS', []]);
  const request = findMachinery(subject({ 'call.ts': "const answer = await fetch('https://api.github.com/repos/x/y');\n" }));
  assert.deepEqual(kinds(request), ['github:call.ts:1'], 'an address that is the target of a request call is machinery');
});

test('REQ20: a directory that cannot be read is UNKNOWN, and the findings elsewhere in the subject are kept (FAIL)', (t) => {
  const dir = subject({ 'real.ts': "import os from 'node:os';\n", 'locked/x.ts': 'export {};\n' });
  const locked = join(dir, 'locked');
  chmodSync(locked, 0o000);
  t.after(() => chmodSync(locked, 0o755));
  let readable = true;
  try { readdirSync(locked); } catch { readable = false; }
  if (readable) { t.skip('this host lets the directory be read anyway (an administrator, or no permission bits), so it cannot be made unreadable here'); return; }
  const r = findMachinery(dir) as any;
  assert.equal(r.outcome, 'FAIL', 'the finding in real.ts is established');
  assert.deepEqual(kinds(r), ['os:real.ts:1']);
  assert.equal(r.diagnostics.some((d: any) => d.code === 'subject-unreadable' && d.message.includes('locked')), true, 'and the unreadable directory is named');
  const alone = subject({ 'ok.ts': 'export {};\n', 'locked/x.ts': 'export {};\n' });
  chmodSync(join(alone, 'locked'), 0o000);
  t.after(() => chmodSync(join(alone, 'locked'), 0o755));
  assert.equal(findMachinery(alone).outcome, 'UNKNOWN', 'with no finding, the unreadable directory makes it UNKNOWN');
});

test('REQ20: what cannot be read or classified is UNKNOWN, and never hides a finding', () => {
  assert.equal(findMachinery(join(tmpdir(), 'hosts-machinery-does-not-exist')).outcome, 'UNKNOWN');
  assert.equal(findMachinery(subject({ 'notes.md': '# no source' })).outcome, 'UNKNOWN');
  const dynamic = findMachinery(subject({ 'x.mjs': 'const m = await import(name);\n' })) as any;
  assert.equal(dynamic.outcome, 'UNKNOWN');
  assert.equal(dynamic.detail.subjects[0].unclassified[0].line, 1);
  const bytes = findMachinery(subject({ 'bad.ts': Buffer.from([0xff, 0xfe, 0x00, 0xc3, 0x28]) }));
  assert.equal(bytes.outcome, 'UNKNOWN');
  const mixed = findMachinery(subject({ 'bad.ts': Buffer.from([0xff, 0xfe, 0xc3, 0x28]), 'real.ts': "import os from 'node:os';\n" }));
  assert.equal(mixed.outcome, 'FAIL', 'an unreadable file does not hide the finding in another');
  assert.equal(findMachinery([subject({ 'a.ts': 'export {};\n' }), join(tmpdir(), 'hosts-machinery-missing-too')]).outcome, 'UNKNOWN');
});

test('REQ20: the command prints one line per finding and exits 0, 1, 2 or 3', () => {
  const run = (...args: string[]) => spawnSync(process.execPath, [bin, 'verify', 'standard', ...args], { encoding: 'utf8' });
  const clean = subject({ 'a.ts': 'export const a = 1;\n' });
  const dirty = subject({ 'a.ts': "import os from 'node:os';\nspawnSync('git');\n" });
  assert.equal(run(clean).status, 0);
  const bad = run(dirty);
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /^FAIL\n/);
  assert.equal(bad.stdout.split('\n').filter((l) => /^  (os|git) /.test(l)).length, 2, 'one line per finding: the os import and the started git');
  assert.equal(run(join(tmpdir(), 'hosts-machinery-none')).status, 2);
  assert.equal(spawnSync(process.execPath, [bin, 'verify', 'standard'], { encoding: 'utf8' }).status, 3);
  assert.equal(run('--all', clean).status, 3);
});

test('REQ20: the answer for a folder does not depend on the working directory or any list in it', () => {
  const dirty = subject({ 'a.ts': "import os from 'node:os';\n" });
  const decoy = subject({ 'hosts.conf': dirty, 'package.json': '{"name":"anything"}' });
  const here = spawnSync(process.execPath, [bin, 'verify', 'standard', dirty], { encoding: 'utf8' });
  const there = spawnSync(process.execPath, [bin, 'verify', 'standard', dirty], { encoding: 'utf8', cwd: decoy });
  assert.deepEqual([there.status, there.stdout], [here.status, here.stdout]);
});
