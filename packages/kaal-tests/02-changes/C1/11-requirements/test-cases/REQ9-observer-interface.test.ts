/*---
id: T-REQ9
guid: 7148cadb-1cef-444f-a857-b169a25c9728
verifies: [01cccd20-3c25-437d-8e85-484d7002fc80]
---*/
// Pass criterion: Traced with --run, three fixture Cases give per-guid outcomes that fit the Observer shape a consumer declares; the crashed Case is UNKNOWN or absent.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
// The shape is a fixture copy of what the consumer declares. Nothing is imported from the consumer.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { bin } from './support.ts';

const declared = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'observer-interface.json'), 'utf8'));
const guids = { green: '44444444-4444-4444-8444-444444444444', red: '55555555-5555-4555-8555-555555555555', crash: '66666666-6666-4666-8666-666666666666' };
const T = '11111111-1111-4111-8111-111111111111';
const caseFile = (id: string, guid: string, body: string) =>
  `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${T}]\n---*/\nimport {test} from 'node:test';\nimport a from 'node:assert/strict';\n${body}\n`;

// The consumer's reading rule: a Case absent from the results is UNKNOWN.
const outcomeOf = (results: Record<string, string>, guid: string) => results[guid] ?? declared.missingOrCrashedIs;

test('the trace gives per-guid outcomes that fit the consumer-declared Observer shape', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-observer-'));
  writeFileSync(join(dir, 'target.md'), `---\nid: REQ9\nguid: ${T}\n---\nA target.\n`);
  writeFileSync(join(dir, 'green.test.mjs'), caseFile('CG', guids.green, "test('g',()=>{});"));
  writeFileSync(join(dir, 'red.test.mjs'), caseFile('CR', guids.red, "test('r',()=>{a.equal(1,2);});"));
  writeFileSync(join(dir, 'crash.test.mjs'), caseFile('CC', guids.crash, "throw new Error('crash at load');"));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'trace', '--run', dir], { encoding: 'utf8', env });
  const out = JSON.parse(r.stdout || 'null');
  assert.ok(out, 'a trace is printed');
  const results: Record<string, string> = Object.fromEntries(out.cases.filter((c: any) => c.guid && c.actual).map((c: any) => [c.guid, c.actual]));
  for (const [guid, outcome] of Object.entries(results)) {
    assert.ok(declared.outcomes.includes(outcome), `${guid} has a declared outcome`);
  }
  assert.equal(outcomeOf(results, guids.green), 'GREEN');
  assert.equal(outcomeOf(results, guids.red), 'RED');
  assert.equal(outcomeOf(results, guids.crash), 'UNKNOWN', 'a crashed Case is UNKNOWN');
  assert.equal(outcomeOf(results, '99999999-9999-4999-8999-999999999999'), 'UNKNOWN', 'a Case that was not observed is UNKNOWN');
});
