/*---
id: TC20
guid: 7840c474-4b85-44a5-acf8-cd96d3cf7d30
verifies: [3b7a540f-496f-48b9-9f77-7fb02bee06e4]
---*/
// Target Test Case of REQ16: the command lists the Changes of a package as one SHARES result, never as a judgement.
// RED at this PLAN: the command has no `list` yet. It verifies through the public interface (the command as a consumer runs it) and
// reads no internals. Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkgRoot = join(import.meta.dirname, '..');
const script = join(pkgRoot, '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout };
}
const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'tc20-'));
  const [c, g, req, tcase] = Array.from({ length: 4 }, () => randomUUID());
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c, 'release: any pointer\n'));
  put(root, '02-changes/CHG1/plan.md', meta('PLN1', randomUUID()));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', g, `targets: [${req}]\n`));
  put(root, '02-changes/CHG1/gaps/TCa.test.ts', `/*---\nid: TCa\nguid: ${tcase}\nverifies: [${g}]\n---*/\n`);
  return { root, c, tcase };
}

test('TC20: list prints the listing as one SHARES result, with the release as written and delivery derived from the report', () => {
  const f = fixture();
  const r = run('list', '--package', f.root);
  assert.equal(r.code, 0);
  const result = JSON.parse(r.out);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.outcome, undefined, 'a listing is an observation: it carries no outcome of its own');
  const [c] = result.detail.changes;
  assert.deepEqual([c.id, c.guid, c.release, c.delivered], ['CHG1', f.c, 'any pointer', 'UNKNOWN']);
  const report = join(f.root, 'report.json');
  writeFileSync(report, JSON.stringify({ schema: 'kaal-tests/observer@1', complete: true, execution: { [f.tcase]: 'succeeded' }, cases: { [f.tcase]: 'GREEN' } }));
  assert.equal(JSON.parse(run('list', '--package', f.root, '--report', report).out).detail.changes[0].delivered, 'GREEN');
  assert.deepEqual(JSON.parse(run('list', '--package', f.root, '--open', '--report', report).out).detail.changes, [], '--open leaves out the delivered Change');
});

test('TC20: an empty listing is a successful observation (exit 0), and a wrong invocation is ERROR (exit 3), never PASS', () => {
  const empty = run('list', '--package', mkdtempSync(join(tmpdir(), 'tc20-')));
  assert.equal(empty.code, 0, 'a package with no Change lists nothing and succeeds');
  assert.deepEqual(JSON.parse(empty.out).detail.changes, []);
  const f = fixture();
  const report = join(f.root, 'report.json');
  writeFileSync(report, JSON.stringify({ schema: 'kaal-tests/observer@1', complete: true, execution: { [f.tcase]: 'succeeded' }, cases: { [f.tcase]: 'GREEN' } }));
  const none = run('list', '--package', f.root, '--open', '--report', report);
  assert.equal(none.code, 0, 'an empty open list succeeds');
  assert.deepEqual(JSON.parse(none.out).detail.changes, []);
  assert.equal(JSON.parse(run('list', '--package', f.root, '--report', join(f.root, 'missing.json')).out).detail.changes[0].delivered, 'UNKNOWN', 'a missing report leaves delivery UNKNOWN, no error');
  assert.equal(run('list', '--nonsense').code, 3);
  assert.equal(run('list', '--package', join(tmpdir(), 'tc20-does-not-exist')).code, 3);
});

test('TC20: a readable package folder with no Change is a success, but a location that is not a folder is ERROR, an existing regular file included', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc20-'));
  assert.equal(run('list', '--package', root).code, 0, 'an empty folder is a successful, empty observation');
  const file = join(root, 'a-file.md');
  writeFileSync(file, 'not a package');
  const r = run('list', '--package', file);
  assert.equal(r.code, 3, 'a regular file is not a package');
  assert.equal(JSON.parse(r.out).execution, 'ERROR');
});

test('TC20: a package folder that cannot be read, or whose enumeration fails, is ERROR and never an empty observation', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc20-'));
  writeFileSync(join(root, '02-changes'), 'a file where the Change folder should be'); // enumeration fails with ENOTDIR
  const r = run('list', '--package', root);
  assert.equal(r.code, 3, 'a failed enumeration is ERROR');
  assert.equal(JSON.parse(r.out).execution, 'ERROR');
  if (typeof process.getuid === 'function' && process.getuid() !== 0) { // a root user can read anything
    const locked = mkdtempSync(join(tmpdir(), 'tc20-'));
    mkdirSync(join(locked, '02-changes'));
    chmodSync(join(locked, '02-changes'), 0o000);
    try { for (const command of ['list', 'check']) assert.equal((command === 'list' ? run('list', '--package', locked) : run(command, locked)).code, 3, `${command}: an unreadable directory is ERROR`); } finally { chmodSync(join(locked, '02-changes'), 0o755); }
  }
});
