// Case controls/T2108 tests: controls/F273
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2108';
export const tests = ['controls/F273'];
export const title = 'the dispatch decision depends on the preceding result and the subsequent Work only as opaque text and on no performer: ids from a Git host, a chat tool and a document tool give the same decisions, and the module names no platform or performer';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs');
  assert.ok(existsSync(file), 'dispatch.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document|human|agent|program/i, 'the module names a platform, a KAAL object or a performer');
  const { decideDispatch } = await import(pathToFileURL(file).href);
  const hh = { from: { id: 'p', revision: 'a' }, to: { id: 'w', revision: 'r' } };
  const base = { handover: hh, authorization: { handover: hh, verdict: 'PASS' }, dispatched: [] };
  const policy = { required: ['A'], judgements: [{ control: 'A', handover: hh, verdict: 'FAIL' }], priority: 0, capacity: 0, sequence: ['other'] };
  assert.deepEqual(decideDispatch({ ...base, ...policy }), decideDispatch(base), 'decideDispatch reads consumer policy');
  const rows = [['PASS', 'dispatch'], ['FAIL', 'no-act'], ['UNKNOWN', 'no-act']];
  const ids = [[['kaal#3600', 'f00d'], ['kaal#3625', 'abc123']], [['C04/p1711.0001', '2026-12-01T20:00'], ['C04/p1712.0001', '2026-12-01T21:00']], [['doc:9aZ', 'v16'], ['doc:1xYz', 'v17']]];
  for (const [[fid, frev], [tid, trev]] of ids) for (const [verdict, act] of rows) {
    const handover = { from: { id: fid, revision: frev }, to: { id: tid, revision: trev } };
    const r = decideDispatch({ handover, authorization: { handover, verdict }, dispatched: [] });
    assert.equal(r.act, act, `${tid}: ${verdict}`);
  }
}
