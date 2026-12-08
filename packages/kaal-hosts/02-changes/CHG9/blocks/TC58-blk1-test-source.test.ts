/*---
id: TC58
guid: 2ec49db1-8c28-43de-b562-3a0a61bf26ad
verifies: [bddf1de9-f457-483e-a724-8882c8a5e7ad]
---*/
// Change Case of CHG9 (Amendment 4), a temporary bridge: the package test without the release blocks (test:source), and the list of the Cases it leaves out
// (test:excluded). It proves the exclusion is exact and never silent: the excluded Cases are exactly the `BLK<n>:` ones, they are absent from the strict
// TAP counts, they are listed with id, title, reason and outcome, and a failing one still fails. It dies with CHG9.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const blocks = fileURLToPath(new URL('./', import.meta.url));
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts as Record<string, string>;
const source = join(blocks, 'source-without-release-blocks.ts');
const excluded = join(blocks, 'excluded.ts');
const reason = 'release block, judged at promotion through TC23';
const { NODE_TEST_CONTEXT: _context, ...inherited } = process.env;
const run = (script: string, cwd: string, ...args: string[]) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', env: inherited, timeout: 120_000 });
const summary = (tap: string, key: string) => Number(new RegExp(`^# ${key} (\\d+)$`, 'm').exec(tap)?.[1]);

// A small package with plain Cases and release blocks, the way the real one has them.
const fixture = (files: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-excluded-'));
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), `import { test } from 'node:test';\n${body}\n`);
  return dir;
};
const withFixture = (files: Record<string, string>, check: (dir: string) => void) => {
  const dir = fixture(files);
  try {
    check(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const plain = { 'plain.test.mjs': "test('plain passes', () => {});\ntest('plain skipped', { skip: 'a plain skip' }, () => {});" };
const blocksFile = (second = "test('BLK2: second', () => {});") => ({ 'blk.test.mjs': "test('BLK1: first', { skip: 'UNKNOWN: no evidence' }, () => {});\n" + second + "\ntest('BLK1 reader: stays', () => {});" });

test('TC58 verifies BLK1: the package declares test:source and test:excluded, and test stays plain', () => {
  assert.equal(scripts.test, 'node --test');
  assert.equal(scripts['test:source'], 'node 02-changes/CHG9/blocks/source-without-release-blocks.ts');
  assert.equal(scripts['test:excluded'], 'node 02-changes/CHG9/blocks/excluded.ts');
});

test('TC58 verifies BLK1: test:source leaves out exactly the BLK<n>: Cases, so they are in no strict TAP count, and every other skip still counts', () => {
  withFixture({ ...plain, ...blocksFile() }, (dir) => {
    const r = run(source, dir, '--test-reporter=tap');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    for (const gone of ['BLK1: first', 'BLK2: second']) assert.ok(!r.stdout.includes(gone), `${gone} is not in the run`);
    for (const stays of ['plain passes', 'plain skipped', 'BLK1 reader: stays']) assert.ok(r.stdout.includes(stays), `${stays} still runs`);
    assert.equal(summary(r.stdout, 'skipped'), 1, 'only the plain skip is counted; the release block is not counted as a skip');
    assert.equal(summary(r.stdout, 'fail'), 0);
  });
});

test('TC58 verifies BLK1: test:excluded lists each excluded Case with id, title, reason and outcome, and the list is exactly the Cases test:source left out', () => {
  withFixture({ ...plain, ...blocksFile() }, (dir) => {
    const r = run(excluded, dir);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const list = JSON.parse(r.stdout) as { id: string; title: string; reason: string; outcome: string }[];
    assert.deepEqual(list.map((c) => c.id).sort(), ['BLK1', 'BLK2']);
    assert.deepEqual(list.map((c) => c.title).sort(), ['first', 'second']);
    assert.ok(list.every((c) => c.reason.startsWith(reason)), 'the reason says why and by what it is judged');
    assert.deepEqual(Object.fromEntries(list.map((c) => [c.id, c.outcome])), { BLK1: 'skipped', BLK2: 'passed' });
    const full = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], { cwd: dir, encoding: 'utf8', env: inherited, timeout: 120_000 });
    const taken = run(source, dir, '--test-reporter=tap');
    const names = (tap: string) => new Set([...tap.matchAll(/^(?:not )?ok \d+ - ((?:BLK\d+: |plain|BLK1 reader).*?)(?: # .*)?$/gm)].map((m) => m[1]));
    assert.deepEqual([...names(full.stdout)].filter((n) => !names(taken.stdout).has(n)).sort(), ['BLK1: first', 'BLK2: second'], 'what the full run has and test:source has not is exactly the list');
  });
});

test('TC58 verifies BLK1: an excluded Case that fails makes test:excluded fail, so it cannot hide behind the exclusion', () => {
  withFixture({ ...plain, ...blocksFile("test('BLK2: second', () => { throw new Error('observed failure'); });") }, (dir) => {
    assert.equal(run(source, dir, '--test-reporter=tap').status, 0, 'test:source does not run it');
    const r = run(excluded, dir);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal((JSON.parse(r.stdout) as { id: string; outcome: string }[]).find((c) => c.id === 'BLK2')?.outcome, 'failed');
  });
});

test('TC58 verifies BLK1: test:excluded that cannot tell is exit 2, never a quiet empty list', () => {
  withFixture({ ...plain, ...blocksFile(), 'broken.test.mjs': 'this is not javascript (' }, (dir) => {
    assert.equal(run(excluded, dir).status, 2);
  });
});

test('TC58 verifies BLK1: in this package the list is exactly the BLK<n>: Cases the release-block files declare', () => {
  const wanted: string[] = [];
  for (const file of readdirSync(blocks).filter((f) => /^TC\d+-blk\d+.*\.test\.ts$/.test(f) && !f.startsWith('TC58'))) {
    for (const m of readFileSync(join(blocks, file), 'utf8').matchAll(/test\('(BLK\d+): /g)) wanted.push(m[1]);
  }
  const r = run(excluded, root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const list = JSON.parse(r.stdout) as { id: string; outcome: string; reason: string }[];
  assert.deepEqual(list.map((c) => c.id).sort(), wanted.sort());
  assert.ok(wanted.length >= 13, 'BLK1 and BLK4 to BLK15 are 13 Cases');
  assert.ok(list.every((c) => c.outcome === 'skipped' || c.outcome === 'passed'));
  assert.ok(list.every((c) => c.reason.startsWith(reason)));
});
