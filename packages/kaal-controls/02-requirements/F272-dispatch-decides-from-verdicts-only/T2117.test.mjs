// Case controls/T2117 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2117';
export const tests = ['controls/F272'];
export const title = 'a record of dispatched handovers with any malformed entry is UNKNOWN: it never authorizes, is not read as a record without that entry, and does not change the answer for a well-formed record';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs');
  assert.ok(existsSync(file), 'dispatch.mjs is absent');
  const { decideDispatch } = await import(pathToFileURL(file).href);
  const handover = { from: { id: 'p1', revision: 'a1' }, to: { id: 'w1', revision: 'r2' } };
  const authorization = { handover, verdict: 'PASS' };
  const other = { from: { id: 'p9', revision: 'a1' }, to: { id: 'w9', revision: 'r2' } };
  const malformed = [null, undefined, 'p1>w1', 7, [], {}, { from: handover.from }, { to: handover.to }, { from: { id: '', revision: 'a1' }, to: handover.to }, { from: { id: 'p1' }, to: handover.to }, { from: handover.from, to: { id: 'w1', revision: 3 } }];
  const input = (dispatched) => ({ handover, authorization, dispatched });
  assert.equal(decideDispatch(input([other])).act, 'dispatch', 'a well-formed record without this handover blocked it');
  for (const bad of malformed) {
    for (const dispatched of [[bad], [other, bad], [bad, other]]) {
      const r = decideDispatch(input(dispatched));
      assert.equal(r.act, 'no-act', `a record holding ${JSON.stringify(bad)} authorized a dispatch`);
      assert.equal(r.cause, 'unknown', `a record holding ${JSON.stringify(bad)} was not UNKNOWN`);
    }
  }
  const held = decideDispatch(input([{ ...handover, outcome: 'executed' }, {}]));
  assert.equal(held.cause, 'unknown', 'a malformed entry beside a matching one did not make the record UNKNOWN');
}
