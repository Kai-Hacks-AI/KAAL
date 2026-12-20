/*---
id: TC22
guid: 5c663911-58b9-444b-94cd-38d4ed2f0f2f
verifies: [27dfc99d-eeb4-4264-8e8b-2e72bff1d064]
---*/
// Change Case of CHG5 (dies with the Change): the three reusable checks give their verdict from explicit evidence, independently, UNKNOWN for missing evidence, never reaching another capability. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const G = '00000000-0000-4000-8000-000000000001';
const C1 = '00000000-0000-4000-8000-0000000000c1';

function pkg(files: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'check-'));
  const all: Record<string, string> = {
    'package.json': JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0' }),
    '02-releases/anywhere/release.md': `---\nid: REL1\nkind: release\nguid: ${G}\nversion: 0.0.1-rc.0\n---\n`,
    ...files,
  };
  for (const [path, text] of Object.entries(all)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
  return root;
}
const check = (kind: string, root: string, extra: string[] = []) => {
  const r = spawnSync('node', [cli, 'check', kind, '--root', root, '--release', G, ...extra], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout };
};
const file = (root: string, name: string, value: unknown) => { writeFileSync(join(root, name), JSON.stringify(value)); return join(root, name); };
const change = (guid: string, release: string | null, id = 'CHG1') => `---\nid: ${id}\nkind: change\nguid: ${guid}\nrelease: ${release}\n---\n`;
const report = (cases: Record<string, string>, complete = true, execution = 'succeeded') => ({ schema: 'kaal-tests/observer@1', cases, execution: Object.fromEntries(Object.keys(cases).map((k) => [k, execution])), complete });

test('tag: GREEN only for the expected tag on main whose commit holds this Release object (guid and version)', () => {
  const root = pkg();
  const name = '@kaihacksai/kaal-x@0.0.1-rc.0';
  const sha = 'a'.repeat(40);
  const rel = (guid = G, version = '0.0.1-rc.0') => [{ guid, version }];
  const tag = (tags: unknown, complete = true) => check('tag', root, ['--tags', file(root, 't.json', { complete, tags })]).code;
  assert.equal(tag([{ name, commit: sha, onMain: true, releases: rel() }]), 0);
  assert.equal(tag([]), 1);
  assert.equal(tag([{ name, commit: sha, onMain: false, releases: rel() }]), 1, 'not on main is no valid tag');
  assert.equal(tag([{ name, commit: sha, onMain: true, releases: [] }]), 1, 'the tagged commit holds no Release object');
  assert.equal(tag([{ name, commit: sha, onMain: true, releases: rel('00000000-0000-4000-8000-0000000000ff') }]), 1, 'another guid');
  assert.equal(tag([{ name, commit: sha, onMain: true, releases: rel(G, '0.0.1-rc.9') }]), 1, 'another version');
  assert.equal(tag([{ name, commit: sha, onMain: true }]), 2, 'no evidence of the tagged commit is UNKNOWN');
  assert.equal(tag([{ name, commit: sha, releases: rel() }]), 2, 'no evidence of main ancestry is UNKNOWN, never RED');
  assert.equal(tag([{ name, onMain: true, releases: rel() }]), 2, 'no tagged commit identity is UNKNOWN');
  assert.equal(tag([{ name, commit: 'not-a-commit', onMain: true, releases: rel() }]), 2, 'a malformed commit identity is UNKNOWN');
  assert.equal(tag([], false), 2, 'an incomplete list is not absence');
  assert.equal(check('tag', root).code, 2, 'no tag list is UNKNOWN');
});

test('referenced: discovered by frontmatter and the release guid wherever the Change sits', () => {
  assert.equal(check('referenced', pkg({ 'anywhere/else/change.md': change('00000000-0000-4000-8000-0000000000d1', G) })).code, 0);
  assert.equal(check('referenced', pkg({ 'x/change.md': change('00000000-0000-4000-8000-0000000000d1', 'REL1') })).code, 1, 'the narrative id is not a reference');
  assert.equal(check('referenced', pkg()).code, 1);
});

test('outstanding: done when the Cases that verify the Change succeed in the supplied report; no evidence is UNKNOWN', () => {
  const D = '00000000-0000-4000-8000-0000000000d1';
  const withCase = { 'c/change.md': change(D, G), 'c/acceptance.test.ts': `/*---\nid: TC1\nguid: ${C1}\nverifies: [${D}]\n---*/\n` };
  const root = pkg(withCase);
  const out = (cases: Record<string, string>, complete = true) => check('outstanding', root, ['--report', file(root, 'r.json', report(cases, complete))]).code;
  assert.equal(out({ [C1]: 'GREEN' }), 0);
  assert.equal(out({ [C1]: 'RED' }), 1);
  assert.equal(out({}), 2, 'a Case with no result is missing evidence');
  const ran = (execution: string) => check('outstanding', root, ['--report', file(root, `e-${execution}.json`, report({ [C1]: 'GREEN' }, true, execution))]).code;
  assert.equal(ran('failed'), 2, 'a Case whose execution failed proves nothing');
  assert.equal(ran('not-run'), 2, 'a Case that did not run proves nothing');
  assert.equal(check('outstanding', pkg({ 'c/change.md': change(D, G) }), ['--report', file(root, 'r2.json', report({}))]).code, 2, 'a Change no Case verifies has no completion evidence');
  assert.equal(check('outstanding', pkg()).code, 2, 'no report is UNKNOWN');
  assert.equal(check('outstanding', pkg(), ['--report', file(root, 'r3.json', report({}))]).code, 0, 'no referencing Change is vacuously nothing outstanding');
});

test('the checks are independent: each runs alone and reaches no other capability', () => {
  const root = pkg();
  assert.equal(check('referenced', root).code, check('referenced', root).code);
  assert.equal(spawnSync('node', [cli, 'check', 'publish', '--root', root, '--release', G], { encoding: 'utf8' }).status, 3);
});
