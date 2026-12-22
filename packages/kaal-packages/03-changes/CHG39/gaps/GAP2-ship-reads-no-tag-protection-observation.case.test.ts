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
    const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r.ref, changes) }), { npm: npm.npm });
    assert.equal(done.outcome, 'FAIL', `${why}: ${refused(done)}`);
    assert.ok(refused(done).includes(word), `${why}: ${word} is named: ${refused(done)}`);
    assert.deepEqual(npm.calls(), [], `${why}: npm was never asked`);
  }
});

test('GAP2: a missing, unreadable or incomplete observation is UNKNOWN, never inferred protection', async context => {
  const p = packedPackage(context);
  const r = p.release();
  const one = JSON.stringify(observation(r.ref));
  const cases: [string, unknown][] = [
    ['no observation', null],
    ['not JSON', '{ not json'],
    ['two objects', one + one],
    ['an array', '[]'],
    ['the observation states UNKNOWN', observation(r.ref, { outcome: 'UNKNOWN' })],
    ['no outcome', observation(r.ref, { outcome: undefined })],
    ['no covered ref', observation(r.ref, { covers: undefined })],
    ['no rules', observation(r.ref, { rules: undefined })],
    ['rules not a list', observation(r.ref, { rules: 'update,deletion,non_fast_forward' })],
    ['no bypass actors', observation(r.ref, { bypassActors: undefined })],
    ['bypass actors not a list', observation(r.ref, { bypassActors: {} })],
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
  const done = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r.ref, { enforcement: 'disabled', bypassActors: undefined }) }), { npm: npm.npm });
  assert.equal(done.outcome, 'FAIL', refused(done));
  assert.ok(refused(done).includes('disabled') && refused(done).includes('bypass actors'), refused(done));
  assert.deepEqual(npm.calls(), []);
});
