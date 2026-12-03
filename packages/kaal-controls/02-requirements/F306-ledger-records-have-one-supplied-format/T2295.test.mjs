// Case controls/T2295 tests: controls/F306
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2295';
export const tests = ['controls/F306'];
export const title = 'parseLedger reads a text of one JSON Job Report per line into its Reports (blank lines ignored, empty text a known empty ledger) and is unknown with its cause for a line that is not a valid Report, a line that is not JSON, or input that is not text, never an empty ledger and never the ledger without the bad line';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/ledger.mjs');
  assert.ok(existsSync(file), 'ledger.mjs is absent');
  const { parseLedger } = await import(pathToFileURL(file).href);
  const run = { id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: '' };
  const ok = { run, outcome: 'complete', evidence: 'receipt', actedOn: 'r2' };
  const inc = { run, outcome: 'incomplete' };
  const line = (x) => JSON.stringify(x);
  assert.deepEqual(parseLedger(''), { known: true, reports: [] });
  assert.deepEqual(parseLedger('\n\n'), { known: true, reports: [] });
  assert.deepEqual(parseLedger(`${line(ok)}\n\n${line(inc)}\n`), { known: true, reports: [ok, inc] });
  for (const bad of [undefined, null, 7, {}, [], `${line(ok)}\nnot json`, `${line(ok)}\n${line({ run })}`, `${line(ok)}\n${line({ ...ok, evidence: '' })}`, `${line(ok)}\n[]`, `${line(ok)}\nnull`, `{"run":`]) {
    const r = parseLedger(bad);
    assert.equal(r.known, false, `unknown expected: ${String(bad)}`);
    assert.equal(r.reports, undefined, 'an unknown ledger gives no Reports');
    assert.equal(typeof r.cause, 'string'); assert.notEqual(r.cause, '');
  }
  assert.equal(parseLedger(`${line(ok)}\nnot json`).known, false, 'the good line does not hide the bad one');
}
