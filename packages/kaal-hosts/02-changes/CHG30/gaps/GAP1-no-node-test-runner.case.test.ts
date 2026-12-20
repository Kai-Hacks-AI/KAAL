/*---
id: TC103
guid: 8cedf0fd-c55e-4c61-a75d-404cb931fee0
verifies: [73ae55d2-fb01-4317-90e3-fc7162a501d7]
---*/
// Change Test Case of CHG30: tests the delta only. It runs and reads no other Test Case. RED until runNodeTests exists.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';

const h = hosts as any;

const fixture = (): { root: string; reporter: string; passing: string } => {
  // A folder whose path holds a space: the reporter must still load (on Windows a drive letter too, #5272).
  // This Case runs inside node --test itself, so it also shows that a nested run reports on its own.
  const root = mkdtempSync(join(tmpdir(), 'tc103 '));
  mkdirSync(join(root, 'a b'));
  const reporter = join(root, 'a b', 'reporter.mjs');
  writeFileSync(reporter, 'export default async function* (source) { for await (const e of source) if (e.type === "test:pass") yield `PASSED ${e.data.name}\\n`; }\n');
  const passing = join(root, 'a b', 'one.test.mjs');
  writeFileSync(passing, 'import { test } from "node:test"; test("one", () => {});\n');
  return { root, reporter, passing };
};

test('TC103 verifies GAP1: a reporter module given by path loads and reports, on every host', () => {
  const f = fixture();
  try {
    const r = h.runNodeTests([f.passing], { reporterModule: f.reporter });
    assert.equal(r.outcome, 'PASS');
    assert.equal(r.detail.started, true);
    assert.equal(r.detail.status, 0, Buffer.from(r.detail.stderr).toString('utf8'));
    assert.equal(Buffer.from(r.detail.stdout).toString('utf8'), 'PASSED one\n');
  } finally { rmSync(f.root, { recursive: true, force: true }); }
});

test('TC103 verifies GAP1: a built-in reporter is passed by name', () => {
  const f = fixture();
  try {
    const r = h.runNodeTests([f.passing], { reporter: 'tap' });
    assert.equal(r.detail.status, 0);
    assert.match(Buffer.from(r.detail.stdout).toString('utf8'), /^ok 1 - one$/m);
  } finally { rmSync(f.root, { recursive: true, force: true }); }
});

test('TC103 verifies GAP1: an unknown reporter name, or both a name and a module, is misuse', () => {
  const usage = (e: any) => e.name === 'HostsError' && e.code === 'USAGE';
  assert.throws(() => h.runNodeTests(['x.test.mjs'], { reporter: './reporter.mjs' }), usage);
  assert.throws(() => h.runNodeTests(['x.test.mjs'], { reporter: 'tap', reporterModule: '/r.mjs' }), usage);
});
