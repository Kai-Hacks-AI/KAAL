/*---
id: TC99
guid: 9ee02161-fc56-4e91-94f3-d7b7b5ea4d81
verifies: [2b6cb85e-0c5e-4c81-a9c9-5bdb6ddb1ed4]
---*/
// Change Case of CHG39: it dies with the Change. The tag is at M and the content there is the artifact, so only Engineering's
// tag-protection observation decides. Ship reads the file it is given; it calls no API.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, observation, packedPackage, shipArgs } from './release.fixture.ts';

const refused = (o: { outcome: string; detail?: any }) => `${o.outcome} ${o.detail?.refused ?? o.detail?.report ?? ''}`;

test('GAP2: every contradiction in the observation is FAIL, judged by Ship field by field, whatever outcome the observation states', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const cases: [string, Record<string, unknown>, string][] = [
    ['the observation states FAIL', { outcome: 'FAIL' }, 'not protected'],
    ['another ref covered', { covers: 'refs/tags/@kaihacksai/other@1.0.0' }, 'refs/tags/@kaihacksai/other@1.0.0'],
    ['a branch ruleset', { target: 'branch' }, 'branch'],
    ['enforcement disabled', { enforcement: 'disabled' }, 'disabled'],
    ['enforcement evaluate', { enforcement: 'evaluate' }, 'evaluate'],
    ['update missing', { rules: ['deletion', 'non_fast_forward'] }, 'update'],
    ['deletion missing', { rules: ['update', 'non_fast_forward'] }, 'deletion'],
    ['non_fast_forward missing', { rules: ['update', 'deletion'] }, 'non_fast_forward'],
    ['a bypass actor', { bypassActors: [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }] }, 'bypass'],
    ['PASS stated beside a bypass actor', { outcome: 'PASS', bypassActors: [{ actor_id: 1 }] }, 'bypass'],
  ];
  for (const [why, changes, word] of cases) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r, changes) }), { npm: npm.npm });
    assert.equal(done.outcome, 'FAIL', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes(word), `${why}: ${word} is named: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
});

test('GAP2: a missing, unreadable or incomplete observation is UNKNOWN, never inferred protection', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const one = JSON.stringify(observation(r));
  const cases: [string, unknown][] = [
    ['no observation', null],
    ['not JSON', '{ not json'],
    ['two objects', one + one],
    ['an array', '[]'],
    ['the observation states UNKNOWN', observation(r, { outcome: 'UNKNOWN' })],
    ['no outcome', observation(r, { outcome: undefined })],
    ['no covered ref', observation(r, { covers: undefined })],
    ['no rules', observation(r, { rules: undefined })],
    ['rules not a list', observation(r, { rules: 'update,deletion,non_fast_forward' })],
    ['no bypass actors', observation(r, { bypassActors: undefined })],
    ['bypass actors not a list', observation(r, { bypassActors: {} })],
  ];
  for (const [why, tagProtection] of cases) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection }), { npm: npm.npm });
    assert.equal(done.outcome, 'UNKNOWN', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes('protection'), `${why}: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
});

test('GAP2: a contradiction in the observation is FAIL even when another part of it is missing', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const npm = fakeNpm(p.work);
  const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r, { enforcement: 'disabled', bypassActors: undefined }) }), { npm: npm.npm });
  assert.equal(done.outcome, 'FAIL', refused(done));
  assert.ok(refused(done).includes('disabled') && refused(done).includes('bypass actors'), refused(done));
  assert.deepEqual(npm.calls(), []);
});

// Review of the PLAN (#5311), D5: the observation is bound to the same repository of record and the same tag that Ship verifies.
test('GAP2 (D5): an observation of another repository is FAIL, even for a same-named tag ref, and names both repositories', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const other = p.release();
  for (const [why, repository] of [['another repository of record', other.record], ['the same repository spelled otherwise', `${r.record}/`], ['a GitHub name for a local record', 'Kai-Hacks-AI/KAAL']] as const) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r, { repository }) }), { npm: npm.npm });
    assert.equal(done.outcome, 'FAIL', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes(repository) && refused(done).includes(r.record), `${why}: both repositories are named: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
  const npm = fakeNpm(p.work);
  const otherTag = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(other, { repository: r.record, covers: `${r.ref}-other` }) }), { npm: npm.npm });
  assert.equal(otherTag.outcome, 'FAIL', `the record's observation of another tag: ${refused(otherTag)}`);
  assert.deepEqual(npm.calls(), []);
});

test('GAP2 (D5): a missing or malformed repository, ruleset id, target or enforcement is UNKNOWN; a well-formed target or enforcement other than the required one is FAIL', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const unknown: [string, Record<string, unknown>, string][] = [
    ['no repository', { repository: undefined }, 'repository'],
    ['an empty repository', { repository: '' }, 'repository'],
    ['a repository that is not text', { repository: { owner: 'x' } }, 'repository'],
    ['no ruleset id', { rulesetId: undefined }, 'ruleset id'],
    ['a ruleset id that is text', { rulesetId: '28836930' }, 'ruleset id'],
    ['a ruleset id of zero', { rulesetId: 0 }, 'ruleset id'],
    ['a fractional ruleset id', { rulesetId: 1.5 }, 'ruleset id'],
    ['no target', { target: undefined }, 'target'],
    ['a target that is not text', { target: ['tag'] }, 'target'],
    ['no enforcement', { enforcement: undefined }, 'enforcement'],
    ['an enforcement that is not text', { enforcement: true }, 'enforcement'],
  ];
  for (const [why, changes, word] of unknown) {
    const npm = fakeNpm(p.work);
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r, changes) }), { npm: npm.npm });
    assert.equal(done.outcome, 'UNKNOWN', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes(word), `${why}: ${word} is named: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
  for (const [why, changes] of [['a push target', { target: 'push' }], ['enforcement "Active"', { enforcement: 'Active' }]] as const) {
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r, changes) }), { npm: fakeNpm(p.work).npm });
    assert.equal(done.outcome, 'FAIL', `${why}: ${refused(done)}`);
  }
});
