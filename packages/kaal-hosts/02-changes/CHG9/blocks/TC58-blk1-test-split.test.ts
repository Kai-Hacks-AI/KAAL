/*---
id: TC58
guid: a4fde352-7ee8-4c3e-9801-df46bcdc355f
verifies: [bddf1de9-f457-483e-a724-8882c8a5e7ad]
---*/
// Change Case of CHG9 (Amendments 5 to 7), a temporary bridge: the package test is split by whole folder into test:source (everything outside the two folders),
// test:changes (every file under 02-changes/) and test:releases (every file under 02-releases/). Together the three cover what plain test discovery covers, each file once; a failure of the solution and
// the evidence of a Change are both kept; and what test:source leaves out is printed. It dies with CHG9.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { discover, kindOf } from './discover.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const blocks = fileURLToPath(new URL('./', import.meta.url));
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts as Record<string, string>;
const { NODE_TEST_CONTEXT: _context, ...inherited } = process.env;
const node = (args: string[], cwd: string) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: inherited, timeout: 120_000 });
const source = (cwd: string, ...args: string[]) => node([join(blocks, 'run-source.ts'), ...args], cwd);
const changes = (cwd: string, ...args: string[]) => node([join(blocks, 'run-changes.ts'), ...args], cwd);
const releases = (cwd: string, ...args: string[]) => node([join(blocks, 'run-releases.ts'), ...args], cwd);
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
  '02-changes/CHG1/gaps/g.case.test.mjs': body('GAP1 planned RED', "() => { throw new Error('a gap Case that is RED'); }"),
  '02-changes/CHG1/blocks/b.test.mjs': body('BLK1 unknown', "{ skip: 'UNKNOWN: no evidence' }, () => {}"),
  '02-changes/CHG2/gaps/g2.case.test.mjs': body('GAP2 passes'),
  '02-releases/REL1/r.test.mjs': body('REL1 release block', "{ skip: 'UNKNOWN: no evidence' }, () => {}"),
  'solution/gaps/s.test.mjs': body('a solution Case in a folder named gaps'),
  'solution/blocks/s.test.mjs': body('a solution Case in a folder named blocks'),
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

test('TC58 verifies BLK1: the package declares test:source, test:changes and test:releases, and test stays plain', () => {
  assert.equal(scripts.test, 'node --test');
  assert.equal(scripts['test:source'], 'node 02-changes/CHG9/blocks/run-source.ts');
  assert.equal(scripts['test:changes'], 'node 02-changes/CHG9/blocks/run-changes.ts');
  assert.equal(scripts['test:releases'], 'node 02-changes/CHG9/blocks/run-releases.ts');
  assert.equal(scripts['test:excluded'], undefined);
});

test('TC58 verifies BLK1: the three together run exactly what plain test discovery runs, each test once', () => {
  withFixture({}, (dir) => {
    const plain = node(['--test', '--test-reporter=tap'], dir);
    const s = source(dir, '--test-reporter=tap');
    const c = changes(dir, '--test-reporter=tap');
    const r = releases(dir, '--test-reporter=tap');
    const fromPlain = names(plain.stdout);
    assert.ok(fromPlain.length >= 10, fromPlain.join(', '));
    assert.deepEqual([...names(s.stdout), ...names(c.stdout), ...names(r.stdout)].sort(), fromPlain, 'every test of plain discovery runs, once, in one of the three');
    for (const out of [s.stdout, c.stdout, r.stdout]) assert.ok(!names(out).includes('never run'));
    assert.equal(count(s.stdout, 'tests') + count(c.stdout, 'tests') + count(r.stdout, 'tests'), count(plain.stdout, 'tests'));
  });
});

test('TC58 verifies BLK1: test:changes runs only what is under 02-changes, test:releases only what is under 02-releases, and test:source neither', () => {
  withFixture({}, (dir) => {
    const s = names(source(dir, '--test-reporter=tap').stdout);
    const c = names(changes(dir, '--test-reporter=tap').stdout);
    const r = names(releases(dir, '--test-reporter=tap').stdout);
    assert.deepEqual(c, ['BLK1 unknown', 'GAP1 planned RED', 'GAP2 passes']);
    assert.deepEqual(r, ['REL1 release block']);
    for (const x of [...c, ...r]) assert.ok(!s.includes(x), `${x} is not in test:source`);
    for (const x of ['plain passes', 'plain skipped', 'dash prefix', 'dash suffix', 'in a test folder', 'deep', 'a solution Case in a folder named gaps', 'a solution Case in a folder named blocks']) assert.ok(s.includes(x), `${x} is in test:source`);
  });
});

test('TC58 verifies BLK1: what test:source leaves out is printed, with the count', () => {
  withFixture({}, (dir) => {
    const s = source(dir, '--test-reporter=tap');
    assert.match(s.stderr, /4 left out/);
    for (const f of ['02-changes/CHG1/gaps/g.case.test.mjs', '02-changes/CHG1/blocks/b.test.mjs', '02-changes/CHG2/gaps/g2.case.test.mjs', '02-releases/REL1/r.test.mjs']) assert.ok(s.stderr.replaceAll('\\', '/').includes(`left out: ${f}`), f);
    assert.match(changes(dir, '--test-reporter=tap').stderr, /3 test file\(s\) run/);
    assert.match(releases(dir, '--test-reporter=tap').stderr, /1 test file\(s\) run/);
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
    assert.equal(count(c.stdout, 'skipped'), 1, 'a block under 02-changes is run, and skips, in test:changes');
    const r = releases(dir, '--test-reporter=tap');
    assert.equal(r.status, 0, 'a release block that is UNKNOWN does not fail test:releases, and shows there as skipped');
    assert.equal(count(r.stdout, 'skipped'), 1);
    assert.equal(count(r.stdout, 'fail'), 0);
  });
  withFixture({ 'broken.test.mjs': body('solution fails', "() => { throw new Error('the solution is broken'); }") }, (dir) => {
    const s = source(dir, '--test-reporter=tap');
    assert.equal(s.status, 1, 'a failure outside the two folders fails test:source');
    assert.equal(count(s.stdout, 'fail'), 1);
    assert.equal(count(changes(dir, '--test-reporter=tap').stdout, 'fail'), 1, 'and test:changes shows only its own gap Case');
    assert.equal(count(releases(dir, '--test-reporter=tap').stdout, 'fail'), 0);
  });
});

test('TC58 verifies BLK1: runner arguments reach each script, so a JUnit report names each Case with its file', () => {
  withFixture({}, (dir) => {
    for (const [script, file] of [[source, 'plain.test.mjs'], [changes, 'g.case.test.mjs'], [releases, 'r.test.mjs']] as const) {
      const out = script(dir, '--test-reporter=junit').stdout;
      assert.match(out, /<testsuites/);
      assert.ok(out.includes(file), `the report of ${file} carries its file`);
    }
  });
});

test('TC58 verifies BLK1: an empty scope is said and is exit 0, a failed discovery is exit 2, and nothing to run in test:source is exit 2', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-split-'));
  try {
    writeFileSync(join(dir, 'plain.test.mjs'), body('plain passes'));
    for (const script of [changes, releases]) {
      const r = script(dir);
      assert.equal(r.status, 0, 'a package with no Case of that kind has an intentionally empty scope');
      assert.match(r.stderr, /empty scope, not a failed discovery/);
      assert.equal(r.stdout, '', 'an empty scope says so on standard error and prints nothing as a result');
    }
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
  // A file that takes the runner down while it discovers: no summary, so the discovery did not finish. Never a quiet pass, in any of the three.
  withFixture({ 'killer.test.mjs': "process.kill(process.ppid, 'SIGKILL');\n" }, (broken) => {
    for (const script of [source, changes, releases]) {
      const r = script(broken, '--test-reporter=tap');
      assert.equal(r.status, 2, r.stdout + r.stderr);
      assert.match(r.stderr, /did not finish discovering/);
    }
  });
});

test('TC58 verifies BLK1: in this package every test file the runner discovers is in exactly one of the three, by its first folder', () => {
  const found = discover(root);
  assert.ok(found.complete, 'the runner finished discovering');
  const first = (f: string) => f.replaceAll('\\', '/').split('/')[0];
  const ch = found.files.filter((f) => kindOf(f) === 'changes');
  const rel = found.files.filter((f) => kindOf(f) === 'releases');
  const rest = found.files.filter((f) => kindOf(f) === 'source');
  assert.equal(ch.length + rel.length + rest.length, found.files.length, 'each file is of exactly one kind');
  assert.ok(ch.length > 0 && rest.length > 0);
  assert.equal(rel.length, 0, '02-releases does not exist yet, so test:releases has an empty scope');
  assert.ok(ch.every((f) => first(f) === '02-changes'), 'what test:changes runs is all under 02-changes');
  assert.ok(rest.every((f) => !['02-changes', '03-changes', '02-releases'].includes(first(f))), 'what test:source runs is none of it');
  assert.ok(ch.some((f) => f.replaceAll('\\', '/').endsWith('CHG9/blocks/TC23-blk1.test.ts')), 'the release blocks run in test:changes until they move');
  assert.ok(found.files.some((f) => f.includes('TC58')), 'discovery found this Case too');
  const here = (new URL('../../../', import.meta.url), fileURLToPath(new URL('../../../', import.meta.url)));
  assert.ok(here.length > 0);
});
