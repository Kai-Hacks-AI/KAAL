/*---
id: TC684
guid: 4117de19-0f86-4341-b4f2-34b79347c8fe
verifies: [a693c4ff-9efe-4dcb-8ecd-f7d5cb3ec7fd]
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
// Amendment 3 (GAP9): P is HOSTS' observation, recorded here in the shape observeProvenance returns, and compared with the recorded D. The relation
// of M to D is the guard's verdict in the staging run, so the two Cases on it run the guard block: no successful staging run, and so no Confirm, has them.
const slsa = (commit: string | null) => ({ predicateType: 'https://slsa.dev/provenance/v1', subjects: [], bound: true, publisher: null, source: { uri: null, commit, invocation: null }, authentic: true, unverified: false });
const publish = { predicateType: 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1', subjects: [], bound: true, publisher: null, source: null, authentic: true, unverified: false };
const confirm = (h: ReturnType<typeof history>, P: string | undefined, D: string) => {
  const obs = join(h.dir, 'provenance.json');
  if (P !== undefined) writeFileSync(obs, JSON.stringify({ outcome: 'PASS', diagnostics: [], detail: { provenance: { url: 'https://registry.npmjs.org/-/npm/v1/attestations/x', attestations: [publish, slsa(P)] } } }));
  const r = run(h, '# tag-confirm-begin', '# tag-confirm-end', { MODE: 'confirm', DISPATCHED_REVISION: D, PROVENANCE_OBSERVATION: obs, AUTHORIZED_SOURCE: h.M, GITHUB_OUTPUT: join(h.dir, 'output.txt') });
  // Amendment 4 (GAP10): the block reports its verdict as a step output and exits 0; the step that always runs decides.
  let out = ''; try { out = readFileSync(join(h.dir, 'output.txt'), 'utf8'); } catch { /* none */ }
  return { ...r, verdict: (out.match(/^verdict=(.*)$/m) ?? [])[1] };
};
const guard = (h: ReturnType<typeof history>, D: string) => run(h, '# guard-begin', '# guard-end', { GITHUB_SHA: D, HEAD_REV: D });
test('GAP2: a provenance commit equal to the recorded dispatch commit passes, though it differs from the tag commit', () => {
  const h = history(); assert.notEqual(h.M, h.D);
  const r = confirm(h, h.D, h.D); assert.equal(r.status, 0, r.out); assert.equal(r.verdict, 'PASS', r.out);
});
test('GAP2: a provenance commit that differs from the recorded dispatch commit is a FAIL naming M, D and P', () => {
  const h = history();
  writeFileSync(join(h.dir, 'other.md'), 'x'); git(h.dir, 'add', '-A'); git(h.dir, 'commit', '-q', '-m', 'later'); const P = git(h.dir, 'rev-parse', 'HEAD');
  const r = confirm(h, P, h.D); assert.equal(r.status, 0, r.out); assert.equal(r.verdict, 'FAIL', r.out); const t = r.out + r.summary; assert.ok(t.includes(h.M) && t.includes(h.D) && t.includes(P), t);
});
test('GAP2: a dispatch commit that does not descend from the tag commit is refused by the guard, so no staging run and no Confirm has it', () => {
  const h = history();
  git(h.dir, 'checkout', '-q', '--orphan', 'other'); writeFileSync(join(h.dir, 'z.md'), 'z'); git(h.dir, 'add', '-A'); git(h.dir, 'commit', '-q', '-m', 'z'); const D = git(h.dir, 'rev-parse', 'HEAD');
  const r = guard(h, D); assert.notEqual(r.status, 0); assert.match(r.out + r.summary, /does not descend/);
});
test('GAP2: a package that changed between the tag commit and the dispatch commit is refused by the guard', () => {
  const h = history();
  writeFileSync(join(h.dir, 'packages/kaal-x/a.md'), 'changed\n'); git(h.dir, 'add', '-A'); git(h.dir, 'commit', '-q', '-m', 'change'); const D = git(h.dir, 'rev-parse', 'HEAD');
  const r = guard(h, D); assert.notEqual(r.status, 0); assert.match(r.out + r.summary, /changed after the source revision/);
});
test('GAP2: an unreadable provenance commit is UNKNOWN, never a pass', () => {
  const h = history();
  const r = confirm(h, undefined, h.D); assert.equal(r.status, 0, r.out); assert.equal(r.verdict, 'UNKNOWN', r.out); assert.match(r.out + r.summary, /UNKNOWN/);
});
