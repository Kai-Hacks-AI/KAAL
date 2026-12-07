/*---
id: TC19
guid: ae423362-1d53-4c01-b15d-3965cf8d641e
verifies: [31a17e02-fcd4-49ba-8613-ef16f465f79c]
---*/
// Change Case of CHG7: it dies with the Change. It runs the public command on a throwaway repository and reads exit code and files only.
// The command: node hotfix-fixless.mjs <repo> <base-sha>. It restores, in the working tree of <repo> (the head), every element outside engineering/.kaal/15-defects/ to its version at <base-sha> (deleting what the base lacks), so only the Defect record remains. It also prints {cases: [{guid, path, sha256}]} for the verifying Cases (those in the Defect folder with `verifies: [<Defect guid>]`), taken before and after the restore, and exits non-zero unless every one is present and byte-identical in both.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/hotfix-fixless.mjs', import.meta.url);

test('GAP5: the fix-less state keeps the Defect record and restores everything else to the base', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-fixless-'));
  const g = (...a: string[]) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  try {
    g('init', '-q', '-b', 'main');
    writeFileSync(join(d, 'lock.json'), 'old'); writeFileSync(join(d, 'keep.txt'), 'same');
    g('add', '.'); g('commit', '-qm', 'base');
    const base = g('rev-parse', 'HEAD').trim();
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG0'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/known-red.json'), '{"defect":"BUG0","cases":[]}');
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.md'), '---\nid: BUG0\nguid: defect-guid\n---\n');
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.case.test.ts'), '/*---\nid: TC0\nguid: case-guid\nverifies: [defect-guid]\n---*/\n');
    writeFileSync(join(d, 'lock.json'), 'fixed'); writeFileSync(join(d, 'extra.txt'), 'new');
    g('add', '.'); g('commit', '-qm', 'record and fix');
    const r = spawnSync(process.execPath, [cmd.pathname, d, base], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(join(d, 'lock.json'), 'utf8'), 'old', 'the fix is undone');
    assert.equal(existsSync(join(d, 'extra.txt')), false, 'an element the base lacks is removed');
    assert.equal(readFileSync(join(d, 'keep.txt'), 'utf8'), 'same');
    assert.equal(existsSync(join(d, 'engineering/.kaal/15-defects/BUG0/known-red.json')), true, 'the Defect record stays');
    const out = JSON.parse(r.stdout);
    assert.equal(out.cases.length, 1, 'the verifying Case is found by verifies, not by the list (which is empty)');
    assert.equal(out.cases[0].guid, 'case-guid');
    assert.match(out.cases[0].sha256, /^[0-9a-f]{64}$/);
    assert.match(out.cases[0].path, /BUG0-x\.case\.test\.ts$/);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('GAP5: a verifying Case that the fix itself changes (outside the Defect folder) fails the fix-less step', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-fixless-bad-'));
  const g = (...a: string[]) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  try {
    g('init', '-q', '-b', 'main');
    mkdirSync(join(d, 'cases'), { recursive: true });
    writeFileSync(join(d, 'cases/c.case.test.ts'), '/*---\nid: TC0\nguid: case-guid\nverifies: [defect-guid]\n---*/\n// old\n');
    g('add', '.'); g('commit', '-qm', 'base');
    const base = g('rev-parse', 'HEAD').trim();
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG0'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.md'), '---\nid: BUG0\nguid: defect-guid\n---\n');
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/known-red.json'), '{"defect":"BUG0","cases":[]}');
    writeFileSync(join(d, 'cases/c.case.test.ts'), '/*---\nid: TC0\nguid: case-guid\nverifies: [defect-guid]\n---*/\n// changed together with the fix\n');
    g('add', '.'); g('commit', '-qm', 'record and fix');
    const r = spawnSync(process.execPath, [cmd.pathname, d, base], { encoding: 'utf8' });
    assert.notEqual(r.status, 0, 'a Case that differs between the two observations proves nothing');
    assert.match(r.stdout, /case-guid/, 'it names the Case it could not keep identical');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('GAP5: a previously closed Defect that the pull request does not touch is not the current Defect', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-fixless-closed-'));
  const g = (...a: string[]) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  const rec = (n: number, guid: string) => `---\nid: BUG${n}\nguid: ${guid}\n---\n`;
  const kase = (guid: string, defect: string) => `/*---\nid: TC${guid}\nguid: ${guid}\nverifies: [${defect}]\n---*/\n`;
  try {
    g('init', '-q', '-b', 'main');
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG9'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG9/BUG9-old.md'), rec(9, 'old-defect'));
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG9/BUG9-old.case.test.ts'), kase('old-case', 'old-defect'));
    writeFileSync(join(d, 'lock.json'), 'old');
    g('add', '.'); g('commit', '-qm', 'base with a closed Defect');
    const base = g('rev-parse', 'HEAD').trim();
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG0'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.md'), rec(0, 'defect-guid'));
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.case.test.ts'), kase('case-guid', 'defect-guid'));
    writeFileSync(join(d, 'lock.json'), 'fixed');
    g('add', '.'); g('commit', '-qm', 'record and fix');
    const r = spawnSync(process.execPath, [cmd.pathname, d, base], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.deepEqual(out.defects, ['engineering/.kaal/15-defects/BUG0'], 'only the Defect this pull request brings is selected');
    assert.deepEqual(out.cases.map((c: { guid: string }) => c.guid), ['case-guid'], 'the closed Defect\'s Case is not observed or judged');
    const sel = spawnSync(process.execPath, [new URL('../../../ci/hotfix-select.mjs', import.meta.url).pathname, d, base], { encoding: 'utf8' });
    assert.equal(sel.status, 0, sel.stderr);
    assert.equal(sel.stdout.trim(), 'engineering/.kaal/15-defects/BUG0');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('GAP5: a verifying Case outside the Defect folder fails the fix-less step even if it is identical in both states (observed means judged)', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-fixless-escape-'));
  const g = (...a: string[]) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  try {
    g('init', '-q', '-b', 'main');
    mkdirSync(join(d, 'cases'), { recursive: true });
    writeFileSync(join(d, 'cases/c.case.test.ts'), '/*---\nid: TC0\nguid: escape-guid\nverifies: [defect-guid]\n---*/\n');
    g('add', '.'); g('commit', '-qm', 'base with a Case that already names the Defect');
    const base = g('rev-parse', 'HEAD').trim();
    mkdirSync(join(d, 'engineering/.kaal/15-defects/BUG0/sub'), { recursive: true });
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.md'), '---\nid: BUG0\nguid: defect-guid\n---\n');
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/BUG0-x.case.test.ts'), '/*---\nid: TC1\nguid: case-guid\nverifies: [defect-guid]\n---*/\n');
    writeFileSync(join(d, 'engineering/.kaal/15-defects/BUG0/sub/deep.case.test.ts'), '/*---\nid: TC2\nguid: deep-guid\nverifies: [defect-guid]\n---*/\n');
    g('add', '.'); g('commit', '-qm', 'record');
    const r = spawnSync(process.execPath, [cmd.pathname, d, base], { encoding: 'utf8' });
    assert.notEqual(r.status, 0, 'an observed Case that verify would not judge must fail the step');
    assert.match(r.stderr, /escape-guid/, 'it names the Case outside the Defect folder');
    assert.match(r.stderr, /deep-guid/, 'a Case below the Defect folder is outside it too: verify reads only the folder itself');
  } finally { rmSync(d, { recursive: true, force: true }); }
});
