/*---
id: TC614
guid: 931b2040-ee20-474f-b4ac-de825be71a37
verifies: [47a2db83-c6a9-49d1-9da0-744ec33e73ac]
---*/
// Change Case of CHG37: it dies with the Change. It runs the real confirm job steps (see confirm-run.ts) against HOSTS' fake registry.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirm } from './confirm-run.ts';

test('GAP1: a consistent publication is inconclusive, never an error: the provenance is not observable', { timeout: 300000 }, async () => {
  const r = await confirm();
  assert.equal(r.result?.outcome, 'UNKNOWN', r.err);
  assert.match(r.summary, /provenance/);
});

test('GAP1: other bytes on the registry than the receipt are a failure that names the integrity', { timeout: 300000 }, async () => {
  const r = await confirm({ published: Buffer.from('other bytes') });
  assert.equal(r.result?.outcome, 'FAIL', r.err);
  assert.match(r.confirmJson?.packages?.detail?.report ?? '', /integrity/);
});

test('GAP1: an unreachable registry is inconclusive, never an error', { timeout: 300000 }, async () => {
  const r = await confirm({ unreachable: true });
  assert.equal(r.result?.outcome, 'UNKNOWN', r.err);
});
