/*---
id: TC721
guid: 75ba1046-2929-45cc-9274-e42e8faf38a8
verifies: [b9d1f124-eb97-46bb-8617-b12f277c3853]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: RH1 carries a pin consistent with the definition digests, a freeze whose hashes equal the committed bytes, and a handover that states the evaluator contract without naming an evaluator.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const rh = join(import.meta.dirname, '..', '20-learnings', 'rehearsals', 'RH1');
const sha = (f: string) => createHash('sha256').update(readFileSync(join(rh, f))).digest('hex');
const def = () => JSON.parse(readFileSync(join(rh, 'evals.json'), 'utf8'));
const exists = (f: string) => existsSync(join(rh, f));

test('REQ28: the pin names the revision and the artifact and agrees with the definition', () => {
  assert.ok(exists('handover/pin.json'), 'pin.json exists');
  const pin = JSON.parse(readFileSync(join(rh, 'handover', 'pin.json'), 'utf8'));
  assert.match(pin.sourceRevision, /^[0-9a-f]{40}$/);
  assert.equal(pin.package, '@kaihacksai/kaal-tests');
  assert.match(pin.version, /^\d+\.\d+\.\d+/);
  assert.equal(pin.contentIntegrity, def().kaal.digests.content);
  assert.equal(pin.tarballIntegrity, def().kaal.digests.tarball);
  assert.match(pin.tarballSha256, /^[0-9a-f]{64}$/);
  assert.match(pin.skillDigest?.sha256 ?? '', /^[0-9a-f]{64}$/);
  assert.match(JSON.stringify(pin), /UNKNOWN/, 'a different build is UNKNOWN');
});

test('REQ28: the freeze equals the committed bytes', () => {
  assert.ok(exists('handover/freeze.json'), 'freeze.json exists');
  const freeze = JSON.parse(readFileSync(join(rh, 'handover', 'freeze.json'), 'utf8'));
  for (const f of ['evals.json', 'RH1.md', 'handover/pin.json']) assert.equal(freeze.files?.[f], sha(f), f + ' differs from its frozen hash');
});

test('REQ28: the handover states the evaluator contract and names no evaluator', () => {
  assert.ok(exists('handover/HANDOVER.md'), 'HANDOVER.md exists');
  const text = readFileSync(join(rh, 'handover', 'HANDOVER.md'), 'utf8');
  for (const [name, re] of [['build from the pinned revision', /Pick[\s\S]*Pack|PACKAGES/], ['compare the artifact', /compare/i], ['freeze', /freeze/i], ['cumulative arms', /cumulative/i], ['repeats', /repeat/i], ['the scorer', /score\.ts/], ['quality by a reader', /quality/i], ['identity or UNKNOWN', /UNKNOWN/], ['manifest of sha256', /manifest[\s\S]*sha256|sha256[\s\S]*manifest/i], ['findings classified', /release-blocking[\s\S]*non-blocking[\s\S]*informational/], ['never accepts', /never accept/i], ['never re-pins', /never re-pin/i]] as const) assert.match(text, re, name);
  assert.doesNotMatch(text, /Owner has (chosen|selected)|evaluator is (Antigravity|Codex|Claude)/i, 'no evaluator is named');
  assert.deepEqual(readdirSync(join(rh, 'runs')).filter((n) => !n.startsWith('.')), [], 'no run yet');
});
