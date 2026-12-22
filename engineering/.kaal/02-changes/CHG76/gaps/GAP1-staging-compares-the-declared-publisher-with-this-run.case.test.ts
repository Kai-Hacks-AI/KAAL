/*---
id: TC781
guid: cc654742-a3a8-4330-8d0f-45fd7eaadfad
verifies: [ba49fa15-554c-485f-8cef-9530d1d49be4]
---*/
// Change Test Case of CHG76: it dies with the Change. The real marked block of the workflow source runs with a faked execution context
// (the GitHub Actions variables of the run), a publishing.json and an authorization the Case writes, and a fake npm that records any call.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wfFile = new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url);
const cut = (begin: string, end: string) => {
  const w = readFileSync(wfFile, 'utf8'); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};

const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };
const CONFIG = { registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main', provider: 'github-actions', releaseTagPattern: 'refs/tags/@kaihacksai/kaal-*@*' } };
const CONTEXT = { GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_REF: 'refs/heads/main', GITHUB_WORKFLOW_REF: 'Kai-Hacks-AI/KAAL/.github/workflows/kaal-publishing.yml@refs/heads/main' };
const authorization = (trustedPublisher: unknown) => ({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.2', distTag: 'next', registry: 'https://registry.npmjs.org/', ...(trustedPublisher === undefined ? {} : { trustedPublisher }) });

type Run = { auth?: unknown; config?: unknown; context?: Record<string, string | undefined>; mode?: string };
const run = (o: Run = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg76-')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  const raw = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), raw('config' in o ? o.config : CONFIG));
  writeFileSync(join(dir, 'authorization.json'), raw('auth' in o ? o.auth : authorization(PUBLISHER)));
  const context: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...CONTEXT, ...(o.context ?? {}) })) if (v !== undefined) context[k] = v;
  const r = spawnSync('bash', ['-e', '-c', cut('# publisher-begin', '# publisher-end')], { cwd: dir, encoding: 'utf8', env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, NPM_LOG: join(dir, 'npm.log'), GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum'), MODE: o.mode ?? 'stage', AUTHORIZATION: 'authorization.json', ...context } });
  const read = (f: string) => { try { return readFileSync(join(dir, f), 'utf8'); } catch { return ''; } };
  const line = read('out').split('\n').find((l) => l.startsWith('publisher='));
  return { status: r.status, out: r.stderr + r.stdout, summary: read('sum'), calls: read('npm.log'), result: line ? JSON.parse(line.slice('publisher='.length)) : undefined };
};
const failsNaming = (r: ReturnType<typeof run>, status: number, ...words: string[]) => {
  assert.equal(r.status, status, r.out);
  const t = r.out + r.summary; for (const w of words) assert.ok(t.includes(w), `${w} is named: ${t}`);
  assert.equal(r.calls, '', 'nothing called npm');
};

test('GAP1: an authorization whose four parts equal publishing.json and this run passes, and says so part by part', () => {
  const r = run();
  assert.equal(r.status, 0, r.out);
  assert.equal(r.result?.outcome, 'PASS');
  for (const p of ['provider', 'repository', 'workflow', 'ref']) assert.ok(r.summary.includes(p), `${p} is in the summary`);
  assert.equal(r.calls, '');
});

test('GAP1: each part the authorization declares differently is FAIL, naming the part, the declared value and the expected one', () => {
  for (const [part, declared] of [['provider', 'GitHub Actions'], ['repository', 'someone/KAAL'], ['workflow', 'other.yml'], ['ref', 'refs/heads/release']] as const) {
    const r = run({ auth: authorization({ ...PUBLISHER, [part]: declared }) });
    failsNaming(r, 1, part, declared, PUBLISHER[part]);
    assert.equal(r.result?.outcome, 'FAIL', part);
  }
});

test('GAP1: an authorization that declares no publisher, or leaves a part out, is FAIL naming what is missing: staging never proceeds on an undeclared identity', () => {
  failsNaming(run({ auth: authorization(undefined) }), 1, 'trustedPublisher');
  for (const part of ['provider', 'repository', 'workflow', 'ref'] as const) {
    const { [part]: _left, ...rest } = PUBLISHER;
    failsNaming(run({ auth: authorization(rest) }), 1, part);
  }
});

test('GAP1: a part that is not exactly the text, or not text at all, is FAIL and never crashes: whitespace, a trailing newline, other case, a number, an array, an object, null', () => {
  for (const v of [' github-actions', 'github-actions\n', 'GITHUB-ACTIONS', '', 7, ['github-actions'], { name: 'github-actions' }, null, 'constructor']) {
    const r = run({ auth: authorization({ ...PUBLISHER, provider: v }) });
    failsNaming(r, 1, 'provider');
    assert.equal(r.result?.outcome, 'FAIL', JSON.stringify(v));
  }
  for (const v of [null, 'github-actions', ['x'], 3]) failsNaming(run({ auth: authorization(v) }), 1, 'trustedPublisher');
});

test('GAP1: every disagreeing part is named in one run, not only the first', () => {
  const r = run({ auth: authorization({ ...PUBLISHER, repository: 'someone/KAAL', ref: 'refs/heads/release' }) });
  failsNaming(r, 1, 'someone/KAAL', 'refs/heads/release');
});

test('GAP1: publishing.json that does not state a part is FAIL naming publishing.json and the part: the configuration of record is incomplete', () => {
  for (const part of ['provider', 'repository', 'workflow', 'ref'] as const) {
    const { [part]: _left, ...github } = CONFIG.github;
    failsNaming(run({ config: { ...CONFIG, github } }), 1, 'publishing.json', part);
  }
  failsNaming(run({ config: { ...CONFIG, github: { ...CONFIG.github, workflow: '  ' } } }), 1, 'publishing.json', 'workflow');
});

test('GAP1: a run that is not the configured publisher is FAIL naming this run, though the authorization agrees with publishing.json', () => {
  for (const [why, context, word] of [
    ['a fork', { GITHUB_REPOSITORY: 'someone/KAAL', GITHUB_WORKFLOW_REF: 'someone/KAAL/.github/workflows/kaal-publishing.yml@refs/heads/main' }, 'someone/KAAL'],
    ['another workflow file', { GITHUB_WORKFLOW_REF: 'Kai-Hacks-AI/KAAL/.github/workflows/copy.yml@refs/heads/main' }, 'copy.yml'],
    ['another ref', { GITHUB_REF: 'refs/heads/topic', GITHUB_WORKFLOW_REF: 'Kai-Hacks-AI/KAAL/.github/workflows/kaal-publishing.yml@refs/heads/topic' }, 'refs/heads/topic'],
  ] as const) {
    const r = run({ context });
    failsNaming(r, 1, 'this run', word);
    assert.equal(r.result?.outcome, 'FAIL', why);
  }
});

test('GAP1: a run whose own variables contradict each other is FAIL: the workflow ref names another repository or ref than the run', () => {
  failsNaming(run({ context: { GITHUB_WORKFLOW_REF: 'someone/KAAL/.github/workflows/kaal-publishing.yml@refs/heads/main' } }), 1, 'GITHUB_WORKFLOW_REF', 'someone/KAAL');
  failsNaming(run({ context: { GITHUB_WORKFLOW_REF: 'Kai-Hacks-AI/KAAL/.github/workflows/kaal-publishing.yml@refs/heads/other' } }), 1, 'GITHUB_WORKFLOW_REF', 'refs/heads/other');
});

test('GAP1: an execution context that cannot be read is UNKNOWN and stops staging, naming what is missing', () => {
  for (const [missing, context] of [
    ['GITHUB_ACTIONS', { GITHUB_ACTIONS: undefined }],
    ['GITHUB_ACTIONS', { GITHUB_ACTIONS: 'false' }],
    ['GITHUB_REPOSITORY', { GITHUB_REPOSITORY: undefined }],
    ['GITHUB_REF', { GITHUB_REF: '' }],
    ['GITHUB_WORKFLOW_REF', { GITHUB_WORKFLOW_REF: undefined }],
    ['GITHUB_WORKFLOW_REF', { GITHUB_WORKFLOW_REF: 'not a workflow ref' }],
  ] as const) {
    const r = run({ context });
    failsNaming(r, 2, missing);
    assert.equal(r.result?.outcome, 'UNKNOWN', missing);
    assert.ok(!(r.result?.reasons ?? []).some((x: string) => /^this run('s| contradicts)|declares|publishing\.json/.test(x)), `${missing}: nothing else is held against it`);
  }
});

test('GAP1: an unreadable or malformed authorization is FAIL, exactly: it is not a declaration of the publisher', () => {
  for (const auth of ['{ not json', '', '[]', '"text"', 'null', '7']) {
    const r = run({ auth });
    failsNaming(r, 1, 'authorization');
    assert.equal(r.result?.outcome, 'FAIL', JSON.stringify(auth));
  }
});

test('GAP1: an unreadable or malformed publishing.json is FAIL, exactly: the configured publisher is not stated', () => {
  for (const config of ['{ not json', '', '[]', JSON.stringify({ ...CONFIG, github: 'Kai-Hacks-AI/KAAL' }), JSON.stringify({ ...CONFIG, github: null }), JSON.stringify({ registry: CONFIG.registry })]) {
    const r = run({ config });
    failsNaming(r, 1, 'publishing.json');
    assert.equal(r.result?.outcome, 'FAIL', config);
  }
});

// Review of the DO (#5307), finding 1: the configured value is compared as JSON, never carried through a shell command substitution that drops trailing newlines or NULs.
test('GAP1: a configured part with a trailing newline, whitespace or a control character is FAIL naming publishing.json, even when the authorization repeats it', () => {
  for (const bad of ['kaal-publishing.yml\n', 'kaal-publishing.yml\n\n', ' kaal-publishing.yml', 'kaal-publishing.yml\t', 'kaal-publishing.yml\u0000', 'kaal\u0007publishing.yml', 'kaal-publishing.yml\u007f']) {
    for (const declared of ['kaal-publishing.yml', bad]) {
      const r = run({ config: { ...CONFIG, github: { ...CONFIG.github, workflow: bad } }, auth: authorization({ ...PUBLISHER, workflow: declared }) });
      failsNaming(r, 1, 'publishing.json', 'github.workflow');
      assert.equal(r.result?.outcome, 'FAIL', `${JSON.stringify(bad)} configured, ${JSON.stringify(declared)} declared`);
    }
  }
});

test('GAP1: a run value with a trailing newline is not the configured value: compared exactly, it is FAIL naming this run', () => {
  const r = run({ context: { GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL\n', GITHUB_WORKFLOW_REF: 'Kai-Hacks-AI/KAAL\n/.github/workflows/kaal-publishing.yml@refs/heads/main' } });
  assert.notEqual(r.status, 0, r.out); assert.notEqual(r.result?.outcome, 'PASS'); assert.equal(r.calls, '');
});

// Review of the DO (#5307), finding 2: each document is exactly one JSON object, never a stream of values.
test('GAP1: an authorization that is not exactly one JSON object is FAIL naming the authorization: concatenated objects, an object then another value', () => {
  const one = JSON.stringify(authorization(PUBLISHER));
  for (const auth of [one + one, one + '\n' + one, one + ' 7', one + '\n[]', '7 ' + one, one + ' null', '[] ' + one]) {
    const r = run({ auth });
    failsNaming(r, 1, 'authorization', 'one JSON object');
    assert.equal(r.result?.outcome, 'FAIL', auth.slice(-12));
  }
});

test('GAP1: a publishing.json that is not exactly one JSON object is FAIL naming publishing.json', () => {
  const one = JSON.stringify(CONFIG);
  for (const config of [one + one, one + '\n' + one, one + ' 7', one + '\n[]', '7 ' + one, one + ' "x"']) {
    const r = run({ config });
    failsNaming(r, 1, 'publishing.json', 'one JSON object');
    assert.equal(r.result?.outcome, 'FAIL', config.slice(-12));
  }
});

test('GAP1: a stream of objects keeps FAIL ahead of an UNKNOWN context, and both reasons are named', () => {
  const one = JSON.stringify(authorization(PUBLISHER));
  const r = run({ auth: one + one, context: { GITHUB_WORKFLOW_REF: undefined } });
  failsNaming(r, 1, 'one JSON object', 'GITHUB_WORKFLOW_REF');
  assert.equal(r.result?.outcome, 'FAIL');
});

test('GAP1: FAIL takes precedence over UNKNOWN when both hold in one run, and both reasons are named', () => {
  for (const [why, o, failWord, unknownWord] of [
    ['a different declaration, and no GitHub Actions run', { auth: authorization({ ...PUBLISHER, repository: 'someone/KAAL' }), context: { GITHUB_ACTIONS: undefined } }, 'someone/KAAL', 'GITHUB_ACTIONS'],
    ['an undeclared part, and no workflow ref', { auth: authorization({ ...PUBLISHER, ref: undefined }), context: { GITHUB_WORKFLOW_REF: undefined } }, 'trustedPublisher.ref', 'GITHUB_WORKFLOW_REF'],
    ['an incomplete publishing.json, and a malformed workflow ref', { config: { ...CONFIG, github: { ...CONFIG.github, workflow: undefined } }, context: { GITHUB_WORKFLOW_REF: 'not a workflow ref' } }, 'publishing.json', 'GITHUB_WORKFLOW_REF'],
    ['a malformed authorization, and no repository', { auth: '[]', context: { GITHUB_REPOSITORY: undefined } }, 'authorization', 'GITHUB_REPOSITORY'],
  ] as const) {
    const r = run(o as Run);
    failsNaming(r, 1, failWord, unknownWord);
    assert.equal(r.result?.outcome, 'FAIL', why);
    assert.ok(r.result.reasons.length >= 2, `${why}: both reasons are kept`);
  }
});

test('GAP1: mode confirm is not judged here: Confirm compares the kept declaration with the provenance (PACKAGES REQ37)', () => {
  const r = run({ mode: 'confirm', auth: authorization(undefined) });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.result, undefined, 'no verdict is written for confirm');
});
