/*---
id: TC693
guid: 9745e974-2473-40d9-acb9-f094ea9690f3
verifies: [9a63c9e4-b9de-4af3-bc1c-6e25b20d4c2a]
---*/
// Change Test Case of CHG62 (amendment 2): it dies with the Change. The Confirm job is read from the workflow source and its verdict block runs in a fake environment.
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

const confirmJob = () => { const a = y().indexOf('\n  confirm-publishing:\n'); assert.ok(a >= 0, 'the confirm job exists'); return y().slice(a); };
// Amendment 4 (GAP10): the relation step no longer continues on error; it reports its verdict, which the step that always runs reads with its outcome.
test('GAP7: the relation step has an id, and a later step that always runs reads its outcome and its verdict', () => {
  const j = confirmJob(); const rel = j.indexOf('id: relation'); const verdict = j.indexOf('# relation-verdict-begin');
  assert.ok(rel > 0 && verdict > rel, 'the relation step has the id relation and the verdict follows it');
  const decider = j.slice(j.lastIndexOf('      - name:', verdict), verdict);
  assert.match(decider, /if: always\(\)/); assert.match(decider, /steps\.relation\.outcome/); assert.match(decider, /steps\.relation\.outputs\.verdict/);
});
// Amendment 3: the step also reads the relation step's verdict output (GAP9); a successful step passes only with the verdict PASS.
const verdict = (outcome: string, relationVerdict?: string) => { const d = mkdtempSync(join(tmpdir(), 'chg62v-')); const r = spawnSync('bash', ['-e', '-c', cut('# relation-verdict-begin', '# relation-verdict-end')], { cwd: d, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', RELATION_OUTCOME: outcome, ...(relationVerdict === undefined ? {} : { RELATION_VERDICT: relationVerdict }), GITHUB_STEP_SUMMARY: join(d, 's.md') } }); return { status: r.status, out: r.stderr + r.stdout }; };
test('GAP7: a successful relation with the verdict PASS passes the verdict', () => { assert.equal(verdict('success', 'PASS').status, 0); });
for (const o of ['failure', 'cancelled', 'skipped', '']) {
  test(`GAP7: a relation outcome of "${o}" fails the overall verdict and is never PASS`, () => { const r = verdict(o); assert.notEqual(r.status, 0); assert.doesNotMatch(r.out, /PASS/); assert.match(r.out, /relation/i); });
}
