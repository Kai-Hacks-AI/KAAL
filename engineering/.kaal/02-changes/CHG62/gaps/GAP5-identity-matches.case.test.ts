/*---
id: TC687
guid: bd835f9e-e962-42a1-abd6-365b95c91059
verifies: [30f6777b-eed0-407b-840a-cc01e3ad5256]
---*/
// Change Test Case of CHG62: it dies with the Change. The real marked blocks of the workflow source run on a synthetic Git history, with a fake curl that serves the recorded public answers of the GitHub API.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wfFile = new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url);
const fixtures = new URL('../fixtures/', import.meta.url).pathname;
const y = () => readFileSync(wfFile, 'utf8');
// A marked block of the workflow source, cut out and run on a synthetic Git history: the real block, a fake environment.
const cut = (begin: string, end: string) => {
  const w = y(); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const git = (dir: string, ...a: string[]) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
// main: M (the source commit with the package), D (a later commit that adds the authorization, as in HOSTS rc.1).
const history = (over: { name?: string; version?: string; authName?: string; authVersion?: string; mutateAfter?: (d: string) => void } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg62-')); git(dir, 'init', '-q', '-b', 'main');
  const name = over.name ?? '@kaihacksai/kaal-x', version = over.version ?? '0.0.1-rc.0';
  mkdirSync(join(dir, 'packages/kaal-x'), { recursive: true });
  writeFileSync(join(dir, 'packages/kaal-x/package.json'), JSON.stringify({ name, version })); writeFileSync(join(dir, 'packages/kaal-x/a.md'), 'content\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'source'); const M = git(dir, 'rev-parse', 'HEAD');
  const rel = 'packages/kaal-x/02-releases/0/0/1/rc.0'; mkdirSync(join(dir, rel), { recursive: true });
  writeFileSync(join(dir, rel, 'authorization.json'), JSON.stringify({ sourceRevision: M, name: over.authName ?? name, version: over.authVersion ?? version, distTag: 'next', registry: 'https://registry.npmjs.org/' }));
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'authorization'); const D = git(dir, 'rev-parse', 'HEAD');
  mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: 'refs/tags/@kaihacksai/kaal-*@*' } }));
  over.mutateAfter?.(dir);
  return { dir, M, D, auth: rel + '/authorization.json', tag: `${name}@${version}` };
};
const run = (h: { dir: string; M: string; D: string; auth: string }, begin: string, end: string, env: Record<string, string> = {}, extraBin: Record<string, string> = {}) => {
  mkdirSync(join(h.dir, 'bin'), { recursive: true });
  writeFileSync(join(h.dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(h.dir, 'bin/npm'), 0o755);
  for (const [n, body] of Object.entries(extraBin)) { writeFileSync(join(h.dir, 'bin', n), body); chmodSync(join(h.dir, 'bin', n), 0o755); }
  const r = spawnSync('bash', ['-e', '-c', cut(begin, end)], { cwd: h.dir, encoding: 'utf8', env: { PATH: `${join(h.dir, 'bin')}:${process.env.PATH}`, NPM_LOG: join(h.dir, 'npm.log'), GITHUB_REF: 'refs/heads/main', GITHUB_SHA: h.D, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_STEP_SUMMARY: join(h.dir, 'summary.md'), MODE: 'stage', PACKAGE: 'packages/kaal-x', AUTHORIZATION: h.auth, HOME: h.dir, ...env } });
  let calls = ''; try { calls = readFileSync(join(h.dir, 'npm.log'), 'utf8'); } catch { /* never called */ }
  let summary = ''; try { summary = readFileSync(join(h.dir, 'summary.md'), 'utf8'); } catch { /* none */ }
  return { status: r.status, out: r.stderr + r.stdout, calls, summary };
};

// Amendment 3 (GAP8): the tag block asks PACKAGES. The tool path is a thin wrapper around PACKAGES' own verifyTag, read from this repository's
// source, that answers as `kaal-packages verify package tag` does (a SHARES result, exit 0 PASS, 1 FAIL, 2 UNKNOWN). The repository of record is
// a bare repository the Case builds from the history; git's insteadOf points the block's https address at it, so the block runs unchanged.
const verifyTagSource = new URL('../../../../../packages/kaal-packages/13-source/skills/kaal-packages/scripts/verify-tag.ts', import.meta.url).pathname;
const tagTool = (h: { dir: string }, local: (dir: string) => void = () => {}) => {
  const aside = mkdtempSync(join(tmpdir(), 'chg62t-'));
  const record = join(aside, 'record.git');
  const cloned = spawnSync('git', ['clone', '-q', '--bare', h.dir, record], { encoding: 'utf8' }); assert.equal(cloned.status, 0, cloned.stderr);
  local(h.dir);
  writeFileSync(join(aside, 'verify.mjs'), [
    "const { verifyTag } = await import(process.env.VERIFY_TAG_SOURCE);",
    "let r; try { r = verifyTag(process.argv.slice(2)); } catch (e) { r = { outcome: 'ERROR', detail: { report: String(e && e.message) } }; }",
    "process.stdout.write(JSON.stringify({ schema: 'kaal-shares/result@1', outcome: r.outcome, diagnostics: [], detail: r.detail }) + '\\n');",
    "process.exitCode = ({ PASS: 0, FAIL: 1, UNKNOWN: 2 })[r.outcome] ?? 3;",
  ].join("\n"));
  writeFileSync(join(aside, 'packages-tool.sh'), `#!/bin/sh\n[ "$1 $2 $3" = "verify package tag" ] || { echo "unexpected tool call: $*" >&2; exit 3; }\nshift 3\nexec node --experimental-strip-types --no-warnings '${join(aside, 'verify.mjs')}' "$@"\n`);
  return { PACKAGES_TOOL_SH: join(aside, 'packages-tool.sh'), VERIFY_TAG_SOURCE: verifyTagSource, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `url.${record}.insteadOf`, GIT_CONFIG_VALUE_0: 'https://github.com/Kai-Hacks-AI/KAAL.git' };
};
const tagBlock = (h: ReturnType<typeof history>, env: Record<string, string> = {}) => run(h, '# tag-begin', '# tag-end', { ...tagTool(h), ...env });
// A fake curl that serves the recorded public answers of the GitHub API (fixtures/), as the live repository gave them.
const fakeCurl = (list: string, one: string) => `#!/bin/sh\ncase "$*" in *rulesets/28836930*) cat '${one}' ;; *rulesets*) cat '${list}' ;; *) echo '{}' ;; esac\n`;
test('GAP5: matching identity passes', () => { const h = history(); git(h.dir, 'tag', h.tag, h.M); assert.equal(tagBlock(h).status, 0); });
test('GAP5: an authorization naming another package is a FAIL naming both names', () => {
  const h = history({ authName: '@kaihacksai/kaal-y' }); git(h.dir, 'tag', h.tag, h.M);
  const r = tagBlock(h); assert.notEqual(r.status, 0); const t = r.out + r.summary; assert.ok(t.includes('@kaihacksai/kaal-y') && t.includes('@kaihacksai/kaal-x'), t);
});
test('GAP5: an authorization naming another version is a FAIL naming both versions', () => {
  const h = history({ authVersion: '0.0.1-rc.1' }); git(h.dir, 'tag', h.tag, h.M);
  const r = tagBlock(h); assert.notEqual(r.status, 0); const t = r.out + r.summary; assert.ok(t.includes('0.0.1-rc.1') && t.includes('0.0.1-rc.0'), t);
});
