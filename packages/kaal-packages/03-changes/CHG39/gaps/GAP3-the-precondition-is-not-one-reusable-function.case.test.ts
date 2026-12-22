/*---
id: TC100
guid: ce5750ad-a0f1-4474-90c6-34feb9f3ce5d
verifies: [5212f7c9-9d85-47d3-95ea-bdfc1f8225f7]
---*/
// Change Case of CHG39: it dies with the Change. CHG35 decided the preconditions are one function, used by Ship and callable on
// its own, with no second implementation of the tag correspondence or of the identity at a commit.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, observation, packedPackage, shipArgs } from './release.fixture.ts';

const scripts = fileURLToPath(new URL('../../../13-source/skills/kaal-packages/scripts/', import.meta.url));
const gateFile = join(scripts, 'release-gate.ts');

test('GAP3: the gate is exported on its own and gives Ship\'s verdict without delivering anything', async context => {
  assert.ok(existsSync(gateFile), 'release-gate.ts exists');
  const { releaseGate } = await import(gateFile);
  assert.equal(typeof releaseGate, 'function');
  const p = packedPackage(context);
  const r = p.release();
  const input = { repository: r.source, remote: r.record, tagProtection: '' };
  let n = 0;
  const write = (value: unknown) => { const path = join(p.work, `gate-${++n}.json`); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorization = { name: r.receipt.name, version: r.receipt.version, sourceRevision: r.M };
  const pass = await releaseGate(r.receipt, authorization, { ...input, tagProtection: write(observation(r.ref)) });
  assert.equal(pass.outcome, 'PASS', pass.detail?.report);
  const fail = await releaseGate(r.receipt, authorization, { ...input, tagProtection: write(observation(r.ref, { enforcement: 'disabled' })) });
  assert.equal(fail.outcome, 'FAIL', fail.detail?.report);
  const npm = fakeNpm(p.work);
  const shipped = await ship(r.receiptFile, shipArgs(p.work, r, { tagProtection: observation(r.ref, { enforcement: 'disabled' }) }), { npm: npm.npm });
  assert.equal(shipped.outcome, fail.outcome, 'Ship gives the gate\'s verdict');
  assert.ok(String(shipped.detail?.refused).includes('release tag gate'), String(shipped.detail?.refused));
});

test('GAP3: one implementation: the gate uses PACKAGES\' own tag verification and bind\'s identity helper, and reads GitHub through nothing of its own', () => {
  const gate = readFileSync(gateFile, 'utf8');
  assert.match(gate, /from '\.\/verify-tag\.ts'/, 'the tag correspondence is verify-tag\'s (REQ36)');
  assert.match(gate, /from '\.\/bind\.ts'/, 'the identity at a commit is bind\'s helper');
  assert.doesNotMatch(gate, /ls-remote|refs\/tags\/\$\{[^}]+\}\^\{\}/, 'no second tag resolution');
  for (const file of readdirSync(scripts).filter(f => f.endsWith('.ts'))) {
    assert.doesNotMatch(readFileSync(join(scripts, file), 'utf8'), /\/rulesets|api\.github\.com|gh api/, `${file} reads no ruleset itself: the observation is Engineering's`);
  }
  assert.match(readFileSync(join(scripts, 'ship.ts'), 'utf8'), /releaseGate\(/, 'Ship calls the gate');
});

