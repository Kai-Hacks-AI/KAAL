/*---
id: TC685
guid: 83231176-6411-4284-81fd-c496d4074ed8
verifies: [f42a5b4a-dbec-424d-88a5-3c50df615b19]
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
const protection = (h: ReturnType<typeof history>, one: string, list = join(fixtures, 'rulesets-list.json'), curl?: string) =>
  run(h, '# tag-protection-begin', '# tag-protection-end', { TAG: h.tag }, { curl: curl ?? fakeCurl(list, one) });
const live = join(fixtures, 'ruleset-50-publishing.json');
const variant = (change: (r: any) => void) => { const r = JSON.parse(readFileSync(live, 'utf8')); change(r); const f = join(mkdtempSync(join(tmpdir(), 'chg62r-')), 'r.json'); writeFileSync(f, JSON.stringify(r)); return f; };
test('GAP3: the recorded live ruleset protects the tag', () => { const h = history(); assert.equal(protection(h, live).status, 0); });
for (const [why, change] of [
  ['a disabled ruleset', (r: any) => { r.enforcement = 'disabled'; }],
  ['an evaluating ruleset', (r: any) => { r.enforcement = 'evaluate'; }],
  ['no deletion rule', (r: any) => { r.rules = r.rules.filter((x: any) => x.type !== 'deletion'); }],
  ['no update rule', (r: any) => { r.rules = r.rules.filter((x: any) => x.type !== 'update'); }],
  ['no non_fast_forward rule', (r: any) => { r.rules = r.rules.filter((x: any) => x.type !== 'non_fast_forward'); }],
  ['a bypass actor', (r: any) => { r.bypass_actors = [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }]; }],
  ['a pattern that does not cover the tag', (r: any) => { r.conditions.ref_name.include = ['refs/tags/@kaihacksai/kaal-hosts@*']; }],
  ['an excluded tag', (r: any) => { r.conditions.ref_name.exclude = ['refs/tags/@kaihacksai/kaal-*@0.0.1-rc.0']; }],
  ['a branch target', (r: any) => { r.target = 'branch'; }],
] as const) {
  test('GAP3: ' + why + ' is a FAIL that blocks staging', () => {
    const h = history(); const r = protection(h, variant(change)); assert.notEqual(r.status, 0); assert.match(r.out + r.summary, /FAIL/);
  });
}
test('GAP3: an unreachable API is UNKNOWN and blocks staging', () => {
  const h = history(); const r = protection(h, live, undefined, '#!/bin/sh\nexit 22\n'); assert.notEqual(r.status, 0); assert.match(r.out + r.summary, /UNKNOWN/);
});
test('GAP3: an unreadable answer is UNKNOWN and blocks staging', () => {
  const h = history(); const r = protection(h, live, undefined, '#!/bin/sh\necho "not json"\n'); assert.notEqual(r.status, 0); assert.match(r.out + r.summary, /UNKNOWN/);
});
