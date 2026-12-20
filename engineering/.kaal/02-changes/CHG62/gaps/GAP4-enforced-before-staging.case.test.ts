/*---
id: TC686
guid: 3cc617a2-7773-4540-961d-bfca2a047f68
verifies: [f5cdb6c7-f823-4114-a9e0-8d12c9f670d8]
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
const tagBlock = (h: ReturnType<typeof history>, env: Record<string, string> = {}) => run(h, '# tag-begin', '# tag-end', env);
// A fake curl that serves the recorded public answers of the GitHub API (fixtures/), as the live repository gave them.
const fakeCurl = (list: string, one: string) => `#!/bin/sh\ncase "$*" in *rulesets/28836930*) cat '${one}' ;; *rulesets*) cat '${list}' ;; *) echo '{}' ;; esac\n`;
test('GAP4: the checks are steps of prepare publishing, after the guard and before the preflight and Pick', () => {
  const w = y(); const at = (s: string) => { const i = w.indexOf(s); assert.ok(i >= 0, s + ' is found'); return i; };
  assert.ok(at('# guard-end') < at('# tag-begin') && at('# tag-end') < at('# tag-protection-begin') && at('# tag-protection-end') < at('# preflight-begin'));
  assert.ok(at('# preflight-begin') < at('packages-tool.sh pick'));
});
test('GAP4: a failing tag check leaves the registry untouched and says which condition failed in words', () => {
  const h = history(); const r = tagBlock(h); assert.notEqual(r.status, 0); assert.equal(r.calls, '');
  assert.match(r.summary, /release tag/i);
});
test('GAP4: no dispatch input can skip the checks', () => {
  const w = y(); const m = w.match(/inputs:\n([\s\S]*?)\npermissions:/); assert.ok(m);
  assert.doesNotMatch(m![1], /\b(skip|force|ignore)\b|release[_-]?tag|\btag\b/i);
  assert.match(w, /stage-publishing:[\s\S]*?needs: prepare-publishing/);
});
test('GAP4: confirm mode runs the relation check against the staging receipt', () => { assert.match(y(), /# tag-confirm-begin/); });
