// Case controls/T2108 tests: controls/F273
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2108';
export const tests = ['controls/F273'];
export const title = 'the dispatch decision depends on the Work only as opaque text: ids from a Git host, a chat tool and a document tool give the same decisions, and the module names no platform';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs');
  assert.ok(existsSync(file), 'dispatch.mjs is absent');
  assert.doesNotMatch(readFileSync(file, 'utf8'), /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document/i, 'the module names a platform or a KAAL object');
  const { decideDispatch } = await import(pathToFileURL(file).href);
  const rows = [['A', 'PASS', 'dispatch'], ['A', 'FAIL', 'no-act'], ['A', 'UNKNOWN', 'no-act']];
  const ids = [['kaal#3625', 'abc123'], ['C04/p1712.0001', '2026-12-01T21:00'], ['doc:1xYz', 'v17']];
  for (const [wid, rev] of ids) for (const [control, verdict, act] of rows) {
    const r = decideDispatch({ work: { id: wid, revision: rev }, required: [control], judgements: [{ control, work: wid, revision: rev, verdict }], dispatched: [] });
    assert.equal(r.act, act, `${wid}: ${verdict}`);
  }
}
