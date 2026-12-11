/*---
id: TC61
guid: 8f70d5c7-f153-4a1d-a654-b98394a07e42
verifies: [7d78ff4d-e5dd-46b5-9573-ead0cb4d1a54]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { PROMPT, RUN, benchmarkJson, complete, definition, evalFolder, gradingJson, marker, timingJson, runJson } from './eval-folder.ts';

const verify = (files: Record<string, string | null>) => {
  const result = lastResult(run(['verify', 'eval', evalFolder(files, false)]).stdout);
  return { outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};
const task = (id: unknown, prompt: string) => ({ id, prompt, expected_output: 'x', files: [], assertions: ['The script prints PASS and the counts.', 'The script creates its own fixtures.'] });
const asks = [{ assertion: 0, quote: 'prints PASS 3/3' }, { assertion: 1, quote: 'Create your own fixtures' }];
const pilot = { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 };

test('GAP5: two prompts that share a task id are a FAIL, not one reused cell', () => {
  const def = definition();
  (def.evals as unknown[]).push(task(1, PROMPT + ' Also print the version.'));
  (def.kaal as any).tasks = { 1: { asks, pilot } };
  const v = verify({ 'evals.json': JSON.stringify(def), ...complete(), [`${RUN}/benchmark.json`]: benchmarkJson(4, 0) });
  assert.equal(v.outcome, 'FAIL', JSON.stringify(v));
  assert.ok(v.codes.includes('ID_DUPLICATE'), String(v.codes));
});

test('GAP5: an empty or missing task id is a FAIL', () => {
  for (const id of ['', '  ', undefined]) {
    const def = definition();
    (def.evals as any[])[0].id = id;
    const v = verify({ 'evals.json': JSON.stringify(def) });
    assert.equal(v.outcome, 'FAIL', String(id));
    assert.ok(v.codes.includes('ID_INVALID'), `${String(id)}: ${v.codes}`);
  }
});

test('GAP5: arm ids are unique and non-empty', () => {
  const dup = definition({ arms: [{ id: 'A', couldShow: 'the README alone' }, { id: 'A', couldShow: 'the Skill added' }] });
  const blank = definition({ arms: [{ id: '', couldShow: 'the README alone' }, { id: 'B', couldShow: 'the Skill added' }] });
  for (const [label, def, code] of [['duplicate', dup, 'ID_DUPLICATE'], ['blank', blank, 'ID_INVALID']] as const) {
    const v = verify({ 'evals.json': JSON.stringify(def) });
    assert.equal(v.outcome, 'FAIL', label);
    assert.ok(v.codes.includes(code), `${label}: ${v.codes}`);
  }
});
