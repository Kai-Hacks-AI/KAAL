/*---
id: TC600
guid: df4c6844-b779-40fa-b7ad-86841e43b250
verifies: [1b23296b-80aa-4061-92ad-a29f19f0b357]
---*/
// Change Case of CHG29: it dies with the Change. It reads the workflow sources and runs the script on synthetic layouts.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const script = new URL('../scripts/packages-tool.sh', dir).pathname;

test('GAP1: the script exists, and no workflow names a PACKAGES file or packs PACKAGES itself', () => {
  assert.ok(existsSync(script), 'packages-tool.sh exists beside standard.md');
  for (const f of ['kaal-hosts.yml', 'kaal-guides.yml', 'kaal-publishing.yml']) {
    const path = new URL(f, dir);
    if (!existsSync(path)) continue; // kaal-publishing.yml is on its own collector until the DO of CHG28 lands
    const w = readFileSync(path, 'utf8');
    assert.doesNotMatch(w, /kaal-packages\.mjs|skills\/kaal-packages\/scripts/, f + ': no PACKAGES file is named');
    assert.doesNotMatch(w, /npm pack [^\n]*packages\/kaal-packages/, f + ': PACKAGES is not packed by the workflow');
    assert.match(w, /packages-tool\.sh/, f + ': the rows call the script');
  }
});

const layout = (files: string[]) => {
  const root = mkdtempSync(join(tmpdir(), 'chg29-'));
  for (const f of files) { mkdirSync(join(root, f.split('/').slice(0, -1).join('/')), { recursive: true }); writeFileSync(join(root, f), '// tool\n'); }
  return root;
};
const where = (root: string) => spawnSync('bash', [script, 'which'], { cwd: root, encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root } });

test('GAP1: the script uses the TypeScript source when the checkout has it, the .mjs scripts when it has those, and is UNKNOWN with neither', () => {
  const ts = where(layout(['packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts']));
  assert.equal(ts.status, 0, ts.stderr);
  assert.match(ts.stdout, /13-source\/skills\/kaal-packages\/scripts\/kaal-packages\.ts/, 'the TypeScript source is the tool');
  const mjs = where(layout(['packages/kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs']));
  assert.equal(mjs.status, 0, mjs.stderr);
  assert.match(mjs.stdout, /skills\/kaal-packages\/scripts\/kaal-packages\.mjs/, 'the .mjs script is the tool');
  const both = where(layout(['packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts', 'packages/kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs']));
  assert.match(both.stdout, /13-source/, 'when both exist the TypeScript source wins');
  const none = where(layout(['README.md']));
  assert.equal(none.status, 2, 'neither layout is UNKNOWN, exit 2');
});

// A fake tool that echoes its arguments as a result document and exits with the status named by --exit.
const fakeTool = `#!/usr/bin/env node
const a = process.argv.slice(2); const i = a.indexOf('--exit');
console.log(JSON.stringify({ args: a }));
process.exit(i >= 0 ? Number(a[i + 1]) : 0);
`;
// In the TypeScript layout `pick` also answers with the dist folder it made, as the Pick result of PACKAGES does.
const fakeToolTs = fakeTool.replace("console.log(JSON.stringify({ args: a }));", "const dist = process.env.FAKE_DIST ?? ''; console.log(JSON.stringify({ args: a, ...(a[0] === 'pick' && dist ? { dist } : {}) }));");
const withTool = (toolPath: string) => {
  const root = mkdtempSync(join(tmpdir(), 'chg29-run-'));
  const put = (f: string, text: string) => { mkdirSync(join(root, f.split('/').slice(0, -1).join('/')), { recursive: true }); writeFileSync(join(root, f), text); };
  put('packages/kaal-packages/package.json', JSON.stringify({ name: '@x/kaal-packages', version: '0.0.0', files: ['skills/', '13-source/'] }));
  put('packages/kaal-packages/' + toolPath, toolPath.endsWith('.ts') ? fakeToolTs : fakeTool);
  put('packages/kaal-packages/OTHER.txt', 'package root file\n');
  put('pick-out/dist/package.json', JSON.stringify({ name: '@x/kaal-packages', version: '0.0.0' }));
  put('pick-out/dist/PICK-OUTPUT.txt', 'dist marker\n');
  // The Pick output of PACKAGES holds the built command, which Pack runs in the TypeScript layout (GAP2); here it answers as the fake tool does.
  put('pick-out/dist/skills/kaal-packages/scripts/kaal-packages.js', fakeTool);
  chmodSync(join(root, 'pick-out/dist/skills/kaal-packages/scripts/kaal-packages.js'), 0o755);
  chmodSync(join(root, 'packages/kaal-packages/' + toolPath), 0o755);
  return root;
};
const run = (root: string, ...args: string[]) => spawnSync('bash', [script, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: root, RUNNER_TEMP: root, FAKE_DIST: join(root, 'pick-out/dist') } });

for (const [name, tool] of [['TypeScript layout', '13-source/skills/kaal-packages/scripts/kaal-packages.ts'], ['.mjs layout', 'skills/kaal-packages/scripts/kaal-packages.mjs']] as const) {
  test('GAP1: in the ' + name + ' the verbs pass the result and the exit status through, and Pack receives the valid tool tarball of the run', () => {
    const root = withTool(tool);
    for (const code of [0, 1, 2, 3]) {
      const r = run(root, 'pick', 'packages/kaal-shares', '--exit', String(code));
      assert.equal(r.status, code, 'pick exits ' + code + ' as the tool does');
      assert.deepEqual(JSON.parse(r.stdout).args.slice(0, 2), ['pick', 'packages/kaal-shares'], 'and passes the verb and its arguments');
    }
    const made = run(root, 'tool-tarball');
    assert.equal(made.status, 0, made.stderr);
    const [file, digest] = made.stdout.trim().split(/\s+/);
    assert.ok(existsSync(file), 'the tool tarball exists');
    assert.equal(spawnSync('tar', ['-tzf', file]).status, 0, 'and lists as a valid tarball');
    assert.equal(digest, 'sha512-' + createHash('sha512').update(readFileSync(file)).digest('base64'), 'its digest is the digest of the file');
    const pack = run(root, 'pack', 'handoff.json');
    assert.equal(pack.status, 0, pack.stderr);
    const args: string[] = JSON.parse(pack.stdout).args;
    assert.equal(args[0], 'pack');
    assert.equal(args[args.indexOf('--tool-tarball') + 1], file, 'Pack receives the tool tarball of this run');
  });
}

test('GAP1: in the TypeScript layout the tool tarball is the npm pack of the Pick output, not of the package folder', () => {
  const root = withTool('13-source/skills/kaal-packages/scripts/kaal-packages.ts');
  const made = run(root, 'tool-tarball');
  assert.equal(made.status, 0, made.stderr);
  const [file] = made.stdout.trim().split(/\s+/);
  const listing = spawnSync('tar', ['-tzf', file], { encoding: 'utf8' }).stdout;
  assert.match(listing, /PICK-OUTPUT\.txt/, 'the Pick output (dist) is what was packed');
  assert.doesNotMatch(listing, /OTHER\.txt|13-source/, 'the package folder and its source are not what was packed');
  const pack = run(root, 'pack', 'handoff.json');
  const args: string[] = JSON.parse(pack.stdout).args;
  assert.equal(args[args.indexOf('--tool-tarball') + 1], file, 'Pack receives that same tarball');
});

test('GAP1: in the .mjs layout the tool tarball is the npm pack of the package folder', () => {
  const root = withTool('skills/kaal-packages/scripts/kaal-packages.mjs');
  const made = run(root, 'tool-tarball');
  assert.equal(made.status, 0, made.stderr);
  const listing = spawnSync('tar', ['-tzf', made.stdout.trim().split(/\s+/)[0]], { encoding: 'utf8' }).stdout;
  assert.match(listing, /kaal-packages\.mjs/, 'the package folder as the checkout holds it');
});

