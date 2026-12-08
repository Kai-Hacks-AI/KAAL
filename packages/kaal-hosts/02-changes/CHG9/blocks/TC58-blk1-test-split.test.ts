/*---
id: TC58
guid: a4fde352-7ee8-4c3e-9801-df46bcdc355f
verifies: [bddf1de9-f457-483e-a724-8882c8a5e7ad]
---*/
// Change Case of CHG9 (Amendment 5), a temporary bridge: the package test is split by folder into test:source (everything except the Cases of the Changes, the
// files under gaps or blocks) and test:changes (exactly those). Together they cover what plain test discovery covers, each file once; a failure of the solution and
// the evidence of a Change are both kept; and what test:source leaves out is printed. It dies with CHG9.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { discover, inChanges } from './discover.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const blocks = fileURLToPath(new URL('./', import.meta.url));
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts as Record<string, string>;
const { NODE_TEST_CONTEXT: _context, ...inherited } = process.env;
const node = (args: string[], cwd: string) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: inherited, timeout: 120_000 });
const source = (cwd: string, ...args: string[]) => node([join(blocks, 'run-source.ts'), ...args], cwd);
const changes = (cwd: string, ...args: string[]) => node([join(blocks, 'run-changes.ts'), ...args], cwd);
const tap = (out: string) => out.match(/^# (tests|pass|fail|skipped|cancelled|todo) \d+$/gm)?.join(' ');
const count = (out: string, key: string) => Number(new RegExp(`^# ${key} (\\d+)$`, 'm').exec(out)?.[1]);
const names = (out: string) => [...out.matchAll(/^\s*(?:not )?ok \d+ - (?!\S+\.(?:mjs|ts|js)\b)(.+?)(?: # .*)?$/gm)].map((m) => m[1]).sort();

const body = (name: string, how = '() => {}') => `import { test } from 'node:test';\ntest('${name}', ${how});\n`;
// A small package that has every kind of test file the runner finds, and the Cases of Changes in gaps and blocks folders.
const files: Record<string, string> = {
  'plain.test.mjs': body('plain passes'),
  'plainskip.test.mjs': body('plain skipped', "{ skip: 'a plain skip' }, () => {}"),
  'test-dash.mjs': body('dash prefix'),
  'thing-test.mjs': body('dash suffix'),
  'test/inner.mjs': body('in a test folder'),
  'sub/deep.test.mjs': body('deep'),
  'CHG1/gaps/g.case.test.mjs': body('GAP1 planned RED', "() => { throw new Error('a gap Case that is RED'); }"),
  'CHG1/blocks/b.test.mjs': body('BLK1 unknown', "{ skip: 'UNKNOWN: no evidence' }, () => {}"),
  'CHG2/gaps/g2.case.test.mjs': body('GAP2 passes'),
  'node_modules/dep/n.test.mjs': body('never run'),
};
const withFixture = (extra: Record<string, string>, check: (dir: string) => void) => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-split-'));
  try {
    for (const [name, text] of Object.entries({ ...files, ...extra })) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    check(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('TC58 verifies BLK1: the package declares test:source and test:changes, and test stays plain', () => {
  assert.equal(scripts.test, 'node --test');
  assert.equal(scripts['test:source'], 'node 02-changes/CHG9/blocks/run-source.ts');
  assert.equal(scripts['test:changes'], 'node 02-changes/CHG9/blocks/run-changes.ts');
  assert.equal(scripts['test:excluded'], undefined);
});

test('TC58 verifies BLK1: the two together run exactly what plain test discovery runs, each test once', () => {
  withFixture({}, (dir) => {
    const plain = node(['--test', '--test-reporter=tap'], dir);
    const s = source(dir, '--test-reporter=tap');
    const c = changes(dir, '--test-reporter=tap');
    const fromPlain = names(plain.stdout);
    assert.ok(fromPlain.length >= 8, fromPlain.join(', '));
    assert.deepEqual([...names(s.stdout), ...names(c.stdout)].sort(), fromPlain, 'every test of plain discovery runs, once, in one of the two');
    assert.ok(!names(s.stdout).includes('never run') && !names(c.stdout).includes('never run'));
    assert.equal(count(s.stdout, 'tests') + count(c.stdout, 'tests'), count(plain.stdout, 'tests'));
  });
});

test('TC58 verifies BLK1: test:source runs nothing under gaps or blocks, test:changes runs only that', () => {
  withFixture({}, (dir) => {
    const s = names(source(dir, '--test-reporter=tap').stdout);
    const c = names(changes(dir, '--test-reporter=tap').stdout);
    assert.deepEqual(c, ['BLK1 unknown # SKIP UNKNOWN: no evidence'.replace(/ # .*/, ''), 'GAP1 planned RED', 'GAP2 passes']);
    for (const x of c) assert.ok(!s.includes(x), `${x} is not in test:source`);
    for (const x of ['plain passes', 'plain skipped', 'dash prefix', 'dash suffix', 'in a test folder', 'deep']) assert.ok(s.includes(x), `${x} is in test:source`);
  });
});

test('TC58 verifies BLK1: what test:source leaves out is printed, with the count', () => {
  withFixture({}, (dir) => {
    const s = source(dir, '--test-reporter=tap');
    assert.match(s.stderr, /3 left out/);
    for (const f of ['CHG1/gaps/g.case.test.mjs', 'CHG1/blocks/b.test.mjs', 'CHG2/gaps/g2.case.test.mjs']) assert.ok(s.stderr.replaceAll('\\', '/').includes(`left out: ${f}`), f);
    assert.match(changes(dir, '--test-reporter=tap').stderr, /3 test file\(s\) run/);
  });
});

test('TC58 verifies BLK1: a plain skip or a failure of the solution is still counted in test:source, and a RED Case of a Change shows only in test:changes', () => {
  withFixture({}, (dir) => {
    const s = source(dir, '--test-reporter=tap');
    assert.equal(s.status, 0, s.stdout);
    assert.equal(count(s.stdout, 'skipped'), 1, 'the plain skip counts, so a strict row rejects it');
    assert.equal(count(s.stdout, 'fail'), 0);
    const c = changes(dir, '--test-reporter=tap');
    assert.equal(c.status, 1, 'the RED gap Case fails test:changes');
    assert.equal(count(c.stdout, 'fail'), 1);
  });
  withFixture({ 'broken.test.mjs': body('solution fails', "() => { throw new Error('the solution is broken'); }") }, (dir) => {
    const s = source(dir, '--test-reporter=tap');
    assert.equal(s.status, 1, 'a failure outside gaps and blocks fails test:source');
    assert.equal(count(s.stdout, 'fail'), 1);
    assert.equal(count(changes(dir, '--test-reporter=tap').stdout, 'fail'), 1, 'and does not fail test:changes');
  });
});

test('TC58 verifies BLK1: a package with no Case of a Change, and one that cannot be discovered, are said and never a quiet pass', () => {
  const plainOnly = { 'plain.test.mjs': body('plain passes') };
  const dir = mkdtempSync(join(tmpdir(), 'hosts-split-'));
  try {
    writeFileSync(join(dir, 'plain.test.mjs'), plainOnly['plain.test.mjs']);
    const c = changes(dir);
    assert.equal(c.status, 0);
    assert.match(c.stderr, /no Case of a Change/);
    assert.equal(source(dir, '--test-reporter=tap').status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const empty = mkdtempSync(join(tmpdir(), 'hosts-split-'));
  try {
    const s = source(empty);
    assert.equal(s.status, 2, 'nothing to run is UNKNOWN, never a pass');
    assert.match(s.stderr, /no test file to run/);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
});

test('TC58 verifies BLK1: in this package every test file the runner discovers is in exactly one of the two', () => {
  const found = discover(root);
  assert.ok(found.complete, 'the runner finished discovering');
  const both = found.files.filter(inChanges);
  const rest = found.files.filter((f) => !inChanges(f));
  assert.equal(both.length + rest.length, found.files.length);
  assert.ok(both.length > 0 && rest.length > 0);
  assert.ok(both.every((f) => /(^|[\\/])(gaps|blocks)[\\/]/.test(f)), 'what test:changes runs is all under gaps or blocks');
  assert.ok(rest.every((f) => !/(^|[\\/])(gaps|blocks)[\\/]/.test(f)), 'what test:source runs is none of it');
  assert.ok(both.some((f) => f.replaceAll('\\', '/').endsWith('CHG9/blocks/TC23-blk1.test.ts')), 'the release blocks are in test:changes');
  assert.ok(found.files.some((f) => f.includes('TC58')), 'discovery found this Case too');
});
