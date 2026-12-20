/*---
id: TC29
guid: 634ef956-2b6c-439d-a706-4f113ba767cb
verifies: [c6e2ef2f-00c3-499d-8b9d-28379044cc1a]
---*/
// Target Test Case of REQ21: an element states its kind, the listing reads it, older elements keep their place-derived kind, and the check reports a kind that disagrees with the place.
// RED at this PLAN: the listing reads no kind and the check reports no REQ21 fact. It verifies through the public interface (the command and the public check). Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../13-source/skills/kaal-changes/libs/check.ts';

const script = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout };
}
const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
function fixture(kinds: boolean) {
  const root = mkdtempSync(join(tmpdir(), 'tc29-'));
  const [c, gap, req] = [randomUUID(), randomUUID(), randomUUID()];
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/change.md', meta('CHG1', c, kinds ? 'kind: change\n' : ''));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', gap, (kinds ? 'kind: gap\n' : '') + `targets: [${req}]\n`));
  return { root, c, gap, req };
}

test('TC29: the listing carries the kind the elements state; elements with no kind get the kind of their place', () => {
  for (const stated of [true, false]) {
    const f = fixture(stated);
    const d = JSON.parse(run('list', '--package', f.root).out).detail;
    assert.equal(d.changes[0].kind, 'change');
    assert.equal(d.gaps[0].kind, 'gap');
  }
});

test('TC29: the check reports a kind that disagrees with the place, and nothing for a matching kind or none', () => {
  const ok = fixture(true);
  assert.deepEqual(check(ok.root).filter((x) => (x.rule as string) === 'REQ21'), []);
  const none = fixture(false);
  assert.deepEqual(check(none.root).filter((x) => (x.rule as string) === 'REQ21'), [], 'older elements yield no fact');
  const bad = fixture(true);
  put(bad.root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', bad.gap, `kind: change\ntargets: [${bad.req}]\n`));
  const facts = check(bad.root).filter((x) => (x.rule as string) === 'REQ21');
  assert.equal(facts.length, 1);
  assert.deepEqual([facts[0]!.element, facts[0]!.found, facts[0]!.expected], ['02-changes/CHG1/gaps/GAP1-a.md', 'change', 'gap']);
});
