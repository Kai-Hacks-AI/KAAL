/*---
id: TC773
guid: 887d3ebe-bc29-44b3-b859-3d359f242e6a
verifies: [06d180b8-13c9-4f42-ab5a-f8e752bbbf36]
---*/
// Change Test Case of CHG62 (amendment 3): it dies with the Change. The real `# tag-begin` block of the workflow source runs on a synthetic Git history.
// PACKAGES' `verify package tag` is reached through the tool path the block names (PACKAGES_TOOL_SH). Here that path is a stand-in that answers
// each of PACKAGES' documented results (a SHARES result on stdout; exit 0 PASS, 1 FAIL, 2 UNKNOWN) and records how it was asked. PACKAGES' own Case
// (T23, TC92) proves the check itself; this Case proves that the workflow asks it, reads it, and lets only PASS through.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wfFile = new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url);
const y = () => readFileSync(wfFile, 'utf8');
const cut = (begin: string, end: string) => {
  const w = y(); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const git = (dir: string, ...a: string[]) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
const history = (over: { name?: string; authName?: string } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg62-a3-')); git(dir, 'init', '-q', '-b', 'main');
  const name = over.name ?? '@kaihacksai/kaal-x', version = '0.0.1-rc.0';
  mkdirSync(join(dir, 'packages/kaal-x'), { recursive: true });
  writeFileSync(join(dir, 'packages/kaal-x/package.json'), JSON.stringify({ name, version }));
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'source'); const M = git(dir, 'rev-parse', 'HEAD');
  const rel = 'packages/kaal-x/02-releases/0/0/1/rc.0'; mkdirSync(join(dir, rel), { recursive: true });
  writeFileSync(join(dir, rel, 'authorization.json'), JSON.stringify({ sourceRevision: M, name: over.authName ?? name, version, distTag: 'next', registry: 'https://registry.npmjs.org/' }));
  mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: 'refs/tags/@kaihacksai/kaal-*@*' } }));
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'authorization'); const D = git(dir, 'rev-parse', 'HEAD');
  return { dir, M, D, auth: rel + '/authorization.json', tag: `${name}@${version}` };
};
// A stand-in for packages-tool.sh: it records its arguments and answers with the given stdout and exit status.
const tool = (dir: string, stdout: string, exit: number) => {
  const p = join(dir, 'packages-tool-stand-in.sh');
  writeFileSync(join(dir, 'answer.out'), stdout);
  writeFileSync(p, `#!/bin/sh\nprintf '%s\\n' "$@" > '${join(dir, 'asked.txt')}'\ncat '${join(dir, 'answer.out')}'\nexit ${exit}\n`); chmodSync(p, 0o755);
  return p;
};
const result = (outcome: string, report: string) => JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-packages', execution: 'COMPLETED', outcome, detail: { report } });
const tagBlock = (h: ReturnType<typeof history>, toolPath: string) => {
  mkdirSync(join(h.dir, 'bin'), { recursive: true });
  writeFileSync(join(h.dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(h.dir, 'bin/npm'), 0o755);
  const r = spawnSync('bash', ['-e', '-c', cut('# tag-begin', '# tag-end')], { cwd: h.dir, encoding: 'utf8', env: { PATH: `${join(h.dir, 'bin')}:${process.env.PATH}`, NPM_LOG: join(h.dir, 'npm.log'), GITHUB_REF: 'refs/heads/main', GITHUB_SHA: h.D, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_STEP_SUMMARY: join(h.dir, 'summary.md'), MODE: 'stage', PACKAGE: 'packages/kaal-x', AUTHORIZATION: h.auth, HOME: h.dir, PACKAGES_TOOL_SH: toolPath } });
  const read = (f: string) => { try { return readFileSync(join(h.dir, f), 'utf8'); } catch { return ''; } };
  return { status: r.status, out: r.stderr + r.stdout, summary: read('summary.md'), asked: read('asked.txt').split('\n').filter(Boolean), npm: read('npm.log') };
};

test('GAP8: PACKAGES is asked for the tag, the source revision M and the repository of record, and PASS continues', () => {
  const h = history(); const r = tagBlock(h, tool(h.dir, result('PASS', `confirmed ${'x'}`), 0));
  assert.equal(r.status, 0, r.out);
  assert.deepEqual(r.asked.slice(0, 3), ['verify', 'package', 'tag']);
  assert.ok(r.asked.includes(h.tag), r.asked.join(' '));
  assert.equal(r.asked[r.asked.indexOf('--commit') + 1], h.M);
  assert.equal(r.asked[r.asked.indexOf('--remote') + 1], 'https://github.com/Kai-Hacks-AI/KAAL.git');
  assert.equal(r.npm, '');
});
test("GAP8: PACKAGES' FAIL stops staging and its report reaches the summary", () => {
  const h = history(); const r = tagBlock(h, tool(h.dir, result('FAIL', `unconfirmed\ncommit: the tag resolves to ${h.D}, expected ${h.M}`), 1));
  assert.notEqual(r.status, 0); assert.match(r.summary, /FAIL/); assert.ok(r.summary.includes(h.D) && r.summary.includes(h.M), r.summary); assert.equal(r.npm, '');
});
test("GAP8: PACKAGES' UNKNOWN stops staging and stays UNKNOWN", () => {
  const h = history(); const r = tagBlock(h, tool(h.dir, result('UNKNOWN', 'UNKNOWN: the repository of record cannot be read'), 2));
  assert.notEqual(r.status, 0); assert.match(r.summary, /UNKNOWN/); assert.doesNotMatch(r.summary, /PASS/); assert.equal(r.npm, '');
});
for (const [why, out, exit] of [
  ['an exit 0 whose result is not PASS', result('FAIL', 'unconfirmed'), 0],
  ['an exit 1 whose result says PASS', result('PASS', 'confirmed'), 1],
  ['an exit the contract does not have', result('PASS', 'confirmed'), 3],
  ['an output that is not a result', 'not json', 0],
] as const) {
  test(`GAP8: ${why} stops staging as ERROR, never PASS`, () => {
    const h = history(); const r = tagBlock(h, tool(h.dir, out, exit));
    assert.notEqual(r.status, 0, r.out); assert.match(r.summary, /ERROR/); assert.equal(r.npm, '');
  });
}
test('GAP8: an authorization naming another package stops before PACKAGES is asked (GAP5 first)', () => {
  const h = history({ authName: '@kaihacksai/kaal-y' }); const r = tagBlock(h, tool(h.dir, result('PASS', 'confirmed'), 0));
  assert.notEqual(r.status, 0); assert.deepEqual(r.asked, []);
});
test('GAP8: the block resolves no tag of its own; the correspondence is only asked of PACKAGES', () => {
  const block = cut('# tag-begin', '# tag-end');
  assert.match(block, /verify package tag/);
  assert.doesNotMatch(block, /\bgit\b[^\n]*(rev-parse|ls-remote|show-ref|for-each-ref|describe|tag\b)/);
  assert.doesNotMatch(block, /refs\/tags\/[^\n]*\^\{/);
});
test('GAP8: the PACKAGES install step comes before the tag step, which needs the tool', () => {
  const w = y(); const install = w.indexOf('npm ci --ignore-scripts --prefix packages/kaal-packages'), tag = w.indexOf('# tag-begin');
  assert.ok(install > 0 && install < tag, 'the install step precedes the tag step');
});
