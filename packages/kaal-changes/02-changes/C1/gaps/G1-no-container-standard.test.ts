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
const shipped = '/*---\nid: K1\nguid: 11111111-1111-4111-8111-111111111111\n---*/\n';

test('G1: a delta is GREEN when read and shown, RED when a read fact fails, UNKNOWN when evidence is missing or not for this artifact', () => {
  const ok = fixture({ 'package.json': pkgJson(), 'skills/kaal-changes/references/change.md': reference, 'skills/kaal-changes/SKILL.md': '', '10-intent/K1.test.ts': shipped });
  assert.equal(g1Delta(ok).outcome, 'GREEN');
  assert.equal(g1Delta(fixture({ 'package.json': pkgJson() })).outcome, 'RED', 'no reference');
  const ran = { artifact, complete: true, cases: { '11111111-1111-4111-8111-111111111111': 'GREEN' }, execution: { '11111111-1111-4111-8111-111111111111': 'succeeded' } };
  assert.equal(g2Delta(ok, ran).outcome, 'GREEN');
  assert.equal(g2Delta(ok, undefined).outcome, 'UNKNOWN', 'no consumer run');
  assert.equal(g2Delta(ok, { ...ran, artifact: { ...artifact, version: '2.0.0' } }).outcome, 'UNKNOWN', 'evidence for another artifact');
  assert.equal(g2Delta(ok, { ...ran, complete: false }).outcome, 'UNKNOWN', 'incomplete run');
  assert.equal(g2Delta(ok, { ...ran, execution: {} }).outcome, 'UNKNOWN', 'execution did not succeed');
  assert.equal(g2Delta(ok, { ...ran, cases: {} }).outcome, 'RED', 'a complete run lacks a shipped Case');
  assert.equal(g2Delta(ok, { ...ran, cases: { '11111111-1111-4111-8111-111111111111': 'RED' } }).outcome, 'RED');
  assert.equal(g2Delta(fixture({ 'package.json': JSON.stringify({ name: 'x', version: '1.0.0' }) }), ran).outcome, 'RED', 'no declared build');
  const rh1 = { artifact, skillDeployed: true, difference: 'none', arms: { 'without-skill': { complete: true, graded: true, passed: true }, 'with-skill': { complete: true, graded: true, passed: true } } };
  assert.equal(g3Delta(ok, rh1).outcome, 'GREEN');
  assert.equal(g3Delta(ok, undefined).outcome, 'UNKNOWN', 'no recorded run');
  assert.equal(g3Delta(ok, { ...rh1, arms: { 'with-skill': rh1.arms['with-skill'] } }).outcome, 'UNKNOWN', 'an arm is missing');
  assert.equal(g3Delta(ok, { ...rh1, arms: { ...rh1.arms, 'with-skill': { complete: true, graded: false } } }).outcome, 'UNKNOWN', 'not graded');
  assert.equal(g3Delta(ok, { ...rh1, arms: { ...rh1.arms, 'with-skill': { complete: true, graded: true, passed: false } } }).outcome, 'RED');
  assert.equal(g3Delta(ok, { ...rh1, difference: undefined }).outcome, 'UNKNOWN', 'no observed difference recorded');
});
