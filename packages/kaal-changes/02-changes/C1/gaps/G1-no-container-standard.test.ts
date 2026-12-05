/*---
id: T-G1
guid: 428cc742-c783-497a-b8d5-b94d3241ac52
verifies: [a0c0f4af-637b-42a0-bc27-deb2019160a4]
---*/
// Change Case of C1: it verifies the delta of G1 directly and dies with the Change. It executes no Case and reads no target Case outcome; the delta is read from the package and its independent evidence (see delta.ts). GREEN closes the gap, RED keeps it open, UNKNOWN is skipped.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { g1Delta, g2Delta, g3Delta } from './delta.ts';

const pkg = join(import.meta.dirname, '..', '..', '..');
const { outcome, reasons } = g1Delta(pkg);

test('G1: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});

// The delta Cases' own fixtures: packages and evidence built at run time, never the real package.
function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'c1-delta-'));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(root, f, '..'), { recursive: true }); writeFileSync(join(root, f), c); }
  return root;
}
const pkgJson = (extra: object = {}) => JSON.stringify({ name: 'x', version: '1.0.0', files: ['skills/', 'dist/'], kaalBuild: { language: 'typescript', project: 'tsconfig.json', output: 'dist' }, ...extra });
const artifact = { name: 'x', version: '1.0.0', integrity: 'sha512-1' };
const reference = '---\nid: change\nguid: g\ndeclares: [change-container, element-identity, case-placement]\n---\nChange Cases sit in the Change folder.\n\nTarget Cases sit beside their target.\n';
const G = '11111111-1111-4111-8111-111111111111';

test('G1: a delta is GREEN when read and shown, RED when a read fact fails, UNKNOWN when evidence is missing, incomplete or for another artifact', () => {
  const ok = fixture({ 'package.json': pkgJson(), 'skills/kaal-changes/references/change.md': reference, 'skills/kaal-changes/SKILL.md': '' });
  const digest = 'sha512-1';
  assert.equal(g1Delta(ok).outcome, 'GREEN');
  assert.equal(g1Delta(fixture({ 'package.json': pkgJson() })).outcome, 'RED', 'no reference');
  const ran = { artifact, inventory: [{ path: 'dist/11-requirements/K1.test.js', guid: G }], complete: true, cases: { [G]: 'GREEN' }, execution: { [G]: 'succeeded' } };
  assert.equal(g2Delta(ok, ran, digest).outcome, 'GREEN');
  assert.equal(g2Delta(ok, undefined, digest).outcome, 'UNKNOWN', 'no consumer run');
  assert.equal(g2Delta(ok, ran, undefined).outcome, 'UNKNOWN', 'no digest supplied');
  assert.equal(g2Delta(ok, ran, 'sha512-other').outcome, 'UNKNOWN', 'a different digest');
  assert.equal(g2Delta(ok, { ...ran, artifact: { ...artifact, integrity: 'sha512-other' }, cases: { [G]: 'RED' } }, digest).outcome, 'UNKNOWN', 'RED evidence for another artifact decides nothing');
  assert.equal(g2Delta(ok, { ...ran, artifact: { name: 'x', version: '1.0.0' } }, digest).outcome, 'UNKNOWN', 'presence of a digest is required, and equality');
  assert.equal(g2Delta(ok, { ...ran, complete: false }, digest).outcome, 'UNKNOWN', 'incomplete run');
  assert.equal(g2Delta(ok, { ...ran, cases: {}, complete: false }, digest).outcome, 'UNKNOWN', 'a Case missing from an incomplete run');
  assert.equal(g2Delta(ok, { ...ran, execution: {} }, digest).outcome, 'UNKNOWN', 'execution did not succeed');
  assert.equal(g2Delta(ok, { ...ran, cases: {} }, digest).outcome, 'RED', 'a complete run lacks a shipped Case');
  assert.equal(g2Delta(ok, { ...ran, cases: { [G]: 'RED' } }, digest).outcome, 'RED');
  assert.equal(g2Delta(ok, { ...ran, inventory: [{ path: 'dist/x.js', guid: G }] }, digest).outcome, 'RED', 'the shipped inventory holds no Case');
  assert.equal(g2Delta(ok, { ...ran, inventory: undefined }, digest).outcome, 'UNKNOWN', 'no inventory');
  assert.equal(g2Delta(fixture({ 'package.json': JSON.stringify({ name: 'x', version: '1.0.0' }) }), ran, digest).outcome, 'RED', 'no declared build');
  const a = (...p: boolean[]) => p.map((pass, i) => ({ id: `A${i}`, pass }));
  const rh1 = { artifact, skillDeployed: true, difference: 'none', arms: { 'without-skill': { assertions: a(true, true) }, 'with-skill': { assertions: a(true, true) } } };
  assert.equal(g3Delta(ok, rh1, digest).outcome, 'GREEN');
  assert.equal(g3Delta(ok, { ...rh1, arms: { 'without-skill': { assertions: a(true, false) }, 'with-skill': { assertions: a(true, true) } }, difference: 'with-better' }, digest).outcome, 'GREEN', 'a recorded difference that the assertions support');
  assert.equal(g3Delta(ok, { ...rh1, difference: 'with-better' }, digest).outcome, 'RED', 'a recorded difference contradicts the assertions');
  assert.equal(g3Delta(ok, undefined, digest).outcome, 'UNKNOWN', 'no recorded run');
  assert.equal(g3Delta(ok, rh1, 'sha512-other').outcome, 'UNKNOWN', 'a rehearsal of another artifact');
  assert.equal(g3Delta(ok, { ...rh1, arms: { 'with-skill': rh1.arms['with-skill'] } }, digest).outcome, 'UNKNOWN', 'an arm is missing');
  assert.equal(g3Delta(ok, { ...rh1, arms: { ...rh1.arms, 'with-skill': { assertions: [] } } }, digest).outcome, 'UNKNOWN', 'no graded assertions, a summary flag is not trusted');
  assert.equal(g3Delta(ok, { ...rh1, arms: { ...rh1.arms, 'with-skill': { assertions: a(true, false) } }, difference: 'without-better' }, digest).outcome, 'RED', 'a with-Skill assertion fails');
  assert.equal(g3Delta(ok, { ...rh1, difference: undefined }, digest).outcome, 'UNKNOWN', 'no observed difference recorded');
});
