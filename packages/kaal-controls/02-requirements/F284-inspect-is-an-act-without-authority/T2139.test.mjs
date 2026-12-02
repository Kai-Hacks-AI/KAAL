// Case controls/T2139 tests: controls/F284
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2139';
export const tests = ['controls/F284'];
export const title = 'the inspection decision depends on the Job Definition, the Work, its revision and the parameters only as opaque text and on no performer: ids from a Git host, a chat tool and a document tool give the same decisions, consumer policy is not read, and the module names no platform or performer';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document|human|agent|program/i, 'the module names a platform, a KAAL object or a performer');
  const { decideInspect } = await import(pathToFileURL(file).href);
  const j = { id: 'r', definition: { id: 'd', revision: 'v' }, work: { id: 'w', revision: 'r' }, parameters: 'p' };
  const base = { run: j, authorization: { run: j, verdict: 'PASS' } };
  const policy = { criteria: ['A'], entitled: [], author: 'x', inspector: 'x', requirements: ['security'], runs: [], priority: 0, capacity: 0, judgements: [{ control: 'A', run: j, verdict: 'FAIL' }], reports: [{ run: j, outcome: 'complete', actedOn: 'r', evidence: 'e' }] };
  assert.deepEqual(decideInspect({ ...base, ...policy }), decideInspect(base), 'decideInspect reads consumer policy');
  const rows = [['PASS', 'inspect'], ['FAIL', 'no-act'], ['UNKNOWN', 'no-act']];
  const ids = [['kaal#3600', 'f00d', 'def-a'], ['C04/p1711.0001', '2026-12-01T20:00', 'def:9'], ['doc:9aZ', 'v16', 'x/y']];
  for (const [wid, rev, did] of ids) for (const [verdict, act] of rows) {
    const run = { id: 'run', definition: { id: did, revision: '3' }, work: { id: wid, revision: rev }, parameters: 'scope=x' };
    assert.equal(decideInspect({ run, authorization: { run, verdict } }).act, act, `${wid}: ${verdict}`);
  }
}
