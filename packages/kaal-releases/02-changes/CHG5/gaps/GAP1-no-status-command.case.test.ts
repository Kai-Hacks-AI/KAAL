/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): `status` maps the observed results of the Cases that verify a release (roles tag, referenced, outstanding; supplied Observer report) to its state, by the table of the PLAN; a missing report, a role without a result, or an UNKNOWN that matters is `unknown`; closed carries findings and is never reopened; the release id may change without effect. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
type Result = 'GREEN' | 'RED' | 'UNKNOWN';
const G = '00000000-0000-4000-8000-000000000001';
const caseGuid = (role: string) => ({ tag: '00000000-0000-4000-8000-0000000000a1', referenced: '00000000-0000-4000-8000-0000000000a2', outstanding: '00000000-0000-4000-8000-0000000000a3' })[role]!;

function pkg(id = 'REL1', roles = ['tag', 'referenced', 'outstanding']): string {
  const root = mkdtempSync(join(tmpdir(), 'state-'));
  const put = (path: string, text: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  // The place is unrelated to the id: the release is found by its frontmatter.
  put('02-releases/anywhere/release.md', `---\nid: ${id}\nkind: release\nguid: ${G}\nversion: 0.0.1-rc.0\n---\n`);
  for (const role of roles) put(`02-releases/anywhere/${role}.test.ts`, `/*---\nid: TCx\nguid: ${caseGuid(role)}\nverifies: [${G}]\nrole: ${role}\n---*/\n`);
  return root;
}
function status(root: string, results?: Partial<Record<'tag' | 'referenced' | 'outstanding', Result>>, complete = true, execution = 'succeeded') {
  const args = [cli, 'status', '--root', root];
  if (results) {
    const report = { schema: 'kaal-tests/observer@1', cases: Object.fromEntries(Object.entries(results).map(([role, r]) => [caseGuid(role), r])), execution: Object.fromEntries(Object.keys(results).map((role) => [caseGuid(role), execution])), complete };
    writeFileSync(join(root, 'report.json'), JSON.stringify(report));
    args.push('--report', join(root, 'report.json'));
  }
  const r = spawnSync('node', args, { encoding: 'utf8' });
  const out = r.stdout.trim() ? JSON.parse(r.stdout) : undefined;
  return { code: r.status, out, release: out?.detail?.releases?.[0] as { state: string; findings: string[] } | undefined };
}

const table: Array<[Result, Result, Result, string]> = [
  ['GREEN', 'GREEN', 'RED', 'closed'], ['GREEN', 'GREEN', 'UNKNOWN', 'closed'], ['GREEN', 'GREEN', 'GREEN', 'closed'],
  ['RED', 'RED', 'GREEN', 'not-started'], ['RED', 'GREEN', 'RED', 'open'], ['RED', 'GREEN', 'GREEN', 'ready'],
  ['RED', 'GREEN', 'UNKNOWN', 'unknown'], ['RED', 'UNKNOWN', 'GREEN', 'unknown'], ['UNKNOWN', 'GREEN', 'GREEN', 'unknown'],
];
for (const [tag, referenced, outstanding, state] of table) {
  test(`tag ${tag}, referenced ${referenced}, outstanding ${outstanding} is ${state}`, () => {
    const r = status(pkg(), { tag, referenced, outstanding });
    assert.equal(r.release?.state, state);
    assert.equal(r.code, state === 'unknown' ? 2 : 0);
  });
}

test('closed with work not done carries a finding and is never reopened', () => {
  assert.deepEqual(status(pkg(), { tag: 'GREEN', referenced: 'GREEN', outstanding: 'RED' }).release?.findings, ['outstanding-work']);
  assert.deepEqual(status(pkg(), { tag: 'GREEN', referenced: 'GREEN', outstanding: 'UNKNOWN' }).release?.findings, ['work-evidence-missing']);
});

test('no report is unknown; a missing tag result is unknown; missing work results never block a proven closure', () => {
  assert.equal(status(pkg()).code, 2);
  assert.equal(status(pkg(), { referenced: 'GREEN', outstanding: 'GREEN' }).release?.state, 'unknown');
  assert.notEqual(status(pkg(), { tag: 'RED', referenced: 'RED', outstanding: 'GREEN' }, false).release?.state, 'not-started');
  for (const results of [{ tag: 'GREEN' }, { tag: 'GREEN', referenced: 'UNKNOWN' }, { tag: 'GREEN', outstanding: 'UNKNOWN' }] as const) {
    const r = status(pkg(), results);
    assert.equal(r.release?.state, 'closed');
    assert.deepEqual(r.release?.findings, ['work-evidence-missing']);
    assert.equal(r.code, 0);
  }
  const noCases = status(pkg('REL1', ['tag']), { tag: 'GREEN' });
  assert.equal(noCases.release?.state, 'closed');
  assert.deepEqual(noCases.release?.findings, ['work-evidence-missing']);
  assert.equal(status(pkg('REL1', ['tag']), { tag: 'RED' }).release?.state, 'unknown', 'no tag and no work Cases is not a state');
});

test('the release id is narrative: renumbering changes no state', () => {
  const results = { tag: 'RED', referenced: 'GREEN', outstanding: 'GREEN' } as const;
  assert.equal(status(pkg('REL1'), results).release?.state, status(pkg('REL9'), results).release?.state);
});

test('a result counts only when its Case executed successfully', () => {
  const all = { tag: 'RED', referenced: 'RED', outstanding: 'GREEN' } as const;
  for (const execution of ['failed', 'not-run']) assert.equal(status(pkg(), all, true, execution).release?.state, 'unknown', execution);
  assert.equal(status(pkg(), { tag: 'GREEN', referenced: 'RED', outstanding: 'GREEN' }, true, 'failed').release?.state, 'unknown', 'a tag result of a failed execution establishes no closure');
});

test('incomplete discovery never answers PASS, while a proven closure still reads closed', () => {
  const root = pkg();
  symlinkSync(root, join(root, 'loop'));
  const r = status(root, { tag: 'GREEN', referenced: 'GREEN', outstanding: 'GREEN' });
  assert.equal(r.release?.state, 'closed');
  assert.equal(r.code, 2);
});
