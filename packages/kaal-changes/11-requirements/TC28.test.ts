/*---
id: TC28
guid: 7bd4c933-bbad-48e7-bdb4-7de894a9b7b8
verifies: [26ba57f8-c8ff-4ac4-bafa-66f8c71bdb34]
---*/
// Target Test Case of REQ20: `list [<kind>]` lists the kinds CHANGES owns, grouped when no kind is given, and an unknown kind is ERROR.
// RED at this PLAN: the command has no kinds yet. It verifies through the public interface (the command as a consumer runs it) and reads no internals.
// Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout };
}
const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function fixture(kinds: boolean) {
  const root = mkdtempSync(join(tmpdir(), 'tc28-'));
  const [c, gap, req] = [randomUUID(), randomUUID(), randomUUID()];
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c, kinds ? 'kind: change\n' : ''));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', gap, (kinds ? 'kind: gap\n' : '') + `targets: [${req}]\n`));
  return { root, c, gap, req };
}

test('TC28: with no kind, the command lists every kind CHANGES owns, grouped, and a Gap names the Change that holds it', () => {
  const f = fixture(true);
  const r = run('list', '--package', f.root);
  assert.equal(r.code, 0, 'a list is an observation');
  const d = JSON.parse(r.out).detail;
  assert.deepEqual(d.changes.map((c: { id: string }) => c.id), ['CHG1']);
  assert.deepEqual(d.gaps.map((x: { id: string; change: string; guid: string }) => [x.id, x.change, x.guid]), [['GAP1', 'CHG1', f.gap]]);
});

test('TC28: a Gap that no Change has taken up is listed too, found by its kind, with no Change', () => {
  const f = fixture(true);
  const lone = randomUUID();
  put(f.root, '01-backlog/GAP7-lone.md', meta('GAP7', lone, `kind: gap\ntargets: [${f.req}]\n`));
  const gaps = JSON.parse(run('list', 'gap', '--package', f.root).out).detail.gaps as { id: string; change: string | null; guid: string }[];
  assert.deepEqual(gaps.map((x) => [x.id, x.change]).sort(), [['GAP1', 'CHG1'], ['GAP7', null]], 'the Gap without a Change is listed with no Change');
  assert.equal(gaps.find((x) => x.id === 'GAP7')!.guid, lone);
  assert.deepEqual(JSON.parse(run('list', '--package', f.root).out).detail.changes.map((c: { id: string }) => c.id), ['CHG1'], 'a Gap alone is no Change');
});

test('TC28: with a kind, the command lists that kind only', () => {
  const f = fixture(true);
  const gaps = JSON.parse(run('list', 'gap', '--package', f.root).out).detail;
  assert.equal(gaps.gaps.length, 1);
  assert.equal(gaps.changes, undefined, 'the other kind is not listed');
  const changes = JSON.parse(run('list', 'change', '--package', f.root).out).detail;
  assert.equal(changes.changes.length, 1);
  assert.equal(changes.gaps, undefined);
});

test('TC28: a kind that is not owned is ERROR (exit 3) and the diagnostic names the valid kinds; a folder that is not readable is ERROR too', () => {
  const f = fixture(true);
  const r = run('list', 'block', '--package', f.root);
  assert.equal(r.code, 3);
  const result = JSON.parse(r.out);
  assert.equal(result.execution, 'ERROR');
  const message = JSON.stringify(result.diagnostics);
  assert.ok(message.includes('change') && message.includes('gap'), 'the valid kinds are named');
  assert.equal(run('list', '--package', join(f.root, 'does-not-exist')).code, 3);
});

test('TC28: a package with no Change lists nothing and is a successful observation', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc28-'));
  const r = run('list', '--package', root);
  assert.equal(r.code, 0);
  const d = JSON.parse(r.out).detail;
  assert.deepEqual([d.changes, d.gaps], [[], []]);
});

test('TC28: help names the kinds', () => {
  const r = run('help');
  assert.equal(r.code, 0);
  assert.match(r.out, /change/); assert.match(r.out, /gap/);
});
