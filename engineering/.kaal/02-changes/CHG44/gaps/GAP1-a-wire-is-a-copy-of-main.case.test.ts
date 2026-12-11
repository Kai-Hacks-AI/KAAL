/*---
id: TC629
guid: a212f06b-8f58-47e6-b54e-39787d964569
verifies: [3b8ead7b-29d1-4696-9d98-a800675482e7]
---*/
// Change Test Case of CHG44: it dies with the Change. The real script runs in temporary Git repositories with a real main.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const script = join(repo, 'engineering/.kaal/wiring/workflows/wire-copy.sh');
const workflow = readFileSync(join(repo, 'engineering/.kaal/wiring/workflows/kaal-releases.yml'), 'utf8');

const git = (cwd: string, ...a: string[]) => spawnSync('git', a, { cwd, encoding: 'utf8' });
// A repository whose main holds the given files; `wire` then edits a branch and the script judges it against main.
const world = (main: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg44-'));
  git(dir, 'init', '-q', '-b', 'main'); git(dir, 'config', 'user.email', 't@t'); git(dir, 'config', 'user.name', 't');
  for (const [p, t] of Object.entries(main)) { mkdirSync(join(dir, p, '..'), { recursive: true }); writeFileSync(join(dir, p), t); }
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'main');
  return dir;
};
const judge = (dir: string, head: string, edit: (d: string) => void) => {
  git(dir, 'checkout', '-q', '-b', head); edit(dir); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'delivery', '--allow-empty');
  const out = join(dir, '.out'), sum = join(dir, '.sum'); writeFileSync(out, ''); writeFileSync(sum, '');
  const r = spawnSync('bash', [script, dir, head, 'main'], { encoding: 'utf8', cwd: dir, env: { ...process.env, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, GITHUB_SHA_HEAD: 'abc' } });
  const m = readFileSync(out, 'utf8').match(/^result=(.*)$/m);
  return { r, line: r.stdout.split('\n').find((l) => l.startsWith('wire:')) ?? '', result: m ? JSON.parse(m[1]) : undefined, summary: readFileSync(sum, 'utf8') };
};
const MAIN = { 'engineering/.kaal/wiring/workflows/a.yml': 'name: a\n', 'packages/x/other.txt': 'other\n' };

test('GAP1: an exact copy of a file on main passes and names its source', () => {
  assert.ok(existsSync(script), 'wire-copy.sh exists');
  const w = judge(world(MAIN), 'wire/a', (d) => { mkdirSync(join(d, '.github/workflows'), { recursive: true }); writeFileSync(join(d, '.github/workflows/a.yml'), 'name: a\n'); });
  assert.equal(w.r.status, 0, w.r.stderr);
  assert.match(w.line, /^wire: PASS \(1 file, each a copy of a file on main\)$/);
  assert.match(w.summary, /\.github\/workflows\/a\.yml.*engineering\/\.kaal\/wiring\/workflows\/a\.yml/, 'the source is named');
  assert.equal(w.result?.outcome, 'PASS'); assert.equal(w.result?.row, 'wire');
});

test('GAP1: the source may be any file of main, not only the wiring folder', () => {
  const w = judge(world(MAIN), 'wire/b', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); writeFileSync(join(d, '.github/o.txt'), 'other\n'); });
  assert.equal(w.r.status, 0, w.r.stderr);
  assert.match(w.line, /^wire: PASS/);
});

test('GAP1: a changed byte, a new file and a changed mode each fail and name the path', () => {
  const changed = judge(world(MAIN), 'wire/c', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); writeFileSync(join(d, '.github/a.yml'), 'name: a \n'); });
  assert.notEqual(changed.r.status, 0); assert.match(changed.line, /^wire: FAIL \(.*\.github\/a\.yml: not a copy of any file on main.*\) → skill kaal-releases$/);
  const added = judge(world(MAIN), 'wire/d', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); writeFileSync(join(d, '.github/a.yml'), 'name: a\n'); writeFileSync(join(d, '.github/new.yml'), 'brand new\n'); });
  assert.notEqual(added.r.status, 0); assert.match(added.line, /new\.yml/); assert.doesNotMatch(added.line, /\.github\/a\.yml:/, 'the copy is not named as a failure');
  assert.equal(added.result?.outcome, 'FAIL'); assert.deepEqual(added.result?.failed, ['.github/new.yml']);
  const mode = judge(world(MAIN), 'wire/e', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); writeFileSync(join(d, '.github/a.yml'), 'name: a\n'); chmodSync(join(d, '.github/a.yml'), 0o755); });
  assert.notEqual(mode.r.status, 0); assert.match(mode.line, /^wire: FAIL/);
});

test('GAP1: a rename of a file already on main passes, a deletion is reported and does not fail', () => {
  const moved = judge(world(MAIN), 'wire/f', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); writeFileSync(join(d, '.github/moved.txt'), 'other\n'); });
  assert.equal(moved.r.status, 0, moved.r.stderr);
  const dir = world({ ...MAIN, '.github/old.yml': 'old\n' });
  const del = judge(dir, 'wire/g', (d) => { spawnSync('git', ['rm', '-q', '.github/old.yml'], { cwd: d }); });
  assert.equal(del.r.status, 0, del.r.stderr); assert.match(del.summary, /deleted.*\.github\/old\.yml/);
});

test('GAP1: a symlink is UNKNOWN, and a delivery that is not a WIRE says so and passes', () => {
  const link = judge(world(MAIN), 'wire/h', (d) => { mkdirSync(join(d, '.github'), { recursive: true }); symlinkSync('../packages/x/other.txt', join(d, '.github/l')); });
  assert.notEqual(link.r.status, 0); assert.match(link.line, /^wire: UNKNOWN \(/);
  const notWire = judge(world(MAIN), 'feature/x', (d) => { writeFileSync(join(d, 'new.txt'), 'new\n'); });
  assert.equal(notWire.r.status, 0, notWire.r.stderr); assert.match(notWire.line, /^wire: PASS \(not a WIRE: nothing to compare\)$/);
});

test('GAP1: no main to compare with is UNKNOWN, a misused call is ERROR, never PASS', () => {
  const dir = mkdtempSync(join(tmpdir(), 'chg44-'));
  const r = spawnSync('bash', [script, dir, 'wire/x', 'main'], { encoding: 'utf8', cwd: dir });
  assert.notEqual(r.status, 0); assert.match(r.stdout, /^wire: (UNKNOWN|ERROR) \(/m);
  const e = spawnSync('bash', [script], { encoding: 'utf8' });
  assert.notEqual(e.status, 0); assert.match(e.stdout, /^wire: ERROR \(/m);
});

test('GAP1: the job reads the script from main and never from the delivery', () => {
  const job = workflow.split(/^  (?=[a-z-]+:\n)/m).find((j) => /name: wire\n/.test(j)) ?? '';
  assert.ok(job.length > 0, 'a job named wire exists');
  assert.match(job, /ref: main\n/); assert.match(job, /bash main-checkout\/engineering\/\.kaal\/wiring\/workflows\/wire-copy\.sh/);
  assert.ok(!/bash engineering\/\.kaal\/wiring\/workflows\/wire-copy\.sh/.test(job));
  assert.match(job, /outputs:\s*\n\s*result:/);
});
