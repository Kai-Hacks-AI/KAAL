// Case controls/T2296 tests: controls/F306
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2296';
export const tests = ['controls/F306'];
export const title = 'formatReport gives the one-line text of a valid Report and nothing for an invalid one, the line holds no line break, parsing the formatted lines gives the same Reports and the same judgement, and no input is changed';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/ledger.mjs');
  assert.ok(existsSync(file), 'ledger.mjs is absent');
  const { formatReport, parseLedger, judgeRunLedger } = await import(pathToFileURL(file).href);
  const run = { id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'a\nb' };
  const ok = { run, outcome: 'complete', evidence: 'line one\nline two', actedOn: 'r2' };
  const inc = { run: { ...run, id: 'run-2' }, outcome: 'incomplete' };
  const a = formatReport(ok); assert.equal(typeof a, 'string'); assert.doesNotMatch(a, /[\r\n]/, 'the line holds a line break');
  assert.equal(formatReport(ok), a, 'the same input gives the same line');
  for (const bad of [null, undefined, {}, { run }, { ...ok, evidence: '' }, { ...ok, actedOn: 'r9' }, { run: { ...run, id: '' }, outcome: 'incomplete' }]) assert.equal(formatReport(bad), undefined, JSON.stringify(bad));
  const text = `${a}\n${formatReport(inc)}\n`;
  const back = parseLedger(text); assert.equal(back.known, true); assert.deepEqual(back.reports, [ok, inc]);
  assert.equal(judgeRunLedger({ run: { ...run, id: 'run-3' }, reports: back.reports }).verdict, 'FAIL');
  const before = JSON.stringify([ok, inc]); formatReport(ok); formatReport(inc); assert.equal(JSON.stringify([ok, inc]), before, 'an input was changed');
}
