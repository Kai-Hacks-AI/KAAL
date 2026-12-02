// Case controls/T2129 tests: controls/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2129';
export const tests = ['controls/F280'];
export const title = 'a record of approvals that is missing, not a list or holds any malformed entry is UNKNOWN: it never authorizes and is not read as an empty record or as one without that entry; an empty list means never approved';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const work = { id: 'w1', revision: 'r2' };
  const authorization = { work, verdict: 'PASS' };
  const other = { id: 'w9', revision: 'r2' };
  const malformed = [null, undefined, 'w1@r2', 7, [], {}, { id: 'w1' }, { revision: 'r2' }, { id: '', revision: 'r2' }, { id: 'w1', revision: 3 }, { ...other, withdrawn: 'yes' }];
  const input = (approved) => ({ work, authorization, approved });
  assert.equal(decideApprove(input([])).act, 'approve', 'an empty record is known and means never approved');
  assert.equal(decideApprove(input([other])).act, 'approve', 'a well-formed record without this Work blocked it');
  for (const approved of [undefined, null, 'none', {}, 3]) {
    const r = decideApprove(input(approved));
    assert.equal(r.act, 'no-act'); assert.equal(r.cause, 'unknown', `a record ${JSON.stringify(approved)} was not UNKNOWN`);
  }
  for (const bad of malformed) for (const approved of [[bad], [other, bad], [bad, other]]) {
    const r = decideApprove(input(approved));
    assert.equal(r.act, 'no-act', `a record holding ${JSON.stringify(bad)} authorized an approval`);
    assert.equal(r.cause, 'unknown', `a record holding ${JSON.stringify(bad)} was not UNKNOWN`);
  }
  assert.equal(decideApprove(input([{ ...work }, {}])).cause, 'unknown', 'a malformed entry beside a matching one did not make the record UNKNOWN');
}
