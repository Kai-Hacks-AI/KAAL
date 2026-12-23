/*---
id: TC105
guid: 0fc7cb6a-54a1-4cba-91dc-4699d5f0b5a4
verifies: [d262c431-1be3-46c9-bd0c-42335c11dd64]
hosts:
  abstraction: os
target: [real]
---*/
// REQ16 runNodeTests, through the public library only. OS agnostic: the same Case and the same expected answers on every host.
// The reporter module sits under a folder whose path holds a space; on Windows its absolute path also starts with a drive letter, which
// Node's loader would read as a URL scheme if HOSTS passed the path as it is (GUIDES #5272). This Case itself runs inside a test run, so it
// also shows that a nested run reports on its own.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { runNodeTests } from '@kaihacksai/kaal-hosts';

const text = (bytes: Uint8Array): string => Buffer.from(bytes).toString('utf8');
const code = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return undefined; };

function withFixture(body: (f: { reporter: string; passing: string; failing: string }) => void): void {
  const root = mkdtempSync(join(tmpdir(), 'tc105 '));
  try {
    mkdirSync(join(root, 'a b'));
    const reporter = join(root, 'a b', 'reporter.mjs');
    writeFileSync(reporter, 'export default async function* (source) { for await (const e of source) if (e.type === "test:pass" || e.type === "test:fail") yield `${e.type === "test:pass" ? "PASSED" : "FAILED"} ${e.data.name}\\n`; }\n');
    const passing = join(root, 'a b', 'one.test.mjs');
    writeFileSync(passing, 'import { test } from "node:test"; test("one", () => {});\n');
    const failing = join(root, 'a b', 'two.test.mjs');
    writeFileSync(failing, 'import { test } from "node:test"; test("two", () => { throw new Error("no"); });\n');
    body({ reporter, passing, failing });
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('TC105 verifies REQ16: a reporter module given by path loads and reports on this host', () => {
  withFixture((f) => {
    const r = runNodeTests([f.passing], { reporterModule: f.reporter });
    assert.equal(r.outcome, 'PASS');
    const d = r.detail as { started: boolean; status: number; stdout: Uint8Array; stderr: Uint8Array };
    assert.equal(d.started, true);
    assert.equal(d.status, 0, text(d.stderr));
    assert.equal(text(d.stdout), 'PASSED one\n');
  });
});

test('TC105 verifies REQ16: a failing test is reported, and its status is the caller\'s to judge', () => {
  withFixture((f) => {
    const r = runNodeTests([f.passing, f.failing], { reporterModule: f.reporter });
    assert.equal(r.outcome, 'PASS');
    const d = r.detail as { status: number; stdout: Uint8Array };
    assert.notEqual(d.status, 0);
    assert.deepEqual(text(d.stdout).split('\n').filter(Boolean).sort(), ['FAILED two', 'PASSED one']);
  });
});

test('TC105 verifies REQ16: a built-in reporter is passed by name', () => {
  withFixture((f) => {
    const d = runNodeTests([f.passing], { reporter: 'tap' }).detail as { status: number; stdout: Uint8Array };
    assert.equal(d.status, 0);
    assert.match(text(d.stdout), /^ok 1 - one$/m);
  });
});

test('TC105 verifies REQ16: misuse is USAGE, never a run', () => {
  assert.equal(code(() => runNodeTests([], {})), 'USAGE');
  assert.equal(code(() => runNodeTests(['x.test.mjs'], { reporter: './reporter.mjs' })), 'USAGE');
  assert.equal(code(() => runNodeTests(['x.test.mjs'], { reporter: 'tap', reporterModule: 'r.mjs' })), 'USAGE');
});
