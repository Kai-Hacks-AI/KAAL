/*---
id: TC98
guid: ddfbf24a-dcd8-419b-b0d5-de698c37eebb
verifies: [84e71034-b7c3-4652-bfa6-4d28c6eb0d42]
---*/
// Change Case of CHG39: it dies with the Change. Ship runs with every other gate satisfied, so only the release tag decides.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, git, observation, packedPackage, shipArgs } from './release.fixture.ts';

const refused = (o: { outcome: string; detail?: any }) => `${o.outcome} ${o.detail?.refused ?? o.detail?.report ?? ''}`;

test('GAP1: with the tag at M in the repository of record, the content at M the artifact, M an ancestor and the tag protected, Ship stages, lightweight or annotated', async context => {
  const p = packedPackage(context);
  for (const tagging of ['lightweight', 'annotated'] as const) {
    const r = p.release({ tagging });
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r), { npm: npm.npm });
    assert.equal(done.outcome, 'PASS', `${tagging}: ${refused(done)}`);
    assert.equal(npm.calls().length, 1, `${tagging}: npm stages once`);
  }
});

test('GAP1: a local delivery passes the same gate: delivered with the tag in place, refused and untouched without it', async context => {
  const p = packedPackage(context);
  const good = p.release();
  const into = join(p.work, 'destination-good'); mkdirSync(into);
  const delivered = await ship(good.receiptFile, shipArgs(p.work, good, { destination: into }));
  assert.equal(delivered.outcome, 'PASS', refused(delivered));
  const bad = p.release({ tagging: 'none' });
  const kept = join(p.work, 'destination-bad'); mkdirSync(kept);
  const refusedLocal = await ship(bad.receiptFile, shipArgs(p.work, bad, { destination: kept }));
  assert.equal(refusedLocal.outcome, 'FAIL', refused(refusedLocal));
  assert.deepEqual(readdirSync(kept), [], 'nothing is delivered');
});

test('GAP1: without the tag in the repository of record, or with it at another commit, Ship refuses FAIL naming the tag and the commits, before npm is asked', async context => {
  const p = packedPackage(context);
  for (const [tagging, words] of [['none', ['has no tag']], ['local-only', ['has no tag']], ['at-A', ['resolves to']]] as const) {
    const r = p.release({ tagging });
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r), { npm: npm.npm });
    assert.equal(done.outcome, 'FAIL', `${tagging}: ${refused(done)}`);
    for (const w of [...words, r.tag, r.M]) assert.ok(refused(done).includes(w), `${tagging}: ${w} is named: ${refused(done)}`);
    if (tagging === 'at-A') assert.ok(refused(done).includes(r.A), 'the observed commit is named');
    assert.deepEqual(npm.calls(), [], `${tagging}: npm was never asked`);
  }
});

test('GAP1: an authorization that names no full source commit is FAIL, before npm is asked', async context => {
  const p = packedPackage(context);
  const r = p.release();
  for (const sourceRevision of [undefined, '', r.M.slice(0, 12), r.M.toUpperCase(), 7]) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { authorization: { sourceRevision } }), { npm: npm.npm });
    assert.equal(done.outcome, 'FAIL', `${JSON.stringify(sourceRevision)}: ${refused(done)}`);
    assert.ok(refused(done).includes('source commit'), refused(done));
    assert.deepEqual(npm.calls(), []);
  }
});

test('GAP1: the content at M is checked against the artifact, and M must be an ancestor of the delivering revision: either contradicted is FAIL', async context => {
  const p = packedPackage(context);
  const other = p.release({ changedAtM: true });
  const npm = fakeNpm(p.work);
  const done = await ship(other.receiptFile, shipArgs(p.work, other), { npm: npm.npm });
  assert.equal(done.outcome, 'FAIL', refused(done)); assert.ok(refused(done).includes('identity'), refused(done));
  const r = p.release();
  git(r.source, 'checkout', '-q', '--orphan', 'elsewhere'); git(r.source, 'commit', '-q', '-m', 'unrelated');
  const away = await ship(r.receiptFile, shipArgs(p.work, r), { npm: npm.npm });
  assert.equal(away.outcome, 'FAIL', refused(away)); assert.ok(refused(away).includes('not an ancestor'), refused(away));
  assert.deepEqual(npm.calls(), []);
});

test('GAP1: evidence that cannot be obtained is UNKNOWN and never delivers: no repository, no repository of record, an unreadable one, M missing locally', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const elsewhere = join(p.work, 'unrelated'); mkdirSync(elsewhere); git(elsewhere, 'init', '-q', '-b', 'main'); git(elsewhere, 'commit', '-q', '--allow-empty', '-m', 'x');
  for (const [why, changes, word] of [
    ['no --repository', { repository: null }, '--repository'],
    ['a repository that is not one', { repository: join(p.work, 'missing') }, 'cannot be read'],
    ['no --remote', { remote: null }, '--remote'],
    ['an unreachable repository of record', { remote: join(p.work, 'nowhere.git') }, 'cannot be read'],
    ['M absent from the repository', { repository: elsewhere }, 'not in the repository'],
  ] as const) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, changes as any), { npm: npm.npm });
    assert.equal(done.outcome, 'UNKNOWN', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes(word), `${why}: ${word} is named: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
});

test('GAP1: a contradiction is FAIL even when other evidence is missing, and both reasons are named', async context => {
  const p = packedPackage(context);
  const r = p.release({ tagging: 'none' });
  const npm = fakeNpm(p.work);
  const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: null }), { npm: npm.npm });
  assert.equal(done.outcome, 'FAIL', refused(done));
  assert.ok(refused(done).includes('has no tag') && refused(done).includes('--tag-protection'), refused(done));
  assert.ok(!existsSync(join(p.work, 'nothing')));
  assert.deepEqual(npm.calls(), []);
});

// Review of the PLAN (#5311), D3: the identity at M does not establish that the package is unchanged at the delivering revision A.
// That is the dispatch guard's (Engineering CHG30, TC601), which refuses in the first step of prepare publishing, before Pick, Pack,
// any registry read and Ship. The Case reuses the guard's own block from the workflow source; nothing of it is copied here.
const gateModule = fileURLToPath(new URL('../../../13-source/skills/kaal-packages/scripts/release-gate.ts', import.meta.url));
const workflow = fileURLToPath(new URL('../../../../../engineering/13-source/github/workflows/kaal-publishing.yml', import.meta.url));
const guardBlock = () => {
  const y = readFileSync(workflow, 'utf8'); const a = y.indexOf('# guard-begin'), b = y.indexOf('# guard-end');
  assert.ok(a >= 0 && b > a, 'the guard block is in the workflow source');
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map(l => l.replace(/^ {10}/, '')).join('\n');
};
const runGuard = (r: { root: string; M: string; A: string }) => {
  const authorization = join(r.root, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ sourceRevision: r.M }));
  const out = spawnSync('bash', ['-e', '-c', guardBlock()], { cwd: r.root, encoding: 'utf8', env: { ...process.env, GITHUB_REF: 'refs/heads/main', GITHUB_SHA: r.A, HEAD_REV: r.A, MODE: 'stage', PACKAGE: 'packages/kaal-x', AUTHORIZATION: authorization, GITHUB_STEP_SUMMARY: '/dev/null' } });
  return { status: out.status, out: out.stderr + out.stdout };
};

test('GAP1 (D3): a package changed at the delivering revision, with M an ancestor that matches the receipt, is refused by the dispatch guard before anything is picked or asked; the gate does not claim to judge it', async context => {
  const p = packedPackage(context);
  const same = p.release({ layout: 'monorepo' });
  assert.equal(runGuard(same).status, 0, 'unchanged since M, the guard lets the run go on');
  const npm = fakeNpm(p.work);
  const clean = await ship(same.receiptFile, shipArgs(p.work, same), { npm: npm.npm });
  assert.equal(clean.outcome, 'PASS', `the gate reads the package inside a larger repository: ${refused(clean)}`);
  for (const changedAtA of ['shipped', 'unshipped'] as const) {
    const r = p.release({ layout: 'monorepo', changedAtA });
    const guarded = runGuard(r);
    assert.notEqual(guarded.status, 0, `${changedAtA}: the guard refuses`);
    assert.match(guarded.out, /changed after the source revision/, `${changedAtA}: ${guarded.out}`);
    // What the gate establishes is that the artifact is M's content. It states that the M to A condition is the guard's.
    const { releaseGate } = await import(gateModule);
    const observed = join(p.work, `observation-${changedAtA}.json`); writeFileSync(observed, JSON.stringify(observation(r)));
    const gate = await releaseGate(r.receipt, { sourceRevision: r.M }, { repository: r.source, remote: r.record, tagProtection: observed });
    assert.equal(gate.outcome, 'PASS', `${changedAtA}: the artifact is exactly M's content: ${gate.detail?.report}`);
    assert.match(String(gate.detail?.report), /not judged here: that is the dispatch guard's/, 'the gate names the boundary');
  }
});
