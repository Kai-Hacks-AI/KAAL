/*---
id: TC88
guid: 9506b81e-ad85-4467-9b6d-5c33db7608d2
verifies: [dc723689-dbfc-4b1a-9098-1bc6bc42571b]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';

const rehearsal = new URL('../../../20-learnings/rehearsals/RH3', import.meta.url).pathname;
const definition = () => JSON.parse(readFileSync(`${rehearsal}/evals.json`, 'utf8'));

test('GAP1: the package keeps a third rehearsal, RH3, whose definition passes the definition gate', () => {
  assert.ok(existsSync(`${rehearsal}/evals.json`), 'RH3 has an evals.json');
  const r = run(['verify', 'eval', rehearsal, '--definition']);
  const result = lastResult(r.stdout);
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
});

test('GAP1: RH3 declares itself targeted at RH2 and runs twelve cells: four arms by three tasks, once each', () => {
  const d = definition();
  assert.equal(d.kaal.targeted?.against, 'RH2');
  assert.ok(String(d.kaal.targeted?.reason ?? '').trim() !== '', 'it says why the scope is narrower');
  assert.ok((d.kaal.targeted?.basis?.changed ?? []).length > 0, 'it names what changed between the artifacts');
  assert.ok(String(d.kaal.targeted?.approval?.by ?? '').trim() !== '', 'the scope was approved before execution');
  assert.equal(d.kaal.repeats, 1);
  assert.deepEqual(d.kaal.arms.map((a: { id: string }) => a.id), ['bare', 'agents', 'skill', 'script']);
  assert.equal(d.evals.length, 3);
  assert.ok(!/antigravity|claude|gemini|gpt/i.test(JSON.stringify(d)), 'no evaluator or model is named');
});

test('GAP1: the RH3 marker states the qualification rule, the HOLD on a miss and that the evaluator never re-pins', () => {
  const marker = readFileSync(`${rehearsal}/RH3.md`, 'utf8');
  const evaluator = marker.split(/^## Evaluator\s*$/m)[1] ?? '';
  assert.match(evaluator, /qualification/i, 'the Evaluator chapter states the qualification rule');
  assert.match(evaluator, /HOLD/, 'a missed criterion is HOLD, not rejection and not acceptance');
  assert.match(evaluator, /lowest/i, 'the floor is the lowest earlier score');
  assert.match(evaluator, /never re-?pin/i);
  assert.match(marker, /not equivalent to a full/i, 'a targeted result is not equivalent to a full evaluation');
  assert.match(marker, /instrument/i, 'the instrument is named');
  assert.match(marker, /target/i, 'and the target, pinned apart');
  assert.match(marker, /delivery/i, 'delivery-surface checks are named and recorded separately');
});
